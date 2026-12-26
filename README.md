# iTamaPoke Android

Port nativo para teléfono Android de **iTamaPoke** (motor C++17 compilado a WebAssembly + interfaz vertical oscura + WebView nativo con háptica y assets offline empaquetados para las 386 especies Gen 1–3).

## Descarga e instalación rápida

1. Descarga el APK directamente desde [`dist/iTamaPoke-Android.apk`](dist/iTamaPoke-Android.apk).
2. En tu teléfono Android (Android 8.0 / API 26 o superior), abre el archivo `.apk`.
3. Si Android lo solicita, habilita **Instalar aplicaciones desconocidas** para tu navegador o gestor de archivos.
4. ¡Listo! La app funciona **100 % offline**, con sprites normales, sprites shiny, atlas de Pokédex, textos de Pokédex (ES/EN) y *cries* de audio ya incluidos.

## Características destacadas
- **Interfaz vertical ergonómica (19:9 / 20:9):** carcasa oscura a pantalla completa con visor pixel-art `466×466`, cabecera compacta con menú de opciones (exportar/importar partida, modo sonido/vibración, reinicio seguro) y dock inferior en zona del pulgar (*Ficha*, *Pokédex*, *Cuidar*, *Juego*).
- **Núcleo original en C++17 (WASM):** simulación exacta minuto a minuto, progresión offline hasta 14 días, combates por turnos con 18 tipos, 5 minijuegos, expediciones, objetivos diarios y evoluciones manuales.
- **Integración nativa Android:** `WebViewAssetLoader` con MIME types exactos para WASM/OGG/BIN, vibración nativa (`AndroidHaptics` vía `Vibrator`), barras del sistema oscuras dentro de zonas seguras, guardado automático en `onPause`/`onStop` y doble pulsación en *Atrás* para salir.

## Cómo regenerar assets y recompilar

1. **Assets offline (`web/mons/`):**
   ```bash
   python scripts/fetch_all_assets.py
   ```
2. **Núcleo WebAssembly (`web/tp_core.{js,wasm}`):**
   Con `emsdk` instalado en `.tools/emsdk`:
   ```bat
   scripts\build_wasm.bat
   ```
3. **Compilar APK con Gradle 8.7:**
   Copia `web/` en `android/app/src/main/assets/web/`, configura `android/local.properties` con `sdk.dir=<ruta-android-sdk>` y ejecuta:
   ```bat
   .tools\gradle-8.7\bin\gradle.bat -p android assembleDebug --no-daemon
   ```
   El APK resultante se genera en `android/app/build/outputs/apk/debug/app-debug.apk`.
