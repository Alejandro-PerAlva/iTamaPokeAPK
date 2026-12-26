#!/usr/bin/env python3
"""
Reproducible offline asset builder for iTamaPoke Android (386 species, Gen 1-3).

Generates inside android_port/web/mons/:
  - p001.bin .. p386.bin   (TPK2 normal animated sprites from PMD SpriteCollab)
  - ps001.bin .. ps386.bin (TPK2 shiny animated sprites from PMD SpriteCollab)
  - thumbs.bin             (TPTH Pokédex thumbnail atlas for all 386 species)
  - dex_entries_es.txt     (Spanish flavor text from PokeAPI)
  - dex_entries_en.txt     (English flavor text from PokeAPI)
  - psnd001.ogg .. psnd386.ogg (Pokemon cries directly in .ogg from PokeAPI/cries)

Uses android_port/.cache/ so interrupted runs resume cleanly without redownloading.
"""
import concurrent.futures
import io
import json
import os
import re
import struct
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "web", "mons")
CACHE_DIR = os.path.join(ROOT, ".cache", "assets")

DEX_COUNT = 386
PMD_BASE = "https://raw.githubusercontent.com/PMDCollab/SpriteCollab/master/sprite"
CRIES_LATEST = "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest"
CRIES_LEGACY = "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/legacy"
POKEAPI_SPECIES = "https://pokeapi.co/api/v2/pokemon-species"
POKEAPI_SPRITE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon"

# TPAct IDs (matches browser_ver/web/sprites.js):
# 0:idle, 1:walkL, 2:walkR, 3:sleep, 4:eat, 5:hurt, 6:attack, 7:pose, 8:hop, 9:nod, 10:breath, 11:sit
ACTION_SPEC = [
    (0,  ["Idle", "Walk"],        0),  # front
    (1,  ["Walk"],                6),  # West (left)
    (2,  ["Walk"],                2),  # East (right)
    (3,  ["Sleep", "EventSleep"], 0),
    (4,  ["Eat", "Nod"],          0),
    (5,  ["Hurt"],                0),
    (6,  ["Attack", "Strike", "Charge", "Shoot"], 0),
    (7,  ["Pose", "Victory"],     0),
    (8,  ["Hop"],                 0),
    (9,  ["Nod"],                 0),
    (10, ["DeepBreath", "Idle"],  0),
    (11, ["Sit"],                 0),
]


def http_get_cached(url, cache_rel, timeout=12, retries=3):
    cache_path = os.path.join(CACHE_DIR, cache_rel)
    if os.path.exists(cache_path):
        with open(cache_path, "rb") as f:
            data = f.read()
        return data if data != b"__404__" else None

    os.makedirs(os.path.dirname(cache_path), exist_ok=True)
    last_err = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "iTamaPoke-Android-Builder/1.0"})
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                data = resp.read()
            with open(cache_path, "wb") as f:
                f.write(data)
            return data
        except urllib.error.HTTPError as e:
            if e.code == 404:
                with open(cache_path, "wb") as f:
                    f.write(b"__404__")
                return None
            last_err = e
            time.sleep(0.5 * (attempt + 1))
        except Exception as e:
            last_err = e
            time.sleep(0.5 * (attempt + 1))
    return None


def rgb888_to_565(r, g, b):
    return ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3)


def parse_anim_xml(xml_bytes):
    root = ET.fromstring(xml_bytes)
    anims = {}
    for anim in root.findall(".//Anim"):
        name_el = anim.find("Name")
        if name_el is None or not name_el.text:
            continue
        name = name_el.text.strip()
        copy_el = anim.find("CopyOf")
        if copy_el is not None and copy_el.text:
            anims[name] = {"copy": copy_el.text.strip()}
            continue
        fw_el = anim.find("FrameWidth")
        fh_el = anim.find("FrameHeight")
        if fw_el is None or fh_el is None:
            continue
        durs = []
        for d in anim.findall("./Durations/Duration"):
            try:
                ticks = int(d.text.strip())
                durs.append(max(40, int(round(ticks * 1000.0 / 60.0))))
            except Exception:
                durs.append(120)
        anims[name] = {
            "w": int(fw_el.text),
            "h": int(fh_el.text),
            "ms": durs if durs else [150],
        }
    return anims


def extract_frames(sheet, fw, fh, row, durs, max_frames=8):
    rows = max(1, sheet.height // fh)
    cols = max(1, sheet.width // fw)
    use_row = row if row < rows else 0
    nf = min(cols, len(durs), max_frames)
    if nf <= 0:
        nf = min(cols, max_frames)
    frames = []
    ms_out = []
    for c in range(nf):
        fr = sheet.crop((c * fw, use_row * fh, (c + 1) * fw, (use_row + 1) * fh))
        frames.append(fr)
        ms_out.append(durs[c] if c < len(durs) else 140)
    # Trim unified bounding box across all frames of this action
    bbox = None
    for fr in frames:
        b = fr.getbbox()
        if b:
            if bbox is None:
                bbox = list(b)
            else:
                bbox[0] = min(bbox[0], b[0])
                bbox[1] = min(bbox[1], b[1])
                bbox[2] = max(bbox[2], b[2])
                bbox[3] = max(bbox[3], b[3])
    if bbox is None:
        return None
    cropped = [fr.crop(tuple(bbox)) for fr in frames]
    w, h = cropped[0].size
    # Ensure fits in u8 and reasonable memory (max 80x80)
    if w > 80 or h > 80:
        scale = min(80.0 / w, 80.0 / h)
        nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
        cropped = [fr.resize((nw, nh), Image.Resampling.NEAREST) for fr in cropped]
    return cropped, ms_out


def encode_tpk2(action_frames_list):
    """action_frames_list: list of (act_id, [RGBA Image, ...], [ms, ...])."""
    # Build shared RGB565 palette (max 255 colors; 0xFF = transparent)
    color_counts = {}
    for _, frames, _ in action_frames_list:
        for fr in frames:
            for r, g, b, a in fr.getdata():
                if a < 128:
                    continue
                c565 = rgb888_to_565(r, g, b)
                color_counts[c565] = color_counts.get(c565, 0) + 1
    if not color_counts:
        return None
    # Sort by frequency and keep up to 255 colors
    palette = [c for c, _ in sorted(color_counts.items(), key=lambda kv: -kv[1])[:255]]
    pal_index = {c: idx for idx, c in enumerate(palette)}

    # Pre-unpack palette RGB for nearest-color fallback if >255 unique colors
    pal_rgb = [((c >> 11) & 0x1F, (c >> 5) & 0x3F, c & 0x1F) for c in palette]
    nearest_cache = {}

    def lookup(c565):
        idx = pal_index.get(c565)
        if idx is not None:
            return idx
        idx = nearest_cache.get(c565)
        if idx is not None:
            return idx
        r0, g0, b0 = (c565 >> 11) & 0x1F, (c565 >> 5) & 0x3F, c565 & 0x1F
        best_i, best_d = 0, 10**9
        for i, (r1, g1, b1) in enumerate(pal_rgb):
            d = (r0 - r1) ** 2 * 4 + (g0 - g1) ** 2 + (b0 - b1) ** 2 * 4
            if d < best_d:
                best_d = d
                best_i = i
        nearest_cache[c565] = best_i
        return best_i

    out = bytearray()
    out.extend(b"TPK2")
    out.append(len(action_frames_list))
    out.extend(struct.pack("<H", len(palette)))
    for c in palette:
        out.extend(struct.pack("<H", c))

    for act_id, frames, ms_list in action_frames_list:
        w, h = frames[0].size
        nf = len(frames)
        out.extend(struct.pack("<BBBB", act_id, w, h, nf))
        for ms in ms_list:
            out.extend(struct.pack("<H", min(65535, max(20, ms))))
        for fr in frames:
            px = bytearray(w * h)
            for i, (r, g, b, a) in enumerate(fr.getdata()):
                if a < 128:
                    px[i] = 0xFF
                else:
                    px[i] = lookup(rgb888_to_565(r, g, b))
            out.extend(px)
    return bytes(out)


def pack_species_tpk2(dex_id, shiny=False):
    prefix = "ps" if shiny else "p"
    out_path = os.path.join(OUT_DIR, "%s%03d.bin" % (prefix, dex_id))
    if os.path.exists(out_path) and os.path.getsize(out_path) > 16:
        return "cached"

    sub = ("%04d/0000/0001" % dex_id) if shiny else ("%04d" % dex_id)
    xml_bytes = http_get_cached(
        "%s/%s/AnimData.xml" % (PMD_BASE, sub),
        "pmd/%s/AnimData.xml" % sub,
    )
    if not xml_bytes:
        # Fallback for normal only: PokeAPI static front sprite
        if not shiny:
            png = http_get_cached(
                "%s/%d.png" % (POKEAPI_SPRITE, dex_id),
                "pokeapi_sprite/%d.png" % dex_id,
            )
            if png:
                im = Image.open(io.BytesIO(png)).convert("RGBA")
                b = im.getbbox()
                if b:
                    im = im.crop(b)
                if im.width > 64 or im.height > 64:
                    im.thumbnail((64, 64), Image.Resampling.NEAREST)
                blob = encode_tpk2([(0, [im], [300])])
                if blob:
                    with open(out_path, "wb") as f:
                        f.write(blob)
                    return "pokeapi"
        return "missing"

    try:
        anims = parse_anim_xml(xml_bytes)
    except Exception:
        return "missing"

    sheet_cache = {}
    packed_actions = []
    for act_id, candidates, row in ACTION_SPEC:
        chosen = None
        for cand in candidates:
            cur = cand
            hops = 0
            while cur in anims and "copy" in anims[cur] and hops < 4:
                cur = anims[cur]["copy"]
                hops += 1
            if cur in anims and "w" in anims[cur]:
                chosen = cur
                break
        if not chosen:
            continue
        if chosen not in sheet_cache:
            raw = http_get_cached(
                "%s/%s/%s-Anim.png" % (PMD_BASE, sub, chosen),
                "pmd/%s/%s-Anim.png" % (sub, chosen),
            )
            sheet_cache[chosen] = Image.open(io.BytesIO(raw)).convert("RGBA") if raw else None
        sheet = sheet_cache[chosen]
        if sheet is None:
            continue
        meta = anims[chosen]
        extracted = extract_frames(sheet, meta["w"], meta["h"], row, meta["ms"])
        if extracted:
            frames, ms_list = extracted
            packed_actions.append((act_id, frames, ms_list))

    if not packed_actions:
        return "missing"

    blob = encode_tpk2(packed_actions)
    if not blob:
        return "missing"
    with open(out_path, "wb") as f:
        f.write(blob)
    return "pmd"


def build_thumbs_atlas():
    """Build thumbs.bin (TPTH format) from packed p001..p386.bin idle frame 0."""
    out_path = os.path.join(OUT_DIR, "thumbs.bin")
    entries = []
    for dex_id in range(1, DEX_COUNT + 1):
        p = os.path.join(OUT_DIR, "p%03d.bin" % dex_id)
        if not os.path.exists(p):
            entries.append(b"")
            continue
        b = open(p, "rb").read()
        if len(b) < 7 or b[:4] != b"TPK2":
            entries.append(b"")
            continue
        n_acts = b[4]
        pc = struct.unpack_from("<H", b, 5)[0]
        pal_raw = b[7:7 + pc * 2]
        pos = 7 + pc * 2
        # Find action 0 (or first available)
        best = None
        for _ in range(n_acts):
            if pos + 4 > len(b):
                break
            aid, w, h, nf = struct.unpack_from("<BBBB", b, pos)
            pos += 4 + nf * 2
            frame0 = b[pos:pos + w * h]
            pos += w * h * nf
            if best is None or aid == 0:
                best = (w, h, frame0)
                if aid == 0:
                    break
        if not best:
            entries.append(b"")
            continue
        w, h, frame0 = best
        # Reconstruct RGBA frame0 and shrink to <= 32x32 for crisp grid thumbs
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        px = im.load()
        pal = [struct.unpack_from("<H", pal_raw, i * 2)[0] for i in range(pc)]
        for y in range(h):
            for x in range(w):
                idx = frame0[y * w + x]
                if idx != 0xFF and idx < pc:
                    c = pal[idx]
                    px[x, y] = (
                        round(((c >> 11) & 0x1F) * 255 / 31),
                        round(((c >> 5) & 0x3F) * 255 / 63),
                        round((c & 0x1F) * 255 / 31),
                        255,
                    )
        if w > 32 or h > 32:
            im.thumbnail((32, 32), Image.Resampling.NEAREST)
        tw, th = im.size
        # Quantize thumb to <= 64 RGB565 colors
        col_map = {}
        t_pal = []
        t_idx = bytearray(tw * th)
        for i, (r, g, bl, a) in enumerate(im.getdata()):
            if a < 128:
                t_idx[i] = 0xFF
            else:
                c = rgb888_to_565(r, g, bl)
                ci = col_map.get(c)
                if ci is None:
                    if len(t_pal) < 254:
                        ci = len(t_pal)
                        col_map[c] = ci
                        t_pal.append(c)
                    else:
                        ci = 0
                t_idx[i] = ci
        if not t_pal:
            t_pal = [0xFFFF]
        chunk = bytearray()
        chunk.extend(struct.pack("<BBB", tw, th, len(t_pal)))
        for c in t_pal:
            chunk.extend(struct.pack("<H", c))
        chunk.extend(t_idx)
        entries.append(bytes(chunk))

    header_len = 6 + DEX_COUNT * 4
    offsets = []
    body = bytearray()
    for chunk in entries:
        if chunk:
            offsets.append(header_len + len(body))
            body.extend(chunk)
        else:
            offsets.append(0xFFFFFFFF)
    out = bytearray(b"TPTH")
    out.extend(struct.pack("<H", DEX_COUNT))
    for off in offsets:
        out.extend(struct.pack("<I", off))
    out.extend(body)
    with open(out_path, "wb") as f:
        f.write(out)
    return len(out)


def fetch_cry(dex_id):
    out_path = os.path.join(OUT_DIR, "psnd%03d.ogg" % dex_id)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 64:
        return "cached"
    data = http_get_cached("%s/%d.ogg" % (CRIES_LATEST, dex_id), "cries/latest_%d.ogg" % dex_id)
    if not data:
        data = http_get_cached("%s/%d.ogg" % (CRIES_LEGACY, dex_id), "cries/legacy_%d.ogg" % dex_id)
    if not data:
        return "missing"
    with open(out_path, "wb") as f:
        f.write(data)
    return "ok"


def clean_flavor(raw):
    text = raw.replace("\u00ad\n", "").replace("\u00ad", "")
    text = re.sub(r"[\n\f\r]+", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    text = text.replace("\u2019", "'").replace("\u2018", "'")
    text = text.replace("\u201c", '"').replace("\u201d", '"')
    text = text.replace("\u2013", "-").replace("\u2014", "-")
    return text


def fetch_dex_entry(dex_id):
    raw = http_get_cached("%s/%d/" % (POKEAPI_SPECIES, dex_id), "species/%d.json" % dex_id)
    if not raw:
        return dex_id, None, None
    try:
        data = json.loads(raw.decode("utf-8"))
    except Exception:
        return dex_id, None, None
    out = {}
    for lang in ("es", "en"):
        texts = [e for e in data.get("flavor_text_entries", [])
                 if e.get("language", {}).get("name") == lang]
        if texts:
            out[lang] = clean_flavor(texts[-1].get("flavor_text", ""))
    return dex_id, out.get("es"), out.get("en")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(CACHE_DIR, exist_ok=True)
    t0 = time.time()

    print("== 1/4 Packing normal TPK2 sprites (1..386) ==", flush=True)
    norm_miss = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        futs = {ex.submit(pack_species_tpk2, i, False): i for i in range(1, DEX_COUNT + 1)}
        done = 0
        for f in concurrent.futures.as_completed(futs):
            i = futs[f]
            res = f.result()
            if res == "missing":
                norm_miss.append(i)
            done += 1
            if done % 60 == 0 or done == DEX_COUNT:
                print("  normal: %d/%d (missing: %d)" % (done, DEX_COUNT, len(norm_miss)), flush=True)

    print("== 2/4 Packing shiny TPK2 sprites (1..386) ==", flush=True)
    shiny_miss = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        futs = {ex.submit(pack_species_tpk2, i, True): i for i in range(1, DEX_COUNT + 1)}
        done = 0
        for f in concurrent.futures.as_completed(futs):
            i = futs[f]
            res = f.result()
            if res == "missing":
                shiny_miss.append(i)
            done += 1
            if done % 60 == 0 or done == DEX_COUNT:
                print("  shiny:  %d/%d (missing: %d)" % (done, DEX_COUNT, len(shiny_miss)), flush=True)

    print("== Building thumbs.bin atlas ==", flush=True)
    thumbs_bytes = build_thumbs_atlas()
    print("  thumbs.bin: %.1f KB" % (thumbs_bytes / 1024.0), flush=True)

    print("== 3/4 Fetching .ogg cries (1..386) ==", flush=True)
    cry_miss = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        futs = {ex.submit(fetch_cry, i): i for i in range(1, DEX_COUNT + 1)}
        done = 0
        for f in concurrent.futures.as_completed(futs):
            i = futs[f]
            if f.result() == "missing":
                cry_miss.append(i)
            done += 1
            if done % 100 == 0 or done == DEX_COUNT:
                print("  cries:  %d/%d (missing: %d)" % (done, DEX_COUNT, len(cry_miss)), flush=True)

    print("== 4/4 Fetching Pokedex entries ES + EN (1..386) ==", flush=True)
    es_lines, en_lines = {}, {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = {ex.submit(fetch_dex_entry, i): i for i in range(1, DEX_COUNT + 1)}
        done = 0
        for f in concurrent.futures.as_completed(futs):
            dex_id, es, en = f.result()
            if es:
                es_lines[dex_id] = es
            if en:
                en_lines[dex_id] = en
            done += 1
            if done % 100 == 0 or done == DEX_COUNT:
                print("  dex:    %d/%d (es=%d, en=%d)" % (done, DEX_COUNT, len(es_lines), len(en_lines)), flush=True)

    for lang, mapping in (("es", es_lines), ("en", en_lines)):
        p = os.path.join(OUT_DIR, "dex_entries_%s.txt" % lang)
        with open(p, "w", encoding="utf-8") as f:
            f.write("# Pokedex entries from PokeAPI, language: %s\n" % lang)
            for dex_id in range(1, DEX_COUNT + 1):
                if dex_id in mapping:
                    f.write("%d|%s\n" % (dex_id, mapping[dex_id]))

    # Summary
    files = os.listdir(OUT_DIR)
    total_bytes = sum(os.path.getsize(os.path.join(OUT_DIR, fn)) for fn in files)
    print("\n=== ASSET BUILD COMPLETE in %.1fs ===" % (time.time() - t0))
    print("Normal sprites: %d/386 (missing: %s)" % (DEX_COUNT - len(norm_miss), sorted(norm_miss)[:15]))
    print("Shiny sprites:  %d/386 (missing: %d)" % (DEX_COUNT - len(shiny_miss), len(shiny_miss)))
    print("Cries (.ogg):   %d/386 (missing: %s)" % (DEX_COUNT - len(cry_miss), sorted(cry_miss)[:15]))
    print("Dex entries:    es=%d/386, en=%d/386" % (len(es_lines), len(en_lines)))
    print("Total mons/:    %d files, %.2f MB" % (len(files), total_bytes / (1024 * 1024)))


if __name__ == "__main__":
    main()
