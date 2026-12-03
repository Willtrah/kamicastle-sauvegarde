# Pont natif `gameplay.dll` (Bon Horror Engine × Kiwi Lang)

Ce document décrit les sources, le contrat C-ABI et les commandes exactes pour compiler et relier `gameplay.dll` au moteur Rust `bon_horror_engine` (ainsi qu’au prototype Python/HTTP `server.py`).

---

## 1. Fichiers impliqués

| Fichier | Rôle |
|---|---|
| `gameplay.kiwi` | Logique IA de Bon (`update_ai(dist_x10, in_sight) -> i32` : `666` jumpscare < 1,5 m, `2` sprint < 8 m, `1` marche sinon) |
| `test_dll.kiwi` | Module minimal de test C-ABI (`add`) |
| `LANCER_JEU.bat` | Script Windows de compilation DLL + lancement du binaire Rust |
| `src/main.rs` | Charge dynamiquement `gameplay.dll` via `libloading::Library::new("gameplay.dll")` et résout `kiwi_call_i64_2` |
| `server.py` | Prototype HTTP alternatif (port `8080`) chargeant `gameplay.dll` via `ctypes.CDLL` |
| `../kiwi_lang/tools/kiwi-cdylib-stub/` | Stub Rust `cdylib` embarqué par `kiwi build --cdylib` |
| `../kiwi_lang/include/kiwi_abi.h` | En-tête C officiel de l’ABI Kiwi |

---

## 2. Compilation de `gameplay.dll` depuis `kiwi_lang`

### Étape 1 — Compiler le compilateur `kiwi` (version 0.4.0)

```powershell
cd ..\kiwi_lang
cargo build --release --locked --package kiwi-cli
```

Le binaire généré se trouve dans `..\kiwi_lang\target\release\kiwi.exe` (Windows) ou `../kiwi_lang/target/release/kiwi` (Linux/macOS).

> **Point critique de passation (0.3.0 vs 0.4.0) :**
> 1. Sur le PC d’origine, un ancien binaire `~/.cargo/bin/kiwi.exe` (runtime `0.3.0`) masquait le compilateur `0.4.0` dans le `PATH`. Utiliser explicitement le binaire `target\release\kiwi.exe` compilé depuis `kiwi_lang/`.
> 2. Le fichier d’origine `gameplay.kiwi` déclare `fn update_ai(...)` (hérité de Kiwi `0.3.x`, qui a produit la `gameplay.dll` précompilée d’origine). Or `kiwi-cdylib-stub` **0.4.0** exige le mot-clé `export` dans `exported_function()` (`tools/kiwi-cdylib-stub/src/lib.rs`).
>    Pour recompiler `gameplay.dll` avec Kiwi **0.4.0**, remplacer la ligne 4 de `gameplay.kiwi` par :
>    ```kiwi
>    export fn update_ai(dist_x10: i32, in_sight: i32) -> i32 {
>    ```

### Étape 2 — Générer la bibliothèque dynamique

```powershell
..\kiwi_lang\target\release\kiwi.exe build .\gameplay.kiwi --cdylib -o .\gameplay.dll
```

Sur Linux / macOS, adapter l’extension si nécessaire (`.so` / `.dylib`), sachant que `src/main.rs` cherche littéralement `"gameplay.dll"` dans le répertoire courant et bascule sinon sur sa logique Rust de repli (`if dist < 1.5 { 666 } else if dist < 8.0 { 2 } else { 1 }`).

---

## 3. Compilation et lancement du moteur Rust

```powershell
cargo build --release --locked
Copy-Item .\gameplay.dll .\target\release\gameplay.dll -Force
Copy-Item .\bon_solid.obj .\target\release\bon_solid.obj -Force
.\target\release\bon_horror_engine.exe
```

> **Note sur les assets manquants / externes :**
> - `bon_solid.obj` (2,72 Mo, ~65k+ triangles) et `bon_solid.mtl` sont présents dans ce dossier.
> - Les deux chemins audio absolus dans `src/main.rs` (`D:\Jeux\universfield-horror-background-atmosphere-025-499631.mp3` et `D:\Jeux\jusatti890-scream-horror-sfx-490908.mp3`) correspondent à des SFX tiers absents du dépôt ; `src/main.rs` teste `Path::new(...).exists()`, donc le moteur compile et tourne sans eux.
> - `bon_animated.glb` référencé par le prototype web `server.py` / `index.html` est également absent du PC d’origine (`manquant`).
