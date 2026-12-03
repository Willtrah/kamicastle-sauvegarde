use std::env;
use std::fs;
use std::path::PathBuf;
use std::process::Command;

fn main() {
    let manifest_dir = PathBuf::from(env::var_os("CARGO_MANIFEST_DIR").expect("Cargo sets CARGO_MANIFEST_DIR"));
    let stub_manifest = manifest_dir.join("../kiwi-cdylib-stub/Cargo.toml");
    let stub_source = manifest_dir.join("../kiwi-cdylib-stub/src");
    let out_dir = PathBuf::from(env::var_os("OUT_DIR").expect("Cargo sets OUT_DIR"));
    let target_dir = out_dir.join("kiwi-stub-target");
    let target = env::var("TARGET").expect("Cargo sets TARGET");
    let target_os = env::var("CARGO_CFG_TARGET_OS").expect("Cargo sets CARGO_CFG_TARGET_OS");
    let profile = env::var("PROFILE").expect("Cargo sets PROFILE");

    println!("cargo:rerun-if-changed={}", stub_manifest.display());
    println!("cargo:rerun-if-changed={}", stub_source.display());
    println!("cargo:rerun-if-changed={}", manifest_dir.join("../../Cargo.toml").display());
    println!("cargo:rerun-if-changed={}", manifest_dir.join("../../Cargo.lock").display());
    for package in ["kiwi-ast", "kiwi-lexer", "kiwi-parser", "kiwi-sema", "kiwi-eval"] {
        let package_dir = manifest_dir.join("../../compiler").join(package);
        println!("cargo:rerun-if-changed={}", package_dir.join("Cargo.toml").display());
        println!("cargo:rerun-if-changed={}", package_dir.join("src").display());
    }

    let cargo = env::var_os("CARGO").unwrap_or_else(|| "cargo".into());
    let mut command = Command::new(cargo);
    command
        .arg("build")
        .arg("--manifest-path")
        .arg(&stub_manifest)
        .arg("--package")
        .arg("kiwi-cdylib-stub")
        .arg("--locked")
        .arg("--target-dir")
        .arg(&target_dir)
        .arg("--target")
        .arg(&target);

    if profile == "release" {
        command.arg("--release");
    } else if profile != "debug" {
        command.arg("--profile").arg(&profile);
    }

    let status = command
        .status()
        .unwrap_or_else(|error| panic!("failed to build Kiwi's shared-library runtime: {error}"));
    if !status.success() {
        panic!("building Kiwi's shared-library runtime failed with {status}");
    }

    let artifact_name = match target_os.as_str() {
        "windows" => "kiwi_cdylib_stub.dll",
        "macos" => "libkiwi_cdylib_stub.dylib",
        _ => "libkiwi_cdylib_stub.so",
    };
    let profile_dir = if profile == "debug" { "debug" } else { &profile };
    let artifact = target_dir.join(&target).join(profile_dir).join(artifact_name);
    let embedded_artifact = out_dir.join(artifact_name);
    fs::copy(&artifact, &embedded_artifact).unwrap_or_else(|error| {
        panic!(
            "failed to copy shared-library runtime from {}: {error}",
            artifact.display()
        )
    });

    println!("cargo:rustc-env=KIWI_CDYLIB_STUB_PATH={}", embedded_artifact.display());
}
