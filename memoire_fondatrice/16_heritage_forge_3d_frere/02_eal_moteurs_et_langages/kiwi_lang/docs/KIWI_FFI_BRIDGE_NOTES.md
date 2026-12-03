# Notes d’intégration C-ABI / FFI — Kiwi Lang `0.4.0`

> Synthèse technique vérifiée issue des sessions Codex `2026-12-03` (sur `D:\kiwi-lang` et sonde FFI Rust) — exclusivement pour le compilateur Kiwi et son pont `cdylib`.

---

## 1. Conflit de binaires observé sur le PC d’origine (`0.3.0` vs `0.4.0`)

- Sur la machine source, `Get-Command kiwi` résolvait `C:\Users\jawad\.cargo\bin\kiwi.exe` / `~/.kiwi/bin/kiwi.exe` (empreinte runtime `0.3.0`, sans les exports `kiwi_call` ni `kiwi_free_bytes`).
- La version à jour issue de ce dépôt (`Cargo.toml` workspace `0.4.0`) compile avec `cargo build --release --locked --package kiwi-cli` et embarque `tools/kiwi-cdylib-stub` à la compilation via `tools/kiwi-cli/build.rs` (`KIWI_CDYLIB_STUB_PATH`).
- **Toujours invoquer le binaire compilé depuis `kiwi_lang/target/release/kiwi`** (ou exécuter `install.ps1` après compilation) afin d’obtenir le runtime `0.4.0`.

---

## 2. Exports C-ABI d’une DLL construite avec `kiwi build ... --cdylib`

La DLL générée concatène le binaire `kiwi_cdylib_stub` et la source Kiwi avec le marqueur final `KIWI_DLL` (`tools/kiwi-cdylib-stub/src/lib.rs`). Les symboles COFF/ELF exportés sont :

- `kiwi_call(name, args, arg_count, out_result) -> i32`
- `kiwi_call_i64_2(name, a, b) -> i64`
- `kiwi_call_str_1(name, value) -> *mut c_char`
- `kiwi_free_string(value)` / `kiwi_free_bytes(data, length)`
- `kiwi_init_source(source) -> i32` (optionnel : le script embarqué est déjà chargé à la demande)
- `kiwi_get_last_error() -> *const c_char` (stockage `thread_local!`)
- `kiwi_version() -> *const c_char` (`"0.4.0"`)

### Règles importantes du contrat FFI

1. **Mot-clé `export fn` obligatoire en `0.4.0` :** `kiwi-cdylib-stub` rejette toute fonction non marquée `export fn` (`Kiwi function '...' is not declared with export fn`).
2. **Disposition mémoire `KiwiValue` (24 octets sur x86_64) :** `tag: u32` (`0`=void, `1`=bool, `2`=i64, `3`=f64, `4`=UTF-8 NUL-terminated string, `5`=null, `6`=bytes), padding `u32`, puis union 16 octets (`KiwiByteSlice` = `{ data, length }`).
3. **Sérialisation et latence :** Chaque appel passe par un `Mutex` global (`RUNTIME`) et un garde anti-réentrance (`RuntimeCallGuard`) : pas de réentrance entre threads sur la même DLL, coût mesuré ~6,4 µs par appel générique `kiwi_call` (~63–66 ms pour 10 000 appels entiers depuis Rust). Adapté aux règles de gameplay / IA par tick, pas aux boucles serrées par sommet.
4. **Compatibilité MSRV Rust :** `kiwi-eval` conserve `image = "0.24.9"` pour rester compatible avec Rust `1.75` (évite le saut vers Rust `1.88`).
5. **Dépendance système Windows :** Les DLL produites importent l’API Win32 et `VCRUNTIME140.dll`.
