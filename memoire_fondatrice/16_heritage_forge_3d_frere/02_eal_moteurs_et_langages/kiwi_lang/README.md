# KIWI — General-Purpose Programming Language & Toolchain

Kiwi is a modern general-purpose programming language and Rust-based toolchain. It combines expressive, pragmatic syntax (drawing ergonomics from Luau, Rust, and Swift) with interpreted execution, self-contained executable and shared library packaging, a broad standard library, and a built-in code obfuscation engine.

---

## Table of Contents

- [Quick Start](#quick-start)
- [Toolchain CLI Commands](#toolchain-cli-commands)
- [Language Syntax Guide](#language-syntax-guide)
  - [Variables and Immutability](#variables-and-immutability)
  - [Primitive Types](#primitive-types)
  - [Functions and Inline Syntax](#functions-and-inline-syntax)
  - [Deferred Cleanup](#deferred-cleanup)
  - [Assertions](#assertions)
  - [Optional Member Access](#optional-member-access)
  - [String Interpolation](#string-interpolation)
  - [Pipeline Operator](#pipeline-operator)
  - [Loops and Flow Control](#loops-and-flow-control)
  - [Structs](#structs)
  - [Enums and Pattern Matching](#enums-and-pattern-matching)
- [Systems Programming and Native Interop](#systems-programming-and-native-interop)
  - [C FFI (Foreign Function Interface)](#c-ffi-foreign-function-interface)
  - [Exporting Shared Libraries](#exporting-shared-libraries)
  - [Handle-Based Object Store](#handle-based-object-store)
  - [Binary Buffers and Bitwise Operations](#binary-buffers-and-bitwise-operations)
- [Standard Library Reference](#standard-library-reference)
  - [Configuration Parsers (TOML, INI, KV, JSON)](#configuration-parsers-toml-ini-kv-json)
  - [Regular Expressions](#regular-expressions)
  - [Filesystem and Rootfs Primitives](#filesystem-and-rootfs-primitives)
  - [Process and Pipeline Execution](#process-and-pipeline-execution)
  - [Networking and HTTP](#networking-and-http)
  - [System and Diagnostics](#system-and-diagnostics)
  - [Time and Throttling](#time-and-throttling)
  - [Encoding and Cryptography](#encoding-and-cryptography)
  - [Collections and Math](#collections-and-math)
  - [Game Development](#game-development)
- [Lua and Luau Obfuscation](#lua-and-luau-obfuscation)
- [Project Architecture](#project-architecture)

---

## Quick Start

### 1. Requirements
* Rust & Cargo (>= 1.75)
* Windows, Linux, or macOS

### 2. Build and Install
Clone the repository and run the automated installer:
```bash
git clone https://github.com/kiwi-lang/kiwi.git
cd kiwi

# On Windows (PowerShell):
pwsh -File install.ps1

# On Linux / macOS:
cargo build --release
cp target/release/kiwi ~/.local/bin/
```

Verify your installation:
```bash
kiwi version
```

---

## Toolchain CLI Commands

The unified `kiwi` CLI manages your entire lifecycle:

```bash
# Execute a Kiwi script directly
kiwi run src/main.kiwi

# Package as a self-contained executable (.exe on Windows)
kiwi build src/main.kiwi -o app.exe

# Package as a runtime-backed C-ABI shared library (.dll / .so)
kiwi build src/lib.kiwi --cdylib -o engine.dll

# Fast syntax and static type verification
kiwi check src/main.kiwi

# Initialize a new project with kiwi.toml and source tree
kiwi init my_project
# or: kiwi new my_project

# Run all .kiwi files recursively under tests
kiwi test tests

# Obfuscate Luau scripts
kiwi obf input.luau --preset balanced -o output.luau
```

---

## Language Syntax Guide

### Variables and Immutability
Kiwi uses walrus `:=` for quick inferred immutable variables, `let` for explicit declarations, and `var` for mutable bindings:

```kiwi
// Immutable with type inference
name := "KiwiOS"
version := 2026

// Explicit typing
let port: i32 = 8080

// Mutable variable
var counter = 0
counter = counter + 1
```

### Primitive Types
* Integers: `i32`, `i64`, `u8`, `u64`
* Floats: `f64`
* Booleans: `bool` (`true`, `false`)
* Strings: `str`
* Binary Buffer: `bytes`
* Collections: `[T]` (arrays), `Map<K, V>` (hash tables)
* Error results: `Result<T, E>`

Kiwi checks function argument counts and types, numeric and logical operators, collection types, indexes, loop iterables, and every field in a struct initializer. Logical `&&` and `||` short-circuit. In a function returning `Result<T, E>`, `result?` returns the inner value on success or propagates a compatible `Err` as the function result. Integer literals use `i32` when their non-negative value fits and `i64` otherwise (up to `i64::MAX`); safe widening such as `i32` to `i64` is allowed, and mixed `i32`/`f64` arithmetic promotes to `f64`. Mixed-value arrays and maps infer `any` for the varying element type, which supports dynamic payloads such as JSON and FFI argument lists. Parameters typed `any` opt into dynamic values.

### Functions and Inline Syntax
Full function blocks use `fn`, while single-expression functions can use the concise `=>` arrow syntax:

```kiwi
fn add(a: i32, b: i32) -> i32 {
    return a + b
}

// Inline short syntax
fn square(x: i32) => x * x
```

The return type of an expression-bodied function is inferred from its expression. Add `-> Type` when the expression does not provide enough information or when you want the API contract to be explicit.
Names already used by built-in functions are reserved for the runtime.

### Deferred Cleanup

Use `defer` inside a function to schedule a statement for the end of its current scope. Deferred statements run in reverse order when the scope exits, including when a function returns or an error propagates:

```kiwi
fn work() {
    defer print("cleanup")
    print("work")
}
```

This prints `work` first and `cleanup` when `work` leaves its function scope. A `defer` declared inside a branch or loop runs when that branch or loop iteration ends. Top-level and nested `defer` statements are rejected; a deferred statement cannot return from its enclosing function.

### Assertions

Use the built-in assertions to make executable test files fail with a useful runtime error:

```kiwi
assert(2 + 2 == 4)
assert_eq("kiwi", "kiwi")
assert_ne(3, 5)
```

### Optional Member Access

Use `?.` to return `null` when the object is null, then `??` to provide a fallback:

```kiwi
display_name := user?.name ?? "Anonymous"
```

### Result Propagation

Use `?` inside a function that returns `Result<T, E>` to return an error immediately while continuing with the success value:

```kiwi
fn load_text(path: str) -> Result<str, Error> {
    contents := read(path)?
    return Ok(contents)
}
```

### String Interpolation
Embed variables and expressions directly inside strings with `{}`:

```kiwi
let user = "Dev"
let score = 95
print("User {user} achieved a score of {score}!")
```

### Pipeline Operator
Chain data transformations cleanly using `|>`:

```kiwi
fn double(x: i32) => x * 2
fn increment(x: i32) => x + 1

let res = 5 |> double() |> increment()
// res equals 11
```

### Loops and Flow Control
```kiwi
// Standard conditionals
if status == "ready" {
    print("System active")
} else {
    print("Pending")
}

// Range loops (exclusive 0..5 or inclusive 0..=5)
for i in 0..5 {
    print("Index: {i}")
}

// Fixed repetition loop
repeat 3 {
    print("Heartbeat ping")
}

// While loop
var n = 10
while n > 0 {
    n = n - 1
}
```
`for` walks a range without first building an array. A range used as an array expression is materialized and limited to 1,000,000 items.

### Structs
```kiwi
struct Service {
    name: str,
    port: i32,
    active: bool
}

let web = Service {
    name: "http_server",
    port: 80,
    active: true
}
print("Service: {web.name} on port {web.port}")
```

### Enums and Pattern Matching
Kiwi features first-class Algebraic Data Types (Enums with associated payload data) and pattern matching with guard clauses:

```kiwi
enum IrOp {
    LoadConst(str, i32),
    Add(str, str, str),
    Branch(str),
    Halt
}

fn execute(op: IrOp) {
    match op {
        IrOp::LoadConst(reg, val) if val > 0 => {
            print("Loading positive {val} into {reg}")
        }
        IrOp::LoadConst(reg, val) => {
            print("Loading {val} into {reg}")
        }
        IrOp::Add(dst, s1, s2) => {
            print("Computing {dst} = {s1} + {s2}")
        }
        IrOp::Halt => {
            print("Halting machine")
        }
        _ => {
            print("Unhandled instruction")
        }
    }
}
```

---

## Systems Programming and Native Interop

### C FFI (Foreign Function Interface)
Kiwi can load external dynamic libraries (`.dll`, `.so`, `.dylib`) and invoke C-ABI exports without writing Rust glue code:

```kiwi
// Windows example; use a .so or .dylib on Unix-like systems.
let kernel = ffi_load("kernel32.dll")

// Call GetCurrentProcessId with zero arguments and i32 return type
let pid = ffi_call(kernel, "GetCurrentProcessId", [], "i32")
print("Process ID: {pid}")
ffi_unload(kernel)
```

`ffi_call` supports up to six integer or boolean arguments, plus strings and byte buffers passed as pointers valid for the duration of the call. Its return type can be `void`, `bool`, `i32`, `u8`, `u32`, `i64`, `u64`, or `f64`; a `u64` result must fit Kiwi's signed integer range. Floating-point parameters and pointer return values need a typed wrapper. `ffi_unload` releases the library handle when the program is done with it.

### Exporting Shared Libraries
Kiwi packages a runtime-backed shared library for the current target (`.dll` on Windows, `.so` on Linux, and `.dylib` on macOS). `export fn` makes a Kiwi function available by name through the library's generic C ABI dispatcher:

```kiwi
// src/lib.kiwi
export fn kiwi_add(a: i64, b: i64) -> i64 {
    return a + b
}
```

Compile with `--cdylib`:
```bash
kiwi build src/lib.kiwi --cdylib
```
Include [`include/kiwi_abi.h`](include/kiwi_abi.h) in C or C++ callers. The actual native symbols are the stable `kiwi_*` API; `export fn` names are resolved through `kiwi_call`, rather than emitted as one machine-code symbol per function.

```c
#include "kiwi_abi.h"

KiwiValue arguments[] = {
    { .tag = KIWI_VALUE_I64, .payload = { .i64_value = 40 } },
    { .tag = KIWI_VALUE_I64, .payload = { .i64_value = 2 } },
};
KiwiValue result = {0};

if (kiwi_call("kiwi_add", arguments, 2, &result) != 0) {
    /* kiwi_get_last_error() explains the failure. */
}
/* result.tag is KIWI_VALUE_I64 and result.payload.i64_value is 42. */
```

The dispatcher supports up to 64 scalar or byte-buffer arguments: `bool`, integer types, `f64`, UTF-8 strings, `bytes`, `null`, and `any` values of those kinds. Byte buffers are limited to 256 MiB per value. Returned strings and bytes are owned by the caller and must be released with `kiwi_free_string` or `kiwi_free_bytes`. `Result::Ok(value)` returns the inner value; `Result::Err(error)` becomes a failed call and is available through `kiwi_get_last_error`. Failed calls initialize `out_result` to `KIWI_VALUE_VOID`. Arrays, maps, structs, enums, and pointer values are not part of this C ABI yet.

### Handle-Based Object Store
Kiwi provides a simple object store backed by an array. `arena_alloc` returns an integer index that stays valid until `arena_clear`; this API manages Kiwi values and is not a raw-memory allocator:

```kiwi
let arena = arena_new()

// Sequential allocation returns integer handles
let id1 = arena_alloc(arena, "NodeA")
let id2 = arena_alloc(arena, "NodeB")

let item = arena_get(arena, id1)
arena_clear(arena)
```

### Binary Buffers and Bitwise Operations
Manipulate raw memory bytes, pack varints, and apply bit operations:

```kiwi
let buf = bytes_new()
bytes_write_u32_le(buf, 0x12345678)
bytes_write_varint(buf, 624485)
bytes_write_string(buf, "KIWI_FORMAT")

let read_val = bytes_read_u32_le(buf, 0)
let rot = rotl(1, 4) // Bitwise rotation: 16
```

Byte buffers built by the standard library are limited to 16 MiB; `bytes_to_array` also limits materialized arrays to one million values. Invalid hexadecimal input and malformed varints (including truncated, non-canonical, or overlong values) produce runtime errors.
The handle-based object store and bitsets cap their indexed storage at one million items/bits.

---

## Standard Library Reference

### Configuration Parsers (TOML, INI, KV, JSON)
Parse and generate configuration files for servers, Linux Systemd units, and build recipes:

```kiwi
// TOML
let toml_data = toml_parse("[distro]\nname = \"KiwiOS\"\njobs = 8")
let toml_str = toml_stringify(toml_data)

// INI (Systemd service units)
let unit = ini_parse("[Unit]\nDescription=Init\n[Service]\nExec=/bin/app")
let service_exec = unit["Service"]["Exec"]

// Key-Value (/etc/os-release)
let os_meta = kv_parse("NAME=KiwiLinux\nVERSION=2026.1", "=")
print("Distro: " + os_meta["NAME"])

// JSON
let json_obj = json_parse("{\"port\": 8080, \"debug\": true}")
let json_str = json_stringify(json_obj)
```

### Regular Expressions
```kiwi
let is_match = regex_match("^v[0-9]+\\.[0-9]+$", "v2.14")
let captures = regex_captures("([a-z]+)-([0-9]+)", "kiwi-42")
print("Name: {captures[0]}, Number: {captures[1]}")

let replaced = regex_replace("[0-9]+", "99", "item-10")
```

### Filesystem and Rootfs Primitives
Manipulate filesystem trees, manage Unix symlinks, and set access permissions:

```kiwi
// Standard I/O
fs_write("config.txt", "port = 8080")
let content = fs_read("config.txt")
fs_append("config.txt", "\ndebug = true")

// Binary I/O
fs_write_bytes("payload.bin", raw_buffer)
let loaded_buf = fs_read_bytes("payload.bin")

// Directory hierarchy and permissions
fs_create_dir("rootfs/bin")
fs_symlink("usr/bin", "rootfs/bin")
let link_target = fs_read_link("rootfs/bin")
fs_chmod("rootfs/bin/init", 755)

// Recursive crawl
let all_files = fs_walk_dir("rootfs")
```

### Process and Pipeline Execution
```kiwi
// Standard command execution
let res = process_exec("git", ["status", "--short"])
print("Exit: {res[\"code\"]}, Output: {res[\"stdout\"]}")

// Piped stdin execution
let piped = process_exec_piped("openssl", ["dgst", "-sha256"], "input text")
```

### Networking and HTTP
```kiwi
// HTTP Client
let resp = http_get("https://api.github.com")
print("Status: {resp[\"status\"]}, Body: {resp[\"body\"]}")

// TCP Server
let listener = tcp_listen("127.0.0.1:9000")
let client = tcp_accept_string(listener)
print("Received: " + client["data"])
tcp_respond(client["stream_id"], "HTTP/1.1 200 OK\r\n\r\nHello")

// TCP Client
let sock = tcp_connect("127.0.0.1:9000")
tcp_send(sock, "PING")
let reply = tcp_recv(sock, 1024)
tcp_close(sock)
```

`tcp_listen` and `tcp_connect` return `-1` if setup fails. `tcp_accept_string` returns `null` for an unknown listener, and `tcp_send` reports success with a boolean. Read failures in `tcp_accept_string` or `tcp_recv`, and write failures in `tcp_respond`, produce runtime errors.

### System and Diagnostics
```kiwi
let os = sys_os()          // "windows", "linux", "macos"
let arch = sys_arch()      // "x86_64", "aarch64"
let cpus = sys_cpu_count() // Available CPU cores

let all_env = env_all()    // Map of all environment variables
let user = env_get("USER")
```

### Time and Throttling
```kiwi
let start_ms = time_now_ms()
time_sleep(50) // Pause for 50 milliseconds
let elapsed = time_now_ms() - start_ms
```

### Encoding and Cryptography
```kiwi
// Base64
let b64 = base64_encode("Sensitive Data")
let raw = base64_decode(b64)
payload := bytes_from_array([0, 1, 2, 255])
let encoded_bytes = base64_encode_bytes(payload)
let decoded_bytes = base64_decode_bytes(encoded_bytes)

// SHA-256 Checksums
let hash = hash_sha256("tarball payload")
let file_hash = hash_sha256_file("archive.tar.gz")

// Random primitives
let r_int = rand(1, 100)         // secure random integer in [1, 100)
let r_float = rand_float()       // secure random float in [0.0, 1.0)
let r_bytes = rand_bytes(32)     // secure random bytes, up to 16 MiB per call
```
`rand(min, max)` uses the half-open interval `[min, max)` and reports an error if `max <= min`. Randomness comes from the operating system's secure random source. String padding and repetition also cap generated output at 16 MiB per call.
Base64 decoding rejects malformed input and text decoding rejects non-UTF-8 output; use `base64_decode_bytes` and `base64_encode_bytes` for binary data. Encoded and decoded values are capped at 16 MiB.

### Collections and Math
```kiwi
// Maps
let m = { "a": 1, "b": 2 }
let k_list = map_keys(m)
map_remove(m, "a")

// Arrays
let arr = [10, 20, 30]
array_insert(arr, 1, 15)  // [10, 15, 20, 30]
let popped = array_pop(arr)
let is_present = array_contains(arr, 15)
let rev = array_reverse(arr)

// Math
let small = math_min(10, 3)
let big = math_max(10, 3)
let clamped = math_clamp(150, 0, 100)
let rounded = math_round(4.8)
```

### Python Interop & UnityPy Tools (`std/python`)
Execute Python code, evaluate expressions, invoke modules, and leverage powerful Python game tooling like **UnityPy** directly inside Kiwi:

```kiwi
// Evaluate Python expressions directly into native Kiwi types
let py_list = py_eval("[x * 2 for x in range(5)]") // [0, 2, 4, 6, 8]

// Invoke Python module functions
let pow_res = py_call("math", "pow", [2, 10]) // 1024.0

// Execute multi-line Python scripts and retrieve output
let py_script = "
import math
print('Area:', math.pi * 5 * 5)
"
let exec_res = py_exec(py_script)
print("Stdout: " + exec_res["stdout"])

// Install Python packages dynamically on-the-fly
py_install("UnityPy")

// Load and inspect Unity AssetBundles using UnityPy
let bundle_info = unity_load_bundle("characters.bundle")
print("Total objects: {bundle_info[\"total_objects\"]}")

// Extract Unity assets (Textures to PNG, TextAssets to TXT, Meshes to BIN)
let extracted_files = unity_extract_assets("characters.bundle", "assets/unpacked")
```

### Game Development

Kiwi includes a small cross-platform 2D game backend, keyboard and mouse input, a frame-timed loop, primitive drawing, and the vector/collision helpers below. Window and texture handles are integers. Colors use `0xRRGGBB`; coordinates are pixels from the top-left corner. `game_present` draws the frame, polls window input, applies the frame-rate target, and returns a delta in seconds capped at 0.25 to prevent large simulation jumps. The default target is 60 FPS and `game_set_target_fps` accepts 1–240 FPS.

```kiwi
let window = game_window("Kiwi", 640, 360)
game_set_target_fps(window, 120)
let width = game_window_width(window)
let height = game_window_height(window)
var x = 300.0
var y = 160.0
var dt = 1.0 / 60.0

while game_is_open(window) && !game_key_down(window, "escape") {
    if game_key_down(window, "left") || game_key_down(window, "a") { x = x - 220.0 * dt }
    if game_key_down(window, "right") || game_key_down(window, "d") { x = x + 220.0 * dt }
    if game_mouse_down(window, "left") && game_mouse_x(window) >= 0.0 {
        x = game_mouse_x(window) - 12.0
        y = game_mouse_y(window) - 12.0
    }

    game_clear(window, 0x101827)
    game_draw_line(window, 0.0, 0.0, width, height, 0x26364F)
    game_draw_rect(window, x, y, 24.0, 24.0, 0x45E6B0)
    game_draw_circle(window, 500.0, 180.0, 32.0, 0xFF5C7A)
    game_draw_text(window, "KIWI GAME", 20, 20, 0xFFFFFF, 2)
    dt = game_present(window)
}
game_close(window)
```

`game_key_down` accepts letters, digits, arrows, `space`, `enter`, `escape`, `tab`, `shift`, and `ctrl`; `game_key_pressed` detects a fresh press. Mouse buttons are `left`, `right`, and `middle`; `game_mouse_pressed` detects a fresh press in the last presented frame. `game_mouse_x/y` return `-1` when the pointer is outside the window. `game_window_width/height` report the framebuffer size, `game_set_title` updates the title, and `game_fps` reads the current frame rate. Rectangles, clipped lines, and circles are available as drawing primitives. `game_draw_text` uses a built-in 5×7 bitmap font for ASCII game HUDs. The framebuffer is capped at 8,294,400 pixels and at four simultaneous windows.

PNG and JPEG sprites load into reusable texture handles. Drawing supports native size or nearest-neighbor scaling, clips off-screen pixels, and blends PNG transparency:

```kiwi
let hero = game_load_texture("assets/hero.png")
let hero_width = game_texture_width(hero)
let hero_height = game_texture_height(hero)
game_draw_texture_scaled(window, hero, 100.0, 100.0, hero_width * 2.0, hero_height * 2.0)
game_draw_texture_region(window, hero, 32, 0, 32, 32, 200.0, 100.0, 64.0, 64.0)
game_texture_free(hero)
```

`game_draw_texture_region` selects a checked source rectangle, so animated characters can use frames from a sprite sheet without loading separate files.

See [examples/game_dodge.kiwi](examples/game_dodge.kiwi) for a playable keyboard-and-mouse dodge game (`kiwi run examples/game_dodge.kiwi`).

2D collision helpers include `circle_intersect(x1, y1, radius1, x2, y2, radius2)`, `rect_intersect(x1, y1, width1, height1, x2, y2, width2, height2)`, and `point_in_rect(point_x, point_y, x, y, width, height)`. Rectangle sizes and circle radii must be non-negative; touching edges count as an intersection.

The same module provides 2D, 3D, and 4D vectors, bounding-box queries, and distance tests:

```kiwi
// 2D, 3D and 4D Vectors
let p1 = vec3(1.0, 5.0, 10.0)
let p2 = vec3(4.0, 2.0, 8.0)

// Vector arithmetic & Linear Algebra
let v_sum = vec_add(p1, p2)
let v_dir = vec_sub(p2, p1)
let v_unit = vec_normalize(v_dir)
let dot_prod = vec_dot(p1, p2)
let cross_prod = vec_cross(p1, p2)
let distance = vec_dist(p1, p2)
let midpoint = vec_lerp(p1, p2, 0.5)

// Collision detection
let aabb_hit = aabb_intersect(
    vec3(0.0, 0.0, 0.0), vec3(2.0, 2.0, 2.0),
    vec3(1.0, 1.0, 1.0), vec3(3.0, 3.0, 3.0)
) // true

let sphere_hit = sphere_intersect(
    vec3(0.0, 0.0, 0.0), 2.0, // center + radius A
    vec3(3.0, 0.0, 0.0), 1.5  // center + radius B
) // true
```

---

## Lua and Luau Obfuscation

The CLI includes a source transformer for Lua and Luau files:

```bash
kiwi obf game_logic.luau --preset advanced -o protected.luau
```

The current transformer renames top-level `local` bindings, encodes supported quoted and long-bracket string literals, and compacts whitespace while preserving comments and string contents. Unsupported string escape forms are kept unchanged. For Luau, string encoding and local renaming are skipped when the scanner sees a `type` token or a string literal immediately after `:`, which preserves common type declarations. If a file contains Luau backtick interpolation, local renaming is skipped for that file so interpolation references keep their bindings. The `fast` preset skips string encoding; `balanced` applies the full available transform set; `advanced` uses the same transforms with a per-run seed. The seed is printed and embedded in the output comment; pass `--seed <integer>` to reproduce any preset. These presets do not perform control-flow virtualization, anti-tamper checks, or AST-level transformations.

For a small custom-VM example written entirely in Kiwi, build `examples/vm_obfuscator.kiwi` and run the resulting executable with an input and output path:

```bash
kiwi build examples/vm_obfuscator.kiwi -o examples/kiwi_vm_obfuscator.exe
examples/kiwi_vm_obfuscator.exe examples/vm_obfuscator_input.lua examples/protected.luau
```

This separate tool compiles a deliberately small Lua subset into a Luau stack VM. It supports `local` declarations, assignments, `print(expression)`, numeric and quoted string literals, parentheses, `+`, `-`, `*`, `/`, `..`, and `--` comments. It reports unsupported syntax instead of copying it through. Each output gets a randomized bytecode offset; this is a fast VM-obfuscation example, not a full Lua compiler.

On Linux or macOS, omit the `.exe` suffix from the output path and invocation.

---

## Project Architecture

```text
kiwi-lang/
├── Cargo.toml                  # Virtual workspace
├── compiler/
│   ├── kiwi-lexer/             # Lexer with source spans and diagnostics
│   ├── kiwi-ast/               # AST node representations and visitors
│   ├── kiwi-parser/            # Pratt parser with module bundler
│   ├── kiwi-sema/              # Symbol table, type checker, semantic validation
│   └── kiwi-eval/              # Kiwi interpreter, standard library & 2D game backend
├── obfuscation/
│   └── kiwi-obf/               # Luau/Lua AST transformer and obfuscation engine
├── tools/
│   ├── kiwi-cli/               # Unified CLI binary (kiwi run, build, check, new, test, obf)
│   └── kiwi-cdylib-stub/       # Runtime-backed C-ABI shared library
├── include/
│   └── kiwi_abi.h              # C/C++ interface for packaged Kiwi libraries
└── examples/                   # Official reference implementations
```
