// This code implements the `-sMODULARIZE` settings by taking the generated
// JS program code (INNER_JS_CODE) and wrapping it in a factory function.

// Single threaded MINIMAL_RUNTIME programs do not need access to
// document.currentScript, so a simple export declaration is enough.
var createTPCore = (() => {
  // When MODULARIZE this JS may be executed later,
  // after document.currentScript is gone, so we save it.
  // In EXPORT_ES6 mode we can just use 'import.meta.url'.
  var _scriptName = globalThis.document?.currentScript?.src;
  return async function(moduleArg = {}) {
    var Module = moduleArg;
// include: shell.js
// include: minimum_runtime_check.js
// end include: minimum_runtime_check.js
// The Module object: Our interface to the outside world. We import
// and export values on it. There are various ways Module can be used:
// 1. Not defined. We create it here
// 2. A function parameter, function(moduleArg) => Promise<Module>
// 3. pre-run appended it, var Module = {}; ..generated code..
// 4. External script tag defines var Module.
// We need to check if Module already exists (e.g. case 3 above).
// Substitution will be replaced with actual code on later stage of the build,
// this way Closure Compiler will not mangle it (e.g. case 4. above).
// Note that if you want to run closure, and also to use Module
// after the generated code, you will need to define   var Module = {};
// before the code. Then that object will be used in the code, and you
// can continue to use Module afterwards as well.

// Determine the runtime environment we are in. You can customize this by
// setting the ENVIRONMENT setting at compile time.

const ENVIRONMENT_IS_WEB = true;
const ENVIRONMENT_IS_WORKER = false;
const ENVIRONMENT_IS_NODE = false;
const ENVIRONMENT_IS_SHELL = false;

// --pre-jses are emitted after the Module integration code, so that they can
// refer to Module (if they choose; they can also define Module)


var programArgs = [];
var thisProgram = './this.program';
var quit_ = (status, toThrow) => {
  throw toThrow;
};

// `/` should be present at the end if `scriptDirectory` is not empty
var scriptDirectory = '';
function locateFile(path) {
  if (Module['locateFile']) {
    return Module['locateFile'](path, scriptDirectory);
  }
  return scriptDirectory + path;
}

// Hooks that are implemented differently in different runtime environments.
var readAsync, readBinary;

// Note that this includes Node.js workers when relevant (pthreads is enabled).
// Node.js workers are detected as a combination of ENVIRONMENT_IS_WORKER and
// ENVIRONMENT_IS_NODE.
if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
  try {
    scriptDirectory = new URL('.', _scriptName).href; // includes trailing slash
  } catch {
    // Must be a `blob:` or `data:` URL (e.g. `blob:http://site.com/etc/etc`), we cannot
    // infer anything from them.
  }

  {
// include: web_or_worker_shell_read.js
readAsync = async (url) => {
    var response = await fetch(url, { credentials: 'same-origin' });
    if (response.ok) {
      return response.arrayBuffer();
    }
    throw new Error(response.status + ' : ' + response.url);
  };
// end include: web_or_worker_shell_read.js
  }
} else
{
}

var out = console.log.bind(console);
var err = console.error.bind(console);

// end include: shell.js

// include: preamble.js
// === Preamble library stuff ===

// Documentation for the public APIs defined in this file must be updated in:
//    site/source/docs/api_reference/preamble.js.rst
// A prebuilt local version of the documentation is available at:
//    site/build/text/docs/api_reference/preamble.js.txt
// You can also build docs locally as HTML or other formats in site/
// An online HTML version (which may be of a different version of Emscripten)
//    is up at https://emscripten.org/docs/api_reference/preamble.js.html

var wasmBinary;

// Wasm globals

var wasmModule;

//========================================
// Runtime essentials
//========================================

// whether we are quitting the application. no code should run after this.
// set in exit() and abort()
var ABORT = false;

// set by exit() and abort().  Passed to 'onExit' handler.
// NOTE: This is also used as the process return code in shell environments
// but only when noExitRuntime is false.
var EXITSTATUS;

// In STRICT mode, we only define assert() when ASSERTIONS is set.  i.e. we
// don't define it at all in release modes.  This matches the behaviour of
// MINIMAL_RUNTIME.
// TODO(sbc): Make this the default even without STRICT enabled.
/** @type {function(*, string=)} */
function assert(condition, text) {
  if (!condition) {
    // This build was created without ASSERTIONS defined.  `assert()` should not
    // ever be called in this configuration but in case there are callers in
    // the wild leave this simple abort() implementation here for now.
    abort(text);
  }
}

/**
 * Indicates whether filename is delivered via file protocol (as opposed to http/https)
 * @noinline
 */
var isFileURI = (filename) => filename.startsWith('file://');

// include: runtime_common.js
// include: runtime_exceptions.js
// Base Emscripten EH error class
class EmscriptenEH {}

class EmscriptenSjLj extends EmscriptenEH {}

// end include: runtime_exceptions.js
// include: runtime_debug.js
// end include: runtime_debug.js
// Memory management

var runtimeInitialized = false;



// When ALLOW_MEMORY_GROWTH is enabled, the conversion from Wasm
// memory to ArrayBuffer requires some additional logic.
function getMemoryBuffer() {
  return wasmMemory.buffer;
}

function updateMemoryViews() {
  // If we already have a heap that is resizeable/growable buffer we don't
  // need to do anything in updateMemoryViews.
  if (HEAP8?.buffer?.resizable) return;
  var b = getMemoryBuffer();
  HEAP8 = new Int8Array(b);
  
  Module['HEAPU8'] = HEAPU8 = new Uint8Array(b);
  
  
  HEAPU32 = new Uint32Array(b);
  
  
  
  
}

// include: memoryprofiler.js
// end include: memoryprofiler.js
// end include: runtime_common.js
function preRun() {
  var preRun = Module['preRun'];
  if (preRun) {
    if (typeof preRun === 'function') preRun = [preRun];
    onPreRuns.push(...preRun);
  }
  // Begin ATPRERUNS hooks
  callRuntimeCallbacks(onPreRuns);
  // End ATPRERUNS hooks
}

function initRuntime() {
  runtimeInitialized = true;

  // No ATINITS hooks

  wasmExports['__wasm_call_ctors']();

  // No ATPOSTCTORS hooks

}

function postRun() {

  var postRun = Module['postRun'];
  if (postRun) {
    if (typeof postRun === 'function') postRun = [postRun];
    onPostRuns.push(...postRun);
  }

  // Begin ATPOSTRUNS hooks
  callRuntimeCallbacks(onPostRuns);
  // End ATPOSTRUNS hooks
}

/**
 * @param {string|number=} what
 */
function abort(what) {
  Module['onAbort']?.(what);

  what = `Aborted(${what})`;
  // TODO(sbc): Should we remove printing and leave it up to whoever
  // catches the exception?
  err(what);

  ABORT = true;

  what += '. Build with -sASSERTIONS for more info.';

  // Use a wasm runtime error, because a JS error might be seen as a foreign
  // exception, which means we'd run destructors on it. We need the error to
  // simply make the program stop.
  // FIXME This approach does not work in Wasm EH because it currently does not assume
  // all RuntimeErrors are from traps; it decides whether a RuntimeError is from
  // a trap or not based on a hidden field within the object. So at the moment
  // we don't have a way of throwing a wasm trap from JS. TODO Make a JS API that
  // allows this in the wasm spec.
  throw new WebAssembly.RuntimeError(what);
}

var wasmBinaryFile;

function findWasmBinary() {
  return locateFile('tp_core.wasm');
}

function getBinarySync(file) {
  if (readBinary) {
    return readBinary(file);
  }
  // Throwing a plain string here, even though it not normally advisable since
  // this gets turning into an `abort` in instantiateArrayBuffer.
  throw 'both async and sync fetching of the wasm failed';
}

async function getWasmBinary(binaryFile) {
  // If we don't have the binary yet, load it asynchronously using readAsync.
  if (!wasmBinary) {
    // Fetch the binary using readAsync
    try {
      // Await so a rejection is caught and falls back to getBinarySync.
      return await readAsync(binaryFile);
    } catch {
      // Fall back to getBinarySync below;
    }
  }

  // Otherwise, getBinarySync should be able to get it synchronously
  return getBinarySync(binaryFile);
}

async function instantiateArrayBuffer(binaryFile, imports) {
  try {
    var binary = await getWasmBinary(binaryFile);
    var instance = await WebAssembly.instantiate(binary, imports);
    return instance;
  } catch (reason) {
    err(`failed to asynchronously prepare wasm: ${reason}`);

    abort(reason);
  }
}

async function instantiateAsync(binary, binaryFile, imports) {
  if (!binary
     ) {
    try {
      var response = fetch(binaryFile, { credentials: 'same-origin' });
      var instantiationResult = await WebAssembly.instantiateStreaming(response, imports);
      return instantiationResult;
    } catch (reason) {
      // We expect the most common failure cause to be a bad MIME type for the binary,
      // in which case falling back to ArrayBuffer instantiation should work.
      err(`wasm streaming compile failed: ${reason}`);
      err('falling back to ArrayBuffer instantiation');
      // fall back of instantiateArrayBuffer below
    };
  }
  return instantiateArrayBuffer(binaryFile, imports);
}

function getWasmImports() {
  // prepare imports
  var imports = {
    'env': wasmImports,
    'wasi_snapshot_preview1': wasmImports,
  };
  return imports;
}

// Create the wasm instance.
// Receives the wasm imports, returns the exports.
async function createWasm() {
  // Load the wasm module and create an instance of using native support in the JS engine.
  // handle a generated wasm instance, receiving its exports and
  // performing other necessary setup
  function receiveInstance(instance) {
    wasmExports = instance.exports;

    assignWasmExports(wasmExports);

    updateMemoryViews();

    return wasmExports;
  }

  var info = getWasmImports();

  // User shell pages can write their own Module.instantiateWasm = function(imports, successCallback) callback
  // to manually instantiate the Wasm module themselves. This allows pages to
  // run the instantiation parallel to any other async startup actions they are
  // performing.
  // Also pthreads and wasm workers initialize the wasm instance through this
  // path.
  var instantiateWasm = Module['instantiateWasm'];
  if (instantiateWasm) {
    return new Promise((resolve) => {
        instantiateWasm(info, (inst, mod) => {
          wasmModule = mod;
          resolve(receiveInstance(inst));
        });
    });
  }

  wasmBinaryFile ??= findWasmBinary();
  var result = await instantiateAsync(wasmBinary, wasmBinaryFile, info);
  wasmModule = result.module;
  return receiveInstance(result.instance);
}

// end include: preamble.js

// Begin JS library code

  class ExitStatus {
      name = 'ExitStatus';
      constructor(status) {
        this.message = `Program terminated with exit(${status})`;
        this.status = status;
      }
    }
  /** @type {!Int8Array} */
  var HEAP8;
  var callRuntimeCallbacks = (callbacks) => {
      while (callbacks.length > 0) {
        // Pass the module as the first argument.
        callbacks.shift()(Module);
      }
    };
  var onPostRuns = [];
  var addOnPostRun = (cb) => onPostRuns.push(cb);
  var onPreRuns = [];
  var addOnPreRun = (cb) => onPreRuns.push(cb);

  var noExitRuntime = true;
  var stackRestore = (val) => __emscripten_stack_restore(val);
  var stackSave = () => _emscripten_stack_get_current();

  /** @type {!Uint32Array} */
  var HEAPU32;
  class ExceptionInfo {
      // excPtr - Thrown object pointer to wrap. Metadata pointer is calculated from it.
      constructor(excPtr) {
        this.excPtr = excPtr;
        this.ptr = excPtr - 24;
      }
  
      set_type(type) {
        HEAPU32[(((this.ptr)+(4))>>2)] = type;
      }
  
      get_type() {
        return HEAPU32[(((this.ptr)+(4))>>2)];
      }
  
      set_destructor(destructor) {
        HEAPU32[(((this.ptr)+(8))>>2)] = destructor;
      }
  
      get_destructor() {
        return HEAPU32[(((this.ptr)+(8))>>2)];
      }
  
      set_caught(caught) {
        caught = caught ? 1 : 0;
        HEAP8[(this.ptr)+(12)] = caught;
      }
  
      get_caught() {
        return HEAP8[(this.ptr)+(12)] != 0;
      }
  
      set_rethrown(rethrown) {
        rethrown = rethrown ? 1 : 0;
        HEAP8[(this.ptr)+(13)] = rethrown;
      }
  
      get_rethrown() {
        return HEAP8[(this.ptr)+(13)] != 0;
      }
  
      // Initialize native structure fields. Should be called once after allocated.
      init(type, destructor) {
        this.set_adjusted_ptr(0);
        this.set_type(type);
        this.set_destructor(destructor);
      }
  
      set_adjusted_ptr(adjustedPtr) {
        HEAPU32[(((this.ptr)+(16))>>2)] = adjustedPtr;
      }
  
      get_adjusted_ptr() {
        return HEAPU32[(((this.ptr)+(16))>>2)];
      }
    }
  var uncaughtExceptionCount = 0;
  var __Unwind_RaiseException = (ex) => {
      abort()
    };
  var ___cxa_throw = (ptr, type, destructor) => {
      var info = new ExceptionInfo(ptr);
      // Initialize ExceptionInfo content after it was allocated in __cxa_allocate_exception.
      info.init(type, destructor);
      uncaughtExceptionCount++;
      __Unwind_RaiseException(ptr);
    };
  var __abort_js = () =>
      abort('');
  var _emscripten_date_now = () => Date.now();
  /** @type {!Uint8Array} */
  var HEAPU8;
  var alignMemory = (size, alignment) => {
      return Math.ceil(size / alignment) * alignment;
    };
  var getHeapMax = () =>
      // Stay one Wasm page short of 4GB: while e.g. Chrome is able to allocate
      // full 4GB Wasm memories, the size will wrap back to 0 bytes in Wasm side
      // for any code that deals with heap sizes, which would require special
      // casing all heap size related code to treat 0 specially.
      2147483648;
  var growMemory = (size) => {
      var oldHeapSize = wasmMemory.buffer.byteLength;
      var pages = ((size - oldHeapSize + 65535) / 65536) | 0;
      try {
        // round size grow request up to wasm page size (fixed 64KB per spec)
        wasmMemory.grow(pages); // .grow() takes a delta compared to the previous size
        updateMemoryViews();
        return 1 /*success*/;
      } catch(e) {
      }
      // implicit 0 return to save code size (caller will cast 'undefined' into 0
      // anyhow)
    };
  var _emscripten_resize_heap = (requestedSize) => {
      var oldSize = HEAPU8.length;
      // With CAN_ADDRESS_2GB or MEMORY64, pointers are already unsigned.
      requestedSize >>>= 0;
      // With multithreaded builds, races can happen (another thread might increase the size
      // in between), so return a failure, and let the caller retry.
  
      // Memory resize rules:
      // 1.  Always increase heap size to at least the requested size, rounded up
      //     to next page multiple.
      // 2a. If MEMORY_GROWTH_LINEAR_STEP == -1, excessively resize the heap
      //     geometrically: increase the heap size according to
      //     MEMORY_GROWTH_GEOMETRIC_STEP factor (default +20%), At most
      //     overreserve by MEMORY_GROWTH_GEOMETRIC_CAP bytes (default 96MB).
      // 2b. If MEMORY_GROWTH_LINEAR_STEP != -1, excessively resize the heap
      //     linearly: increase the heap size by at least
      //     MEMORY_GROWTH_LINEAR_STEP bytes.
      // 3.  Max size for the heap is capped at 2048MB-WASM_PAGE_SIZE, or by
      //     MAXIMUM_MEMORY, or by ASAN limit, depending on which is smallest
      // 4.  If we were unable to allocate as much memory, it may be due to
      //     over-eager decision to excessively reserve due to (3) above.
      //     Hence if an allocation fails, cut down on the amount of excess
      //     growth, in an attempt to succeed to perform a smaller allocation.
  
      // A limit is set for how much we can grow. We should not exceed that
      // (the wasm binary specifies it, so if we tried, we'd fail anyhow).
      var maxHeapSize = getHeapMax();
      if (requestedSize > maxHeapSize) {
        return false;
      }
  
      // Loop through potential heap size increases. If we attempt a too eager
      // reservation that fails, cut down on the attempted size and reserve a
      // smaller bump instead. (max 3 times, chosen somewhat arbitrarily)
      for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
        var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown); // ensure geometric growth
        // but limit overreserving (default to capping at +96MB overgrowth at most)
        overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296 );
  
        var newSize = Math.min(maxHeapSize, alignMemory(Math.max(requestedSize, overGrownHeapSize), 65536));
  
        var replacement = growMemory(newSize);
        if (replacement) {
  
          return true;
        }
      }
      return false;
    };
  var UTF8Decoder = globalThis.TextDecoder && new TextDecoder();
  
    /**
   * heapOrArray is either a regular array, or a JavaScript typed array view.
   * @param {number} idx
   * @param {number=} maxBytesToRead
   * @param {boolean=} ignoreNul
   * @return {number}
   */
  var findStringEnd = (heapOrArray, idx, maxBytesToRead, ignoreNul) => {
      var maxIdx = idx + maxBytesToRead;
      if (ignoreNul) return maxIdx;
      // TextDecoder needs to know the byte length in advance, it doesn't stop on
      // null terminator by itself.
      // As a tiny code save trick, compare idx against maxIdx using a negation,
      // so that maxBytesToRead=undefined/NaN means Infinity.
      while (heapOrArray[idx] && !(idx >= maxIdx)) ++idx;
      return idx;
    };
  
    /**
   * Given a pointer 'idx' to a null-terminated UTF8-encoded string in the given
   * array that contains uint8 values, returns a copy of that string as a
   * Javascript String object.
   * heapOrArray is either a regular array, or a JavaScript typed array view.
   * @param {number=} idx
   * @param {number=} maxBytesToRead
   * @param {boolean=} ignoreNul - If true, the function will not stop on a NUL character.
   * @return {string}
   */
  var UTF8ArrayToString = (heapOrArray, idx = 0, maxBytesToRead, ignoreNul) => {
  
      var endPtr = findStringEnd(heapOrArray, idx, maxBytesToRead, ignoreNul);
  
      // When using conditional TextDecoder, skip it for short strings as the overhead of the native call is not worth it.
      if (endPtr - idx > 16 && heapOrArray.buffer && UTF8Decoder) {
        return UTF8Decoder.decode(heapOrArray.subarray(idx, endPtr));
      }
      var str = '';
      while (idx < endPtr) {
        // For UTF8 byte structure, see:
        // http://en.wikipedia.org/wiki/UTF-8#Description
        // https://www.ietf.org/rfc/rfc2279.txt
        // https://tools.ietf.org/html/rfc3629
        var u0 = heapOrArray[idx++];
        if (!(u0 & 0x80)) { str += String.fromCharCode(u0); continue; }
        var u1 = heapOrArray[idx++] & 63;
        if ((u0 & 0xE0) == 0xC0) { str += String.fromCharCode(((u0 & 31) << 6) | u1); continue; }
        var u2 = heapOrArray[idx++] & 63;
        if ((u0 & 0xF0) == 0xE0) {
          u0 = ((u0 & 15) << 12) | (u1 << 6) | u2;
        } else {
          u0 = ((u0 & 7) << 18) | (u1 << 12) | (u2 << 6) | (heapOrArray[idx++] & 63);
        }
  
        if (u0 < 0x10000) {
          str += String.fromCharCode(u0);
        } else {
          var ch = u0 - 0x10000;
          str += String.fromCharCode(0xD800 | (ch >> 10), 0xDC00 | (ch & 0x3FF));
        }
      }
      return str;
    };
  var printCharBuffers = [null,[],[]];
  var printChar = (stream, curr) => {
      var buffer = printCharBuffers[stream];
      if (!curr || curr === 10) {
        (stream === 1 ? out : err)(UTF8ArrayToString(buffer));
        buffer.length = 0;
      } else {
        buffer.push(curr);
      }
    };
  var flush_NO_FILESYSTEM = () => {
      // flush anything remaining in the buffers during shutdown
      if (printCharBuffers[1].length) printChar(1, 10);
      if (printCharBuffers[2].length) printChar(2, 10);
    };
  var _fd_write = (fd, iov, iovcnt, pnum) => {
      // hack to support printf in SYSCALLS_REQUIRE_FILESYSTEM=0
      var num = 0;
      for (var i = 0; i < iovcnt; i++) {
        var ptr = HEAPU32[((iov)>>2)];
        var len = HEAPU32[(((iov)+(4))>>2)];
        iov += 8;
        for (var j = 0; j < len; j++) {
          printChar(fd, HEAPU8[ptr+j]);
        }
        num += len;
      }
      HEAPU32[((pnum)>>2)] = num;
      return 0;
    };
  var UTF8ToString_cache = {
  };
  
    /**
   * Given a pointer 'ptr' to a null-terminated UTF8-encoded string in the
   * emscripten HEAP, returns a copy of that string as a Javascript String object.
   *
   * @param {number} ptr
   * @param {number=} maxBytesToRead - An optional length that specifies the
   *   maximum number of bytes to read. You can omit this parameter to scan the
   *   string until the first 0 byte. If maxBytesToRead is passed, and the string
   *   at [ptr, ptr+maxBytesToReadr[ contains a null byte in the middle, then the
   *   string will cut short at that byte index.
   * @param {boolean=} ignoreNul - If true, the function will not stop on a NUL character.
   * @return {string}
   */
  var UTF8ToString = (ptr, maxBytesToRead, ignoreNul) => {
  
      // Only cache full string reads (when maxBytesToRead is omitted).
      // We use `== null` here since its shorter than `=== undefined`
      var useCache = maxBytesToRead == null && ptr >= 1024 && ptr < 85601;
      if (useCache) {
        var rtn = UTF8ToString_cache[ptr];
        if (rtn != null) {
          return rtn;
        }
      }
  
      var rtn = ptr ? UTF8ArrayToString(HEAPU8, ptr, maxBytesToRead, ignoreNul) : '';
  
      if (useCache) {
        UTF8ToString_cache[ptr] = rtn;
      }
  
      return rtn;
    };
  var getCFunc = (ident) => {
      var func = Module['_' + ident]; // closure exported function
      return func;
    };
  var stackAlloc = (sz) => __emscripten_stack_alloc(sz);
  var lengthBytesUTF8 = (str) => {
      var len = 0;
      for (var i = 0; i < str.length; ++i) {
        var u = str.codePointAt(i);
        if (u <= 0x7F) {
          len++;
        } else if (u <= 0x7FF) {
          len += 2;
        } else if (u <= 0xFFFF) {
          len += 3;
        } else {
          len += 4;
          // Gotcha: if codePoint is over 0xFFFF, it is represented as a surrogate pair in UTF-16.
          // We need to manually skip over the second code unit for correct iteration.
          i++;
        }
      }
      return len;
    };
  var stringToUTF8Array = (str, heap, outIdx, maxBytesToWrite) => {
      // Parameter maxBytesToWrite is not optional. Negative values, 0, null,
      // undefined and false each don't write out any bytes.
      if (!(maxBytesToWrite > 0))
        return 0;
  
      var startIdx = outIdx;
      var endIdx = outIdx + maxBytesToWrite - 1; // -1 for string null terminator.
      for (var i = 0; i < str.length; ++i) {
        // For UTF8 byte structure, see http://en.wikipedia.org/wiki/UTF-8#Description
        // and https://www.ietf.org/rfc/rfc2279.txt
        // and https://tools.ietf.org/html/rfc3629
        var u = str.codePointAt(i);
        if (u <= 0x7F) {
          if (outIdx >= endIdx) break;
          heap[outIdx++] = u;
        } else if (u <= 0x7FF) {
          if (outIdx + 1 >= endIdx) break;
          heap[outIdx++] = 0xC0 | (u >> 6);
          heap[outIdx++] = 0x80 | (u & 63);
        } else if (u <= 0xFFFF) {
          if (outIdx + 2 >= endIdx) break;
          heap[outIdx++] = 0xE0 | (u >> 12);
          heap[outIdx++] = 0x80 | ((u >> 6) & 63);
          heap[outIdx++] = 0x80 | (u & 63);
        } else {
          if (outIdx + 3 >= endIdx) break;
          heap[outIdx++] = 0xF0 | (u >> 18);
          heap[outIdx++] = 0x80 | ((u >> 12) & 63);
          heap[outIdx++] = 0x80 | ((u >> 6) & 63);
          heap[outIdx++] = 0x80 | (u & 63);
          // Gotcha: if codePoint is over 0xFFFF, it is represented as a surrogate pair in UTF-16.
          // We need to manually skip over the second code unit for correct iteration.
          i++;
        }
      }
      // Null-terminate the pointer to the buffer.
      heap[outIdx] = 0;
      return outIdx - startIdx;
    };
  var stringToUTF8 = (str, outPtr, maxBytesToWrite) => {
      return stringToUTF8Array(str, HEAPU8, outPtr, maxBytesToWrite);
    };
  var stringToUTF8OnStack = (str) => {
      var size = lengthBytesUTF8(str) + 1;
      var ret = stackAlloc(size);
      stringToUTF8(str, ret, size);
      return ret;
    };
  var writeArrayToMemory = (array, buffer) => {
      HEAP8.set(array, buffer);
    };
  
    /**
   * @param {string|null=} returnType
   * @param {Array=} argTypes
   * @param {Array=} args
   * @param {Object=} opts
   */
  var ccall = (ident, returnType, argTypes, args, opts) => {
      // For fast lookup of conversion functions
      var toC = {
        'string': (str) => {
          var ret = 0;
          if (str !== null && str !== undefined && str !== 0) { // null string
            ret = stringToUTF8OnStack(str);
          }
          return ret;
        },
        'array': (arr) => {
          var ret = stackAlloc(arr.length);
          writeArrayToMemory(arr, ret);
          return ret;
        }
      };
  
      function convertReturnValue(ret) {
        if (returnType === 'string') {
          return UTF8ToString(ret);
        }
        if (returnType === 'boolean') return Boolean(ret);
        return ret;
      }
  
      var func = getCFunc(ident);
      var cArgs = [];
      var stack = 0;
      if (args) {
        for (var i = 0; i < args.length; i++) {
          var converter = toC[argTypes[i]];
          if (converter) {
            if (!stack) stack = stackSave();
            cArgs[i] = converter(args[i]);
          } else {
            cArgs[i] = args[i];
          }
        }
      }
      var ret = func(...cArgs);
      function onDone(ret) {
        if (stack) stackRestore(stack);
        return convertReturnValue(ret);
      }
  
      ret = onDone(ret);
      return ret;
    };
  
    /**
   * @param {string=} returnType
   * @param {Array=} argTypes
   * @param {Object=} opts
   */
  var cwrap = (ident, returnType, argTypes, opts) => {
      // When the function takes numbers and returns a number, we can just return
      // the original function
      var numericArgs = !argTypes || argTypes.every((type) => type === 'number' || type === 'boolean');
      var numericRet = returnType !== 'string';
      if (numericRet && numericArgs && !opts) {
        return getCFunc(ident);
      }
      return (...args) => ccall(ident, returnType, argTypes, args, opts);
    };

// End JS library code

// include: postlibrary.js
// This file is included after the automatically-generated JS library code
// but before the wasm module is created.

{

  // Begin ATMODULES hooks
  if (Module['noExitRuntime']) noExitRuntime = Module['noExitRuntime'];
if (Module['print']) out = Module['print'];
if (Module['printErr']) err = Module['printErr'];
  // End ATMODULES hooks

  if (Module['arguments']) programArgs = Module['arguments'];
  if (Module['thisProgram']) thisProgram = Module['thisProgram'];

  var preInit = Module['preInit'];
  if (preInit) {
    if (typeof preInit === 'function') Module['preInit'] = preInit = [preInit];
    // Written as a loop so that preInit functions that themselves add more
    // preInit functions.  Is this actually needed?
    while (preInit.length > 0) {
      preInit.shift()();
    }
  }
}

// Begin runtime exports
  Module['ccall'] = ccall;
  Module['cwrap'] = cwrap;
  // End runtime exports
  // Begin JS library exports
  // End JS library exports

// end include: postlibrary.js

function tp_js_on_sfx(id) { if (Module.onSfx) Module.onSfx(id); }

// Imports from the Wasm binary.
var _tp_seed_random,
  _tp_tick,
  _tp_debug_status,
  _tp_is_egg,
  _tp_species_id,
  _tp_fullness,
  _tp_joy,
  _tp_energy,
  _tp_hygiene,
  _tp_poops,
  _tp_sleeping,
  _tp_level,
  _tp_name,
  _tp_feed_berry,
  _tp_feed_candy,
  _tp_play,
  _tp_toggle_light,
  _tp_clean,
  _tp_caress,
  _tp_egg_tap,
  _tp_awaiting_starter,
  _tp_starter_count,
  _tp_starter_dex,
  _tp_choose_starter,
  _tp_choose_starter_title,
  _tp_play_title,
  _tp_bar_label,
  _tp_sound_mode_label,
  _tp_lang_label,
  _tp_raised_caught_line,
  _tp_hit_fast_text,
  _tp_great_joy_text,
  _tp_plus_joy_text,
  _tp_catch_title,
  _tp_clean_title,
  _tp_type_title,
  _tp_memo_watch_text,
  _tp_memo_wrong_text,
  _tp_filter_all_text,
  _tp_caught_mark_text,
  _tp_detail_back_text,
  _tp_name_label,
  _tp_effective_text,
  _tp_not_effective_text,
  _tp_score_line,
  _tp_round_line,
  _tp_memo_turn_line,
  _tp_rec_line,
  _tp_def_gain_line,
  _tp_hyg_gain_line,
  _tp_atk_gain_line,
  _tp_pokedex_line,
  _tp_egg_cracks,
  _tp_egg_rarity,
  _tp_show_heart,
  _tp_eating,
  _tp_mood,
  _tp_dex_biome,
  _tp_dex_accent,
  _tp_egg_message,
  _tp_egg_rarity_label,
  _tp_header_name,
  _tp_status_message,
  _tp_show_medal,
  _tp_show_milestone,
  _tp_medal_banner_title,
  _tp_milestone_title,
  _tp_new_medal_name,
  _tp_milestone_line,
  _tp_release_question,
  _tp_yes_text,
  _tp_no_text,
  _tp_release,
  _tp_game_high,
  _tp_play_result,
  _tp_catch_high,
  _tp_memo_high,
  _tp_clean_high,
  _tp_type_high,
  _tp_catch_result,
  _tp_last_gain,
  _tp_memo_result,
  _tp_clean_result,
  _tp_type_result,
  _tp_type_effect_pct,
  _tp_dex_count,
  _tp_dex_registered,
  _tp_dex_caught,
  _tp_dex_shiny,
  _tp_registered_count,
  _tp_caught_count,
  _tp_dex_name,
  _tp_dex_type1,
  _tp_dex_type2,
  _tp_set_language,
  _tp_language,
  _tp_settings_title,
  _tp_back_hint,
  _tp_export_state,
  _tp_export_ptr,
  _tp_import_state,
  _tp_species_name,
  _tp_streak_line,
  _tp_info_line,
  _tp_rename_hint,
  _tp_bond_label,
  _tp_bond,
  _tp_streak,
  _tp_best_streak,
  _tp_has_nick,
  _tp_rename,
  _tp_kb_reset,
  _tp_kb_set,
  _tp_kb_jamo,
  _tp_kb_ascii,
  _tp_kb_backspace,
  _tp_kb_text,
  _tp_kb_byte_len,
  _tp_kb_char_len,
  _tp_kb_jamo_text,
  _tp_nick_capacity,
  _tp_wants_evolve,
  _tp_wants_farewell,
  _tp_can_runaway,
  _tp_evolving_now,
  _tp_evolve_progress,
  _tp_ceremony,
  _tp_ceremony_progress,
  _tp_evolve,
  _tp_decline_evolve,
  _tp_decline_farewell,
  _tp_start_farewell,
  _tp_start_runaway,
  _tp_evolve_button_text,
  _tp_farewell_button_text,
  _tp_runaway_button_text,
  _tp_evolve_question,
  _tp_evolve_keep_text,
  _tp_farewell_question,
  _tp_farewell_go_text,
  _tp_farewell_stay_text,
  _tp_ceremony_message,
  _tp_personality_kind,
  _tp_personality_title,
  _tp_personality_name,
  _tp_personality_hint,
  _tp_personality_age_line,
  _tp_records_title,
  _tp_ball_record_label,
  _tp_catch_record_label,
  _tp_memo_record_label,
  _tp_clean_record_label,
  _tp_type_record_label,
  _tp_best_battle_streak,
  _tp_battle_title,
  _tp_battle_record_line,
  _tp_battle_streak_line,
  _tp_battle_best_line,
  _tp_wild_battle_text,
  _tp_train_button_text,
  _tp_atk_stat,
  _tp_def_stat,
  _tp_spe_stat,
  _tp_weight,
  _tp_stat_label,
  _tp_strength_high,
  _tp_medal_count,
  _tp_has_medal,
  _tp_medal_description,
  _tp_medals_line,
  _tp_progress_title,
  _tp_level_line,
  _tp_minutes_into_level,
  _tp_minutes_per_level,
  _tp_next_level_line,
  _tp_evolution_label,
  _tp_evolution_status,
  _tp_evolution_status_kind,
  _tp_can_evolve_now,
  _tp_mistakes_line,
  _tp_care_mistakes,
  _tp_battle_wild_question_text,
  _tp_battle_fight_text,
  _tp_battle_later_text,
  _tp_battle_title_text,
  _tp_battle_run_text,
  _tp_battle_attack_text,
  _tp_battle_dodge_text,
  _tp_battle_quick_attack_text,
  _tp_battle_heavy_attack_text,
  _tp_battle_catch_wild_text,
  _tp_battle_leave_wild_text,
  _tp_battle_ok_text,
  _tp_battle_caught_ok_text,
  _tp_battle_escaped_text,
  _tp_battle_check_wild,
  _tp_wild_prompt_active,
  _tp_wild_prompt_dex,
  _tp_wild_prompt_level,
  _tp_wild_dismiss,
  _tp_wild_accept,
  _tp_battle_can_start,
  _tp_battle_start,
  _tp_battle_close,
  _tp_battle_is_open,
  _tp_battle_resolved,
  _tp_battle_wild_dex,
  _tp_battle_wild_level,
  _tp_battle_wild_already_caught,
  _tp_battle_player_hp,
  _tp_battle_player_max_hp,
  _tp_battle_enemy_hp,
  _tp_battle_enemy_max_hp,
  _tp_battle_rest_uses_left,
  _tp_battle_attack_menu_open,
  _tp_battle_last_enemy_damage,
  _tp_battle_player_won,
  _tp_battle_round,
  _tp_battle_message,
  _tp_battle_round_label,
  _tp_battle_player_label,
  _tp_battle_enemy_label,
  _tp_battle_rest_text,
  _tp_battle_open_attack_menu,
  _tp_battle_close_attack_menu,
  _tp_battle_quick_attack,
  _tp_battle_heavy_attack,
  _tp_battle_dodge,
  _tp_battle_rest,
  _tp_battle_result_text,
  _tp_battle_rounds_line,
  _tp_battle_damage_line,
  _tp_battle_reward_line,
  _tp_battle_catch_offered,
  _tp_battle_catch_done,
  _tp_battle_catch_tried,
  _tp_battle_catch_success,
  _tp_battle_respect_catch,
  _tp_battle_close_chance_text,
  _tp_battle_try_catch,
  _tp_battle_leave_wild,
  _tp_daily_title,
  _tp_day_phase_label,
  _tp_daily_goal_count,
  _tp_done_text,
  _tp_ensure_daily_goals,
  _tp_daily_goal_complete,
  _tp_daily_goal_label,
  _tp_daily_goal_kind,
  _tp_daily_goal_progress,
  _tp_daily_goal_target,
  _tp_daily_reward_line,
  _tp_box_title,
  _tp_caught_count_line,
  _tp_known_count_line,
  _tp_dex_goal_line,
  _tp_no_catches_text,
  _tp_raised_mark_text,
  _tp_box_sort_label,
  _tp_cycle_box_sort,
  _tp_box_invalidate,
  _tp_page_line,
  _tp_box_page_count,
  _tp_box_dex_at,
  _tp_expedition_title,
  _tp_expedition_ready,
  _tp_expedition_active,
  _tp_expedition_found_line,
  _tp_expedition_claim_text,
  _tp_expedition_back_in_line,
  _tp_expedition_wait_text,
  _tp_expedition_inventory_full_text,
  _tp_expedition_need_energy_text,
  _tp_expedition_inventory_full,
  _tp_expedition_duration_label,
  _tp_expedition_cost_label,
  _tp_expedition_can_start,
  _tp_claim_expedition,
  _tp_start_expedition,
  _tp_inventory_title,
  _tp_expedition_item_label,
  _tp_expedition_item_count,
  _tp_expedition_item_color,
  _tp_use_expedition_item,
  _tp_train_choice_title,
  _tp_train_stat_label,
  _tp_train_stat_usable,
  _tp_train_maxed_text,
  _tp_use_train_item,
  _tp_expedition_hud_state,
  _tp_expedition_hud_label,
  _tp_sack_start,
  _tp_sack_hits,
  _tp_sack_over_until_reached,
  _tp_sack_is_over,
  _tp_sack_gain,
  _tp_sack_ms_left,
  _tp_sack_new_high,
  _tp_strength_high2,
  _tp_sack_step,
  _tp_sack_tap,
  _tp_hits_line,
  _tp_strength_gain_line,
  _tp_new_record_text,
  _tp_record_line,
  _malloc,
  _free,
  _setThrew,
  __emscripten_stack_restore,
  __emscripten_stack_alloc,
  _emscripten_stack_get_current,
  memory,
  __indirect_function_table,
  wasmMemory;


function assignWasmExports(wasmExports) {
  _tp_seed_random = Module['_tp_seed_random'] = wasmExports['tp_seed_random'];
  _tp_tick = Module['_tp_tick'] = wasmExports['tp_tick'];
  _tp_debug_status = Module['_tp_debug_status'] = wasmExports['tp_debug_status'];
  _tp_is_egg = Module['_tp_is_egg'] = wasmExports['tp_is_egg'];
  _tp_species_id = Module['_tp_species_id'] = wasmExports['tp_species_id'];
  _tp_fullness = Module['_tp_fullness'] = wasmExports['tp_fullness'];
  _tp_joy = Module['_tp_joy'] = wasmExports['tp_joy'];
  _tp_energy = Module['_tp_energy'] = wasmExports['tp_energy'];
  _tp_hygiene = Module['_tp_hygiene'] = wasmExports['tp_hygiene'];
  _tp_poops = Module['_tp_poops'] = wasmExports['tp_poops'];
  _tp_sleeping = Module['_tp_sleeping'] = wasmExports['tp_sleeping'];
  _tp_level = Module['_tp_level'] = wasmExports['tp_level'];
  _tp_name = Module['_tp_name'] = wasmExports['tp_name'];
  _tp_feed_berry = Module['_tp_feed_berry'] = wasmExports['tp_feed_berry'];
  _tp_feed_candy = Module['_tp_feed_candy'] = wasmExports['tp_feed_candy'];
  _tp_play = Module['_tp_play'] = wasmExports['tp_play'];
  _tp_toggle_light = Module['_tp_toggle_light'] = wasmExports['tp_toggle_light'];
  _tp_clean = Module['_tp_clean'] = wasmExports['tp_clean'];
  _tp_caress = Module['_tp_caress'] = wasmExports['tp_caress'];
  _tp_egg_tap = Module['_tp_egg_tap'] = wasmExports['tp_egg_tap'];
  _tp_awaiting_starter = Module['_tp_awaiting_starter'] = wasmExports['tp_awaiting_starter'];
  _tp_starter_count = Module['_tp_starter_count'] = wasmExports['tp_starter_count'];
  _tp_starter_dex = Module['_tp_starter_dex'] = wasmExports['tp_starter_dex'];
  _tp_choose_starter = Module['_tp_choose_starter'] = wasmExports['tp_choose_starter'];
  _tp_choose_starter_title = Module['_tp_choose_starter_title'] = wasmExports['tp_choose_starter_title'];
  _tp_play_title = Module['_tp_play_title'] = wasmExports['tp_play_title'];
  _tp_bar_label = Module['_tp_bar_label'] = wasmExports['tp_bar_label'];
  _tp_sound_mode_label = Module['_tp_sound_mode_label'] = wasmExports['tp_sound_mode_label'];
  _tp_lang_label = Module['_tp_lang_label'] = wasmExports['tp_lang_label'];
  _tp_raised_caught_line = Module['_tp_raised_caught_line'] = wasmExports['tp_raised_caught_line'];
  _tp_hit_fast_text = Module['_tp_hit_fast_text'] = wasmExports['tp_hit_fast_text'];
  _tp_great_joy_text = Module['_tp_great_joy_text'] = wasmExports['tp_great_joy_text'];
  _tp_plus_joy_text = Module['_tp_plus_joy_text'] = wasmExports['tp_plus_joy_text'];
  _tp_catch_title = Module['_tp_catch_title'] = wasmExports['tp_catch_title'];
  _tp_clean_title = Module['_tp_clean_title'] = wasmExports['tp_clean_title'];
  _tp_type_title = Module['_tp_type_title'] = wasmExports['tp_type_title'];
  _tp_memo_watch_text = Module['_tp_memo_watch_text'] = wasmExports['tp_memo_watch_text'];
  _tp_memo_wrong_text = Module['_tp_memo_wrong_text'] = wasmExports['tp_memo_wrong_text'];
  _tp_filter_all_text = Module['_tp_filter_all_text'] = wasmExports['tp_filter_all_text'];
  _tp_caught_mark_text = Module['_tp_caught_mark_text'] = wasmExports['tp_caught_mark_text'];
  _tp_detail_back_text = Module['_tp_detail_back_text'] = wasmExports['tp_detail_back_text'];
  _tp_name_label = Module['_tp_name_label'] = wasmExports['tp_name_label'];
  _tp_effective_text = Module['_tp_effective_text'] = wasmExports['tp_effective_text'];
  _tp_not_effective_text = Module['_tp_not_effective_text'] = wasmExports['tp_not_effective_text'];
  _tp_score_line = Module['_tp_score_line'] = wasmExports['tp_score_line'];
  _tp_round_line = Module['_tp_round_line'] = wasmExports['tp_round_line'];
  _tp_memo_turn_line = Module['_tp_memo_turn_line'] = wasmExports['tp_memo_turn_line'];
  _tp_rec_line = Module['_tp_rec_line'] = wasmExports['tp_rec_line'];
  _tp_def_gain_line = Module['_tp_def_gain_line'] = wasmExports['tp_def_gain_line'];
  _tp_hyg_gain_line = Module['_tp_hyg_gain_line'] = wasmExports['tp_hyg_gain_line'];
  _tp_atk_gain_line = Module['_tp_atk_gain_line'] = wasmExports['tp_atk_gain_line'];
  _tp_pokedex_line = Module['_tp_pokedex_line'] = wasmExports['tp_pokedex_line'];
  _tp_egg_cracks = Module['_tp_egg_cracks'] = wasmExports['tp_egg_cracks'];
  _tp_egg_rarity = Module['_tp_egg_rarity'] = wasmExports['tp_egg_rarity'];
  _tp_show_heart = Module['_tp_show_heart'] = wasmExports['tp_show_heart'];
  _tp_eating = Module['_tp_eating'] = wasmExports['tp_eating'];
  _tp_mood = Module['_tp_mood'] = wasmExports['tp_mood'];
  _tp_dex_biome = Module['_tp_dex_biome'] = wasmExports['tp_dex_biome'];
  _tp_dex_accent = Module['_tp_dex_accent'] = wasmExports['tp_dex_accent'];
  _tp_egg_message = Module['_tp_egg_message'] = wasmExports['tp_egg_message'];
  _tp_egg_rarity_label = Module['_tp_egg_rarity_label'] = wasmExports['tp_egg_rarity_label'];
  _tp_header_name = Module['_tp_header_name'] = wasmExports['tp_header_name'];
  _tp_status_message = Module['_tp_status_message'] = wasmExports['tp_status_message'];
  _tp_show_medal = Module['_tp_show_medal'] = wasmExports['tp_show_medal'];
  _tp_show_milestone = Module['_tp_show_milestone'] = wasmExports['tp_show_milestone'];
  _tp_medal_banner_title = Module['_tp_medal_banner_title'] = wasmExports['tp_medal_banner_title'];
  _tp_milestone_title = Module['_tp_milestone_title'] = wasmExports['tp_milestone_title'];
  _tp_new_medal_name = Module['_tp_new_medal_name'] = wasmExports['tp_new_medal_name'];
  _tp_milestone_line = Module['_tp_milestone_line'] = wasmExports['tp_milestone_line'];
  _tp_release_question = Module['_tp_release_question'] = wasmExports['tp_release_question'];
  _tp_yes_text = Module['_tp_yes_text'] = wasmExports['tp_yes_text'];
  _tp_no_text = Module['_tp_no_text'] = wasmExports['tp_no_text'];
  _tp_release = Module['_tp_release'] = wasmExports['tp_release'];
  _tp_game_high = Module['_tp_game_high'] = wasmExports['tp_game_high'];
  _tp_play_result = Module['_tp_play_result'] = wasmExports['tp_play_result'];
  _tp_catch_high = Module['_tp_catch_high'] = wasmExports['tp_catch_high'];
  _tp_memo_high = Module['_tp_memo_high'] = wasmExports['tp_memo_high'];
  _tp_clean_high = Module['_tp_clean_high'] = wasmExports['tp_clean_high'];
  _tp_type_high = Module['_tp_type_high'] = wasmExports['tp_type_high'];
  _tp_catch_result = Module['_tp_catch_result'] = wasmExports['tp_catch_result'];
  _tp_last_gain = Module['_tp_last_gain'] = wasmExports['tp_last_gain'];
  _tp_memo_result = Module['_tp_memo_result'] = wasmExports['tp_memo_result'];
  _tp_clean_result = Module['_tp_clean_result'] = wasmExports['tp_clean_result'];
  _tp_type_result = Module['_tp_type_result'] = wasmExports['tp_type_result'];
  _tp_type_effect_pct = Module['_tp_type_effect_pct'] = wasmExports['tp_type_effect_pct'];
  _tp_dex_count = Module['_tp_dex_count'] = wasmExports['tp_dex_count'];
  _tp_dex_registered = Module['_tp_dex_registered'] = wasmExports['tp_dex_registered'];
  _tp_dex_caught = Module['_tp_dex_caught'] = wasmExports['tp_dex_caught'];
  _tp_dex_shiny = Module['_tp_dex_shiny'] = wasmExports['tp_dex_shiny'];
  _tp_registered_count = Module['_tp_registered_count'] = wasmExports['tp_registered_count'];
  _tp_caught_count = Module['_tp_caught_count'] = wasmExports['tp_caught_count'];
  _tp_dex_name = Module['_tp_dex_name'] = wasmExports['tp_dex_name'];
  _tp_dex_type1 = Module['_tp_dex_type1'] = wasmExports['tp_dex_type1'];
  _tp_dex_type2 = Module['_tp_dex_type2'] = wasmExports['tp_dex_type2'];
  _tp_set_language = Module['_tp_set_language'] = wasmExports['tp_set_language'];
  _tp_language = Module['_tp_language'] = wasmExports['tp_language'];
  _tp_settings_title = Module['_tp_settings_title'] = wasmExports['tp_settings_title'];
  _tp_back_hint = Module['_tp_back_hint'] = wasmExports['tp_back_hint'];
  _tp_export_state = Module['_tp_export_state'] = wasmExports['tp_export_state'];
  _tp_export_ptr = Module['_tp_export_ptr'] = wasmExports['tp_export_ptr'];
  _tp_import_state = Module['_tp_import_state'] = wasmExports['tp_import_state'];
  _tp_species_name = Module['_tp_species_name'] = wasmExports['tp_species_name'];
  _tp_streak_line = Module['_tp_streak_line'] = wasmExports['tp_streak_line'];
  _tp_info_line = Module['_tp_info_line'] = wasmExports['tp_info_line'];
  _tp_rename_hint = Module['_tp_rename_hint'] = wasmExports['tp_rename_hint'];
  _tp_bond_label = Module['_tp_bond_label'] = wasmExports['tp_bond_label'];
  _tp_bond = Module['_tp_bond'] = wasmExports['tp_bond'];
  _tp_streak = Module['_tp_streak'] = wasmExports['tp_streak'];
  _tp_best_streak = Module['_tp_best_streak'] = wasmExports['tp_best_streak'];
  _tp_has_nick = Module['_tp_has_nick'] = wasmExports['tp_has_nick'];
  _tp_rename = Module['_tp_rename'] = wasmExports['tp_rename'];
  _tp_kb_reset = Module['_tp_kb_reset'] = wasmExports['tp_kb_reset'];
  _tp_kb_set = Module['_tp_kb_set'] = wasmExports['tp_kb_set'];
  _tp_kb_jamo = Module['_tp_kb_jamo'] = wasmExports['tp_kb_jamo'];
  _tp_kb_ascii = Module['_tp_kb_ascii'] = wasmExports['tp_kb_ascii'];
  _tp_kb_backspace = Module['_tp_kb_backspace'] = wasmExports['tp_kb_backspace'];
  _tp_kb_text = Module['_tp_kb_text'] = wasmExports['tp_kb_text'];
  _tp_kb_byte_len = Module['_tp_kb_byte_len'] = wasmExports['tp_kb_byte_len'];
  _tp_kb_char_len = Module['_tp_kb_char_len'] = wasmExports['tp_kb_char_len'];
  _tp_kb_jamo_text = Module['_tp_kb_jamo_text'] = wasmExports['tp_kb_jamo_text'];
  _tp_nick_capacity = Module['_tp_nick_capacity'] = wasmExports['tp_nick_capacity'];
  _tp_wants_evolve = Module['_tp_wants_evolve'] = wasmExports['tp_wants_evolve'];
  _tp_wants_farewell = Module['_tp_wants_farewell'] = wasmExports['tp_wants_farewell'];
  _tp_can_runaway = Module['_tp_can_runaway'] = wasmExports['tp_can_runaway'];
  _tp_evolving_now = Module['_tp_evolving_now'] = wasmExports['tp_evolving_now'];
  _tp_evolve_progress = Module['_tp_evolve_progress'] = wasmExports['tp_evolve_progress'];
  _tp_ceremony = Module['_tp_ceremony'] = wasmExports['tp_ceremony'];
  _tp_ceremony_progress = Module['_tp_ceremony_progress'] = wasmExports['tp_ceremony_progress'];
  _tp_evolve = Module['_tp_evolve'] = wasmExports['tp_evolve'];
  _tp_decline_evolve = Module['_tp_decline_evolve'] = wasmExports['tp_decline_evolve'];
  _tp_decline_farewell = Module['_tp_decline_farewell'] = wasmExports['tp_decline_farewell'];
  _tp_start_farewell = Module['_tp_start_farewell'] = wasmExports['tp_start_farewell'];
  _tp_start_runaway = Module['_tp_start_runaway'] = wasmExports['tp_start_runaway'];
  _tp_evolve_button_text = Module['_tp_evolve_button_text'] = wasmExports['tp_evolve_button_text'];
  _tp_farewell_button_text = Module['_tp_farewell_button_text'] = wasmExports['tp_farewell_button_text'];
  _tp_runaway_button_text = Module['_tp_runaway_button_text'] = wasmExports['tp_runaway_button_text'];
  _tp_evolve_question = Module['_tp_evolve_question'] = wasmExports['tp_evolve_question'];
  _tp_evolve_keep_text = Module['_tp_evolve_keep_text'] = wasmExports['tp_evolve_keep_text'];
  _tp_farewell_question = Module['_tp_farewell_question'] = wasmExports['tp_farewell_question'];
  _tp_farewell_go_text = Module['_tp_farewell_go_text'] = wasmExports['tp_farewell_go_text'];
  _tp_farewell_stay_text = Module['_tp_farewell_stay_text'] = wasmExports['tp_farewell_stay_text'];
  _tp_ceremony_message = Module['_tp_ceremony_message'] = wasmExports['tp_ceremony_message'];
  _tp_personality_kind = Module['_tp_personality_kind'] = wasmExports['tp_personality_kind'];
  _tp_personality_title = Module['_tp_personality_title'] = wasmExports['tp_personality_title'];
  _tp_personality_name = Module['_tp_personality_name'] = wasmExports['tp_personality_name'];
  _tp_personality_hint = Module['_tp_personality_hint'] = wasmExports['tp_personality_hint'];
  _tp_personality_age_line = Module['_tp_personality_age_line'] = wasmExports['tp_personality_age_line'];
  _tp_records_title = Module['_tp_records_title'] = wasmExports['tp_records_title'];
  _tp_ball_record_label = Module['_tp_ball_record_label'] = wasmExports['tp_ball_record_label'];
  _tp_catch_record_label = Module['_tp_catch_record_label'] = wasmExports['tp_catch_record_label'];
  _tp_memo_record_label = Module['_tp_memo_record_label'] = wasmExports['tp_memo_record_label'];
  _tp_clean_record_label = Module['_tp_clean_record_label'] = wasmExports['tp_clean_record_label'];
  _tp_type_record_label = Module['_tp_type_record_label'] = wasmExports['tp_type_record_label'];
  _tp_best_battle_streak = Module['_tp_best_battle_streak'] = wasmExports['tp_best_battle_streak'];
  _tp_battle_title = Module['_tp_battle_title'] = wasmExports['tp_battle_title'];
  _tp_battle_record_line = Module['_tp_battle_record_line'] = wasmExports['tp_battle_record_line'];
  _tp_battle_streak_line = Module['_tp_battle_streak_line'] = wasmExports['tp_battle_streak_line'];
  _tp_battle_best_line = Module['_tp_battle_best_line'] = wasmExports['tp_battle_best_line'];
  _tp_wild_battle_text = Module['_tp_wild_battle_text'] = wasmExports['tp_wild_battle_text'];
  _tp_train_button_text = Module['_tp_train_button_text'] = wasmExports['tp_train_button_text'];
  _tp_atk_stat = Module['_tp_atk_stat'] = wasmExports['tp_atk_stat'];
  _tp_def_stat = Module['_tp_def_stat'] = wasmExports['tp_def_stat'];
  _tp_spe_stat = Module['_tp_spe_stat'] = wasmExports['tp_spe_stat'];
  _tp_weight = Module['_tp_weight'] = wasmExports['tp_weight'];
  _tp_stat_label = Module['_tp_stat_label'] = wasmExports['tp_stat_label'];
  _tp_strength_high = Module['_tp_strength_high'] = wasmExports['tp_strength_high'];
  _tp_medal_count = Module['_tp_medal_count'] = wasmExports['tp_medal_count'];
  _tp_has_medal = Module['_tp_has_medal'] = wasmExports['tp_has_medal'];
  _tp_medal_description = Module['_tp_medal_description'] = wasmExports['tp_medal_description'];
  _tp_medals_line = Module['_tp_medals_line'] = wasmExports['tp_medals_line'];
  _tp_progress_title = Module['_tp_progress_title'] = wasmExports['tp_progress_title'];
  _tp_level_line = Module['_tp_level_line'] = wasmExports['tp_level_line'];
  _tp_minutes_into_level = Module['_tp_minutes_into_level'] = wasmExports['tp_minutes_into_level'];
  _tp_minutes_per_level = Module['_tp_minutes_per_level'] = wasmExports['tp_minutes_per_level'];
  _tp_next_level_line = Module['_tp_next_level_line'] = wasmExports['tp_next_level_line'];
  _tp_evolution_label = Module['_tp_evolution_label'] = wasmExports['tp_evolution_label'];
  _tp_evolution_status = Module['_tp_evolution_status'] = wasmExports['tp_evolution_status'];
  _tp_evolution_status_kind = Module['_tp_evolution_status_kind'] = wasmExports['tp_evolution_status_kind'];
  _tp_can_evolve_now = Module['_tp_can_evolve_now'] = wasmExports['tp_can_evolve_now'];
  _tp_mistakes_line = Module['_tp_mistakes_line'] = wasmExports['tp_mistakes_line'];
  _tp_care_mistakes = Module['_tp_care_mistakes'] = wasmExports['tp_care_mistakes'];
  _tp_battle_wild_question_text = Module['_tp_battle_wild_question_text'] = wasmExports['tp_battle_wild_question_text'];
  _tp_battle_fight_text = Module['_tp_battle_fight_text'] = wasmExports['tp_battle_fight_text'];
  _tp_battle_later_text = Module['_tp_battle_later_text'] = wasmExports['tp_battle_later_text'];
  _tp_battle_title_text = Module['_tp_battle_title_text'] = wasmExports['tp_battle_title_text'];
  _tp_battle_run_text = Module['_tp_battle_run_text'] = wasmExports['tp_battle_run_text'];
  _tp_battle_attack_text = Module['_tp_battle_attack_text'] = wasmExports['tp_battle_attack_text'];
  _tp_battle_dodge_text = Module['_tp_battle_dodge_text'] = wasmExports['tp_battle_dodge_text'];
  _tp_battle_quick_attack_text = Module['_tp_battle_quick_attack_text'] = wasmExports['tp_battle_quick_attack_text'];
  _tp_battle_heavy_attack_text = Module['_tp_battle_heavy_attack_text'] = wasmExports['tp_battle_heavy_attack_text'];
  _tp_battle_catch_wild_text = Module['_tp_battle_catch_wild_text'] = wasmExports['tp_battle_catch_wild_text'];
  _tp_battle_leave_wild_text = Module['_tp_battle_leave_wild_text'] = wasmExports['tp_battle_leave_wild_text'];
  _tp_battle_ok_text = Module['_tp_battle_ok_text'] = wasmExports['tp_battle_ok_text'];
  _tp_battle_caught_ok_text = Module['_tp_battle_caught_ok_text'] = wasmExports['tp_battle_caught_ok_text'];
  _tp_battle_escaped_text = Module['_tp_battle_escaped_text'] = wasmExports['tp_battle_escaped_text'];
  _tp_battle_check_wild = Module['_tp_battle_check_wild'] = wasmExports['tp_battle_check_wild'];
  _tp_wild_prompt_active = Module['_tp_wild_prompt_active'] = wasmExports['tp_wild_prompt_active'];
  _tp_wild_prompt_dex = Module['_tp_wild_prompt_dex'] = wasmExports['tp_wild_prompt_dex'];
  _tp_wild_prompt_level = Module['_tp_wild_prompt_level'] = wasmExports['tp_wild_prompt_level'];
  _tp_wild_dismiss = Module['_tp_wild_dismiss'] = wasmExports['tp_wild_dismiss'];
  _tp_wild_accept = Module['_tp_wild_accept'] = wasmExports['tp_wild_accept'];
  _tp_battle_can_start = Module['_tp_battle_can_start'] = wasmExports['tp_battle_can_start'];
  _tp_battle_start = Module['_tp_battle_start'] = wasmExports['tp_battle_start'];
  _tp_battle_close = Module['_tp_battle_close'] = wasmExports['tp_battle_close'];
  _tp_battle_is_open = Module['_tp_battle_is_open'] = wasmExports['tp_battle_is_open'];
  _tp_battle_resolved = Module['_tp_battle_resolved'] = wasmExports['tp_battle_resolved'];
  _tp_battle_wild_dex = Module['_tp_battle_wild_dex'] = wasmExports['tp_battle_wild_dex'];
  _tp_battle_wild_level = Module['_tp_battle_wild_level'] = wasmExports['tp_battle_wild_level'];
  _tp_battle_wild_already_caught = Module['_tp_battle_wild_already_caught'] = wasmExports['tp_battle_wild_already_caught'];
  _tp_battle_player_hp = Module['_tp_battle_player_hp'] = wasmExports['tp_battle_player_hp'];
  _tp_battle_player_max_hp = Module['_tp_battle_player_max_hp'] = wasmExports['tp_battle_player_max_hp'];
  _tp_battle_enemy_hp = Module['_tp_battle_enemy_hp'] = wasmExports['tp_battle_enemy_hp'];
  _tp_battle_enemy_max_hp = Module['_tp_battle_enemy_max_hp'] = wasmExports['tp_battle_enemy_max_hp'];
  _tp_battle_rest_uses_left = Module['_tp_battle_rest_uses_left'] = wasmExports['tp_battle_rest_uses_left'];
  _tp_battle_attack_menu_open = Module['_tp_battle_attack_menu_open'] = wasmExports['tp_battle_attack_menu_open'];
  _tp_battle_last_enemy_damage = Module['_tp_battle_last_enemy_damage'] = wasmExports['tp_battle_last_enemy_damage'];
  _tp_battle_player_won = Module['_tp_battle_player_won'] = wasmExports['tp_battle_player_won'];
  _tp_battle_round = Module['_tp_battle_round'] = wasmExports['tp_battle_round'];
  _tp_battle_message = Module['_tp_battle_message'] = wasmExports['tp_battle_message'];
  _tp_battle_round_label = Module['_tp_battle_round_label'] = wasmExports['tp_battle_round_label'];
  _tp_battle_player_label = Module['_tp_battle_player_label'] = wasmExports['tp_battle_player_label'];
  _tp_battle_enemy_label = Module['_tp_battle_enemy_label'] = wasmExports['tp_battle_enemy_label'];
  _tp_battle_rest_text = Module['_tp_battle_rest_text'] = wasmExports['tp_battle_rest_text'];
  _tp_battle_open_attack_menu = Module['_tp_battle_open_attack_menu'] = wasmExports['tp_battle_open_attack_menu'];
  _tp_battle_close_attack_menu = Module['_tp_battle_close_attack_menu'] = wasmExports['tp_battle_close_attack_menu'];
  _tp_battle_quick_attack = Module['_tp_battle_quick_attack'] = wasmExports['tp_battle_quick_attack'];
  _tp_battle_heavy_attack = Module['_tp_battle_heavy_attack'] = wasmExports['tp_battle_heavy_attack'];
  _tp_battle_dodge = Module['_tp_battle_dodge'] = wasmExports['tp_battle_dodge'];
  _tp_battle_rest = Module['_tp_battle_rest'] = wasmExports['tp_battle_rest'];
  _tp_battle_result_text = Module['_tp_battle_result_text'] = wasmExports['tp_battle_result_text'];
  _tp_battle_rounds_line = Module['_tp_battle_rounds_line'] = wasmExports['tp_battle_rounds_line'];
  _tp_battle_damage_line = Module['_tp_battle_damage_line'] = wasmExports['tp_battle_damage_line'];
  _tp_battle_reward_line = Module['_tp_battle_reward_line'] = wasmExports['tp_battle_reward_line'];
  _tp_battle_catch_offered = Module['_tp_battle_catch_offered'] = wasmExports['tp_battle_catch_offered'];
  _tp_battle_catch_done = Module['_tp_battle_catch_done'] = wasmExports['tp_battle_catch_done'];
  _tp_battle_catch_tried = Module['_tp_battle_catch_tried'] = wasmExports['tp_battle_catch_tried'];
  _tp_battle_catch_success = Module['_tp_battle_catch_success'] = wasmExports['tp_battle_catch_success'];
  _tp_battle_respect_catch = Module['_tp_battle_respect_catch'] = wasmExports['tp_battle_respect_catch'];
  _tp_battle_close_chance_text = Module['_tp_battle_close_chance_text'] = wasmExports['tp_battle_close_chance_text'];
  _tp_battle_try_catch = Module['_tp_battle_try_catch'] = wasmExports['tp_battle_try_catch'];
  _tp_battle_leave_wild = Module['_tp_battle_leave_wild'] = wasmExports['tp_battle_leave_wild'];
  _tp_daily_title = Module['_tp_daily_title'] = wasmExports['tp_daily_title'];
  _tp_day_phase_label = Module['_tp_day_phase_label'] = wasmExports['tp_day_phase_label'];
  _tp_daily_goal_count = Module['_tp_daily_goal_count'] = wasmExports['tp_daily_goal_count'];
  _tp_done_text = Module['_tp_done_text'] = wasmExports['tp_done_text'];
  _tp_ensure_daily_goals = Module['_tp_ensure_daily_goals'] = wasmExports['tp_ensure_daily_goals'];
  _tp_daily_goal_complete = Module['_tp_daily_goal_complete'] = wasmExports['tp_daily_goal_complete'];
  _tp_daily_goal_label = Module['_tp_daily_goal_label'] = wasmExports['tp_daily_goal_label'];
  _tp_daily_goal_kind = Module['_tp_daily_goal_kind'] = wasmExports['tp_daily_goal_kind'];
  _tp_daily_goal_progress = Module['_tp_daily_goal_progress'] = wasmExports['tp_daily_goal_progress'];
  _tp_daily_goal_target = Module['_tp_daily_goal_target'] = wasmExports['tp_daily_goal_target'];
  _tp_daily_reward_line = Module['_tp_daily_reward_line'] = wasmExports['tp_daily_reward_line'];
  _tp_box_title = Module['_tp_box_title'] = wasmExports['tp_box_title'];
  _tp_caught_count_line = Module['_tp_caught_count_line'] = wasmExports['tp_caught_count_line'];
  _tp_known_count_line = Module['_tp_known_count_line'] = wasmExports['tp_known_count_line'];
  _tp_dex_goal_line = Module['_tp_dex_goal_line'] = wasmExports['tp_dex_goal_line'];
  _tp_no_catches_text = Module['_tp_no_catches_text'] = wasmExports['tp_no_catches_text'];
  _tp_raised_mark_text = Module['_tp_raised_mark_text'] = wasmExports['tp_raised_mark_text'];
  _tp_box_sort_label = Module['_tp_box_sort_label'] = wasmExports['tp_box_sort_label'];
  _tp_cycle_box_sort = Module['_tp_cycle_box_sort'] = wasmExports['tp_cycle_box_sort'];
  _tp_box_invalidate = Module['_tp_box_invalidate'] = wasmExports['tp_box_invalidate'];
  _tp_page_line = Module['_tp_page_line'] = wasmExports['tp_page_line'];
  _tp_box_page_count = Module['_tp_box_page_count'] = wasmExports['tp_box_page_count'];
  _tp_box_dex_at = Module['_tp_box_dex_at'] = wasmExports['tp_box_dex_at'];
  _tp_expedition_title = Module['_tp_expedition_title'] = wasmExports['tp_expedition_title'];
  _tp_expedition_ready = Module['_tp_expedition_ready'] = wasmExports['tp_expedition_ready'];
  _tp_expedition_active = Module['_tp_expedition_active'] = wasmExports['tp_expedition_active'];
  _tp_expedition_found_line = Module['_tp_expedition_found_line'] = wasmExports['tp_expedition_found_line'];
  _tp_expedition_claim_text = Module['_tp_expedition_claim_text'] = wasmExports['tp_expedition_claim_text'];
  _tp_expedition_back_in_line = Module['_tp_expedition_back_in_line'] = wasmExports['tp_expedition_back_in_line'];
  _tp_expedition_wait_text = Module['_tp_expedition_wait_text'] = wasmExports['tp_expedition_wait_text'];
  _tp_expedition_inventory_full_text = Module['_tp_expedition_inventory_full_text'] = wasmExports['tp_expedition_inventory_full_text'];
  _tp_expedition_need_energy_text = Module['_tp_expedition_need_energy_text'] = wasmExports['tp_expedition_need_energy_text'];
  _tp_expedition_inventory_full = Module['_tp_expedition_inventory_full'] = wasmExports['tp_expedition_inventory_full'];
  _tp_expedition_duration_label = Module['_tp_expedition_duration_label'] = wasmExports['tp_expedition_duration_label'];
  _tp_expedition_cost_label = Module['_tp_expedition_cost_label'] = wasmExports['tp_expedition_cost_label'];
  _tp_expedition_can_start = Module['_tp_expedition_can_start'] = wasmExports['tp_expedition_can_start'];
  _tp_claim_expedition = Module['_tp_claim_expedition'] = wasmExports['tp_claim_expedition'];
  _tp_start_expedition = Module['_tp_start_expedition'] = wasmExports['tp_start_expedition'];
  _tp_inventory_title = Module['_tp_inventory_title'] = wasmExports['tp_inventory_title'];
  _tp_expedition_item_label = Module['_tp_expedition_item_label'] = wasmExports['tp_expedition_item_label'];
  _tp_expedition_item_count = Module['_tp_expedition_item_count'] = wasmExports['tp_expedition_item_count'];
  _tp_expedition_item_color = Module['_tp_expedition_item_color'] = wasmExports['tp_expedition_item_color'];
  _tp_use_expedition_item = Module['_tp_use_expedition_item'] = wasmExports['tp_use_expedition_item'];
  _tp_train_choice_title = Module['_tp_train_choice_title'] = wasmExports['tp_train_choice_title'];
  _tp_train_stat_label = Module['_tp_train_stat_label'] = wasmExports['tp_train_stat_label'];
  _tp_train_stat_usable = Module['_tp_train_stat_usable'] = wasmExports['tp_train_stat_usable'];
  _tp_train_maxed_text = Module['_tp_train_maxed_text'] = wasmExports['tp_train_maxed_text'];
  _tp_use_train_item = Module['_tp_use_train_item'] = wasmExports['tp_use_train_item'];
  _tp_expedition_hud_state = Module['_tp_expedition_hud_state'] = wasmExports['tp_expedition_hud_state'];
  _tp_expedition_hud_label = Module['_tp_expedition_hud_label'] = wasmExports['tp_expedition_hud_label'];
  _tp_sack_start = Module['_tp_sack_start'] = wasmExports['tp_sack_start'];
  _tp_sack_hits = Module['_tp_sack_hits'] = wasmExports['tp_sack_hits'];
  _tp_sack_over_until_reached = Module['_tp_sack_over_until_reached'] = wasmExports['tp_sack_over_until_reached'];
  _tp_sack_is_over = Module['_tp_sack_is_over'] = wasmExports['tp_sack_is_over'];
  _tp_sack_gain = Module['_tp_sack_gain'] = wasmExports['tp_sack_gain'];
  _tp_sack_ms_left = Module['_tp_sack_ms_left'] = wasmExports['tp_sack_ms_left'];
  _tp_sack_new_high = Module['_tp_sack_new_high'] = wasmExports['tp_sack_new_high'];
  _tp_strength_high2 = Module['_tp_strength_high2'] = wasmExports['tp_strength_high2'];
  _tp_sack_step = Module['_tp_sack_step'] = wasmExports['tp_sack_step'];
  _tp_sack_tap = Module['_tp_sack_tap'] = wasmExports['tp_sack_tap'];
  _tp_hits_line = Module['_tp_hits_line'] = wasmExports['tp_hits_line'];
  _tp_strength_gain_line = Module['_tp_strength_gain_line'] = wasmExports['tp_strength_gain_line'];
  _tp_new_record_text = Module['_tp_new_record_text'] = wasmExports['tp_new_record_text'];
  _tp_record_line = Module['_tp_record_line'] = wasmExports['tp_record_line'];
  _malloc = Module['_malloc'] = wasmExports['malloc'];
  _free = Module['_free'] = wasmExports['free'];
  _setThrew = wasmExports['setThrew'];
  __emscripten_stack_restore = wasmExports['_emscripten_stack_restore'];
  __emscripten_stack_alloc = wasmExports['_emscripten_stack_alloc'];
  _emscripten_stack_get_current = wasmExports['emscripten_stack_get_current'];
  memory = wasmMemory = wasmExports['memory'];
  __indirect_function_table = wasmExports['__indirect_function_table'];
}

var wasmImports = {
  /** @export */
  __cxa_throw: ___cxa_throw,
  /** @export */
  _abort_js: __abort_js,
  /** @export */
  emscripten_date_now: _emscripten_date_now,
  /** @export */
  emscripten_resize_heap: _emscripten_resize_heap,
  /** @export */
  fd_write: _fd_write,
  /** @export */
  tp_js_on_sfx
};


// include: postamble.js
// === Auto-generated postamble setup entry stuff ===

async function run() {

  preRun();

  var setStatus = Module['setStatus'];
  if (setStatus) {
    setStatus('Running...');
    // Yield to the event loop to allow the browser to paint "Running..."
    await new Promise((resolve) => setTimeout(resolve, 1));
    // Then we want to clear the status text, but only after the rest of this function runs.
    setTimeout(setStatus, 1, '');
  }

  if (ABORT) return;

  initRuntime();

  Module['onRuntimeInitialized']?.();

  postRun();
}

var wasmExports;

// In modularize mode the generated code is within a factory function so we
// can use await here (since it's not top-level-await).
wasmExports = await createWasm();
await run();

// end include: postamble.js

// include: postamble_modularize.js
// In MODULARIZE mode we wrap the generated code in a factory function
// and return either the Module itself, or a promise of the module.

// end include: postamble_modularize.js



    return Module;
  };
})();

// Export using a UMD style export, or ES6 exports if selected
if (typeof exports === 'object' && typeof module === 'object') {
  module.exports = createTPCore;
  // This default export looks redundant, but it allows TS to import this
  // commonjs style module.
  module.exports.default = createTPCore;
} else if (typeof define === 'function' && define['amd'])
  define([], () => createTPCore);

