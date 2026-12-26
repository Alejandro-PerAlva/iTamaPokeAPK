@echo off
setlocal
call "%~dp0..\.tools\emsdk\emsdk_env.bat"
set EM_LLVM_OBJCOPY=C:\Users\apera\AppData\Local\Android\Sdk\ndk\27.1.12297006\toolchains\llvm\prebuilt\windows-x86_64\bin\llvm-objcopy.exe
em++ -std=c++17 -O1 ^
  -I "%~dp0..\..\reference_repo\upstream-expanded" ^
  -I "%~dp0..\..\reference_repo\browser_ver\core" ^
  -I "%~dp0..\..\reference_repo\browser_ver\core\shim" ^
  -I "%~dp0..\..\reference_repo\Sources\Core" ^
  "%~dp0..\..\reference_repo\browser_ver\core\browser_glue.cpp" ^
  "%~dp0..\..\reference_repo\browser_ver\core\browser_battle.cpp" ^
  "%~dp0..\..\reference_repo\browser_ver\core\browser_card2.cpp" ^
  "%~dp0..\..\reference_repo\Sources\Core\hangul.cpp" ^
  "%~dp0..\..\reference_repo\upstream-expanded\pet.cpp" ^
  "%~dp0..\..\reference_repo\upstream-expanded\i18n.cpp" ^
  "%~dp0..\..\reference_repo\upstream-expanded\battle.cpp" ^
  -sWASM=1 -sMODULARIZE=1 -sEXPORT_NAME=createTPCore ^
  -sENVIRONMENT=web -sALLOW_MEMORY_GROWTH=1 ^
  -sEXPORTED_RUNTIME_METHODS=ccall,cwrap,HEAPU8 ^
  -sEXPORTED_FUNCTIONS=_malloc,_free ^
  -o "%~dp0..\web\tp_core.js"
