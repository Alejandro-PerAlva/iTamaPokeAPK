#!/usr/bin/env python3
"""Automated verification of android_port/dist/iTamaPoke-Android.apk and web bundle."""
import os
import re
import subprocess
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APK_PATH = os.path.join(ROOT, "dist", "iTamaPoke-Android.apk")
WEB_DIR = os.path.join(ROOT, "web")
MAX_GITHUB_MB = 95.0


def main():
    assert os.path.exists(APK_PATH), "APK not found: " + APK_PATH
    apk_bytes = os.path.getsize(APK_PATH)
    apk_mb = apk_bytes / (1024 * 1024)
    print("APK: %s (%.2f MB / %d bytes)" % (APK_PATH, apk_mb, apk_bytes))
    assert apk_mb < MAX_GITHUB_MB, "APK exceeds 95 MB GitHub limit!"

    with zipfile.ZipFile(APK_PATH, "r") as zf:
        names = set(zf.namelist())
        required = [
            "assets/web/index.html",
            "assets/web/tp_core.wasm",
            "assets/web/tp_core.js",
            "assets/web/main.js",
            "assets/web/sprites.js",
            "assets/web/thumbs.js",
            "assets/web/dexentry.js",
            "assets/web/cry.js",
            "assets/web/audio.js",
            "assets/web/mons/thumbs.bin",
            "assets/web/mons/dex_entries_es.txt",
            "assets/web/mons/dex_entries_en.txt",
        ]
        for req in required:
            assert req in names, "Missing inside APK: " + req

        # Validate WASM magic bytes
        wasm_head = zf.read("assets/web/tp_core.wasm")[:4]
        assert wasm_head == b"\x00asm", "Invalid WASM magic header!"

        norm = [n for n in names if re.match(r"^assets/web/mons/p\d{3}\.bin$", n)]
        shiny = [n for n in names if re.match(r"^assets/web/mons/ps\d{3}\.bin$", n)]
        cries = [n for n in names if re.match(r"^assets/web/mons/psnd\d{3}\.ogg$", n)]

        # Verify all <script src="..."> references in index.html exist in APK
        html = zf.read("assets/web/index.html").decode("utf-8")
        for src in re.findall(r'<script\s+src="([^"]+)"', html):
            target = "assets/web/" + src
            assert target in names, "Broken script reference in index.html: " + src

    print("APK contents verified:")
    print("  - tp_core.wasm magic: OK (\\0asm)")
    print("  - Normal sprites: %d/386" % len(norm))
    print("  - Shiny sprites:  %d/386" % len(shiny))
    print("  - Cries (.ogg):   %d/386" % len(cries))
    print("  - thumbs.bin + dex_entries_es/en.txt: OK")

    # Syntax-check every JS file in android_port/web/ with Node.js (--check)
    js_files = sorted(f for f in os.listdir(WEB_DIR) if f.endswith(".js"))
    for jf in js_files:
        p = os.path.join(WEB_DIR, jf)
        res = subprocess.run(["node", "--check", p], capture_output=True, text=True)
        if res.returncode != 0:
            print("JS SYNTAX ERROR in %s:\n%s" % (jf, res.stderr), file=sys.stderr)
            sys.exit(1)
    print("JS syntax check: %d/%d files PASSED" % (len(js_files), len(js_files)))
    print("ALL VERIFICATIONS PASSED!")


if __name__ == "__main__":
    main()
