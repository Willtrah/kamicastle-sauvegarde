use kiwi_eval::Evaluator;
use kiwi_obf::{Engine as Obfuscator, ObfuscationConfig, Preset};
use kiwi_parser::Parser;
use kiwi_sema::TypeChecker;
use std::env;
use std::fs;
use std::io::Write;
use std::path::Path;
use std::process;
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::Instant;

const TRAILER_MAGIC: &[u8; 8] = b"KIWI_EXE";
const CDYLIB_TRAILER_MAGIC: &[u8; 8] = b"KIWI_DLL";
const CDYLIB_STUB_BYTES: &[u8] = include_bytes!(env!("KIWI_CDYLIB_STUB_PATH"));
static TEMP_FILE_SEQUENCE: AtomicU64 = AtomicU64::new(0);

fn main() {
    // 1. Check if running as a standalone self-contained built executable
    if let Ok(exe_path) = env::current_exe() {
        if let Ok(exe_bytes) = fs::read(&exe_path) {
            let total_len = exe_bytes.len();
            if total_len > 12 && &exe_bytes[total_len - 8..] == TRAILER_MAGIC {
                if let Ok(len_bytes) = exe_bytes[total_len - 12..total_len - 8].try_into() {
                    let script_len = u32::from_le_bytes(len_bytes) as usize;
                    if total_len >= 12 + script_len {
                        let script_start = total_len - 12 - script_len;
                        let script_bytes = &exe_bytes[script_start..total_len - 12];
                        if let Ok(script_str) = std::str::from_utf8(script_bytes) {
                            run_kiwi_source(script_str, exe_path.to_str().unwrap_or("app.exe"));
                            return;
                        }
                    }
                }
            }
        }
    }

    let args: Vec<String> = env::args().collect();
    if args.len() < 2 {
        print_help();
        process::exit(1);
    }

    match args[1].as_str() {
        "run" => handle_run(&args[2..]),
        "build" | "release" => handle_build(&args[2..]),
        "check" => handle_check(&args[2..]),
        "new" | "init" => handle_new(&args[2..]),
        "test" => handle_test(&args[2..]),
        "obf" => handle_obfuscate(&args[2..]),
        "install" => handle_install(&args[2..]),
        "help" | "--help" | "-h" => print_help(),
        "version" | "--version" | "-v" => print_version(),
        unknown => {
            eprintln!("Unknown command: '{}'. Type 'kiwi help' for usage.", unknown);
            process::exit(1);
        }
    }
}

fn print_version() {
    println!("The Kiwi Programming Language v{}", env!("CARGO_PKG_VERSION"));
    println!("General-Purpose Language, Interpreter & Standalone Packaging Toolchain");
}

fn print_help() {
    print_version();
    println!();
    println!("USAGE:");
    println!("    kiwi <COMMAND> [OPTIONS]");
    println!();
    println!("COMMANDS:");
    println!("    kiwi run <file.kiwi>            Run a Kiwi script directly");
    println!("    kiwi build <file.kiwi> [-o out] Package as standalone executable or C-ABI library");
    println!("    kiwi release <file.kiwi>        Create a standalone package");
    println!("    kiwi check <file.kiwi>          Check syntax and static types");
    println!("    kiwi new <project-name>         Initialize a new Kiwi project");
    println!("    kiwi test [dir]                 Run the Kiwi test suite");
    println!("    kiwi obf <file.lua|luau> [options] Obfuscate a Lua or Luau source file");
    println!("    kiwi install                    Copy 'kiwi' to the user bin directory");
    println!("    kiwi version                    Display compiler version");
    println!("    kiwi help                       Display this help message");
    println!();
    println!("BUILD OPTIONS:");
    println!("    -o, --out <file>                Target output file path");
    println!("    --lib, --cdylib                 Package a runtime-backed C-ABI library (.dll / .so / .dylib)");
    println!();
    println!("OBFUSCATION OPTIONS:");
    println!("    -o, --out <file>                Target output source path");
    println!("    --preset <fast|balanced|advanced>  Select available text transforms");
    println!("    --target <lua|luau>             Set the generated source target (default: inferred from input extension)");
    println!("    --seed <integer>                Use a reproducible obfuscation seed");
    println!("    --no-rename --no-encode-strings --no-minify  Disable an individual transform");
}

fn same_existing_path(source: &Path, output: &Path) -> bool {
    match (fs::canonicalize(source), fs::canonicalize(output)) {
        (Ok(source), Ok(output)) => source == output,
        _ => false,
    }
}

fn append_embedded_source(output: &mut Vec<u8>, source: &str, artifact_kind: &str) -> Result<(), String> {
    let source_len = u32::try_from(source.len())
        .map_err(|_| format!("{artifact_kind} source exceeds the 4 GiB package format limit"))?;
    output.extend_from_slice(source.as_bytes());
    output.extend_from_slice(&source_len.to_le_bytes());
    Ok(())
}

fn write_file_atomically(
    path: &Path,
    contents: &[u8],
    permissions: Option<fs::Permissions>,
) -> std::io::Result<()> {
    let parent = path
        .parent()
        .filter(|parent| !parent.as_os_str().is_empty())
        .unwrap_or_else(|| Path::new("."));
    let name = path
        .file_name()
        .ok_or_else(|| std::io::Error::new(std::io::ErrorKind::InvalidInput, "output path has no file name"))?
        .to_string_lossy();

    for _ in 0..16 {
        let sequence = TEMP_FILE_SEQUENCE.fetch_add(1, Ordering::Relaxed);
        let temporary_path = parent.join(format!(".{name}.kiwi-{}-{sequence}.tmp", process::id()));
        let mut file = match fs::OpenOptions::new().write(true).create_new(true).open(&temporary_path) {
            Ok(file) => file,
            Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => continue,
            Err(error) => return Err(error),
        };

        if let Err(error) = file.write_all(contents) {
            drop(file);
            let _ = fs::remove_file(&temporary_path);
            return Err(error);
        }
        if let Some(ref permissions) = permissions {
            if let Err(error) = fs::set_permissions(&temporary_path, permissions.clone()) {
                drop(file);
                let _ = fs::remove_file(&temporary_path);
                return Err(error);
            }
        }
        if let Err(error) = file.sync_all() {
            drop(file);
            let _ = fs::remove_file(&temporary_path);
            return Err(error);
        }
        drop(file);

        if let Err(error) = replace_file(&temporary_path, path) {
            let _ = fs::remove_file(&temporary_path);
            return Err(error);
        }
        return Ok(());
    }

    Err(std::io::Error::new(
        std::io::ErrorKind::AlreadyExists,
        "could not reserve a temporary output file",
    ))
}

#[cfg(windows)]
fn replace_file(source: &Path, destination: &Path) -> std::io::Result<()> {
    use std::os::windows::ffi::OsStrExt;

    #[link(name = "kernel32")]
    extern "system" {
        fn MoveFileExW(existing: *const u16, new_name: *const u16, flags: u32) -> i32;
    }

    const MOVEFILE_REPLACE_EXISTING: u32 = 0x0000_0001;
    const MOVEFILE_WRITE_THROUGH: u32 = 0x0000_0008;
    let source_wide: Vec<u16> = source.as_os_str().encode_wide().chain(Some(0)).collect();
    let destination_wide: Vec<u16> = destination.as_os_str().encode_wide().chain(Some(0)).collect();
    let result = unsafe {
        MoveFileExW(
            source_wide.as_ptr(),
            destination_wide.as_ptr(),
            MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH,
        )
    };
    if result == 0 { Err(std::io::Error::last_os_error()) } else { Ok(()) }
}

#[cfg(not(windows))]
fn replace_file(source: &Path, destination: &Path) -> std::io::Result<()> {
    fs::rename(source, destination)
}

fn run_kiwi_source(source: &str, file_name: &str) {
    let is_kiwi_file = Path::new(file_name)
        .extension()
        .map(|e| e == "kiwi")
        .unwrap_or(false);

    let program = if is_kiwi_file {
        match Parser::parse_with_modules(file_name) {
            Ok(p) => p,
            Err(errors) => {
                eprintln!("Error: Syntax / module errors in '{}':", file_name);
                for err in errors {
                    eprintln!("  --> {}:{}: {}", err.span.line, err.span.col, err.message);
                }
                process::exit(1);
            }
        }
    } else {
        match Parser::from_source(source) {
            Ok(p) => p,
            Err(errors) => {
                eprintln!("Error: Syntax errors in '{}':", file_name);
                for err in errors {
                    eprintln!("  --> {}:{}: {}", err.span.line, err.span.col, err.message);
                }
                process::exit(1);
            }
        }
    };

    let mut tc = TypeChecker::new();
    if let Err(errors) = tc.check_program(&program) {
        eprintln!("Error: Type errors in '{}':", file_name);
        for err in errors {
            eprintln!("  --> {}:{}: {}", err.span.line, err.span.col, err.message);
        }
        process::exit(1);
    }

    let mut evaluator = Evaluator::new();
    if let Err(err) = evaluator.run_program(&program) {
        eprintln!("Error: {}", err);
        process::exit(1);
    }
}

fn handle_run(args: &[String]) {
    if args.first().is_some_and(|argument| matches!(argument.as_str(), "help" | "--help" | "-h")) {
        println!("Usage: kiwi run <file.kiwi>");
        return;
    }
    if args.is_empty() {
        eprintln!("Error: Missing source file. Usage: kiwi run <file.kiwi>");
        process::exit(1);
    }
    if args.len() > 1 {
        eprintln!("Usage: kiwi run <file.kiwi>");
        process::exit(1);
    }

    let file_path = &args[0];
    let source = match fs::read_to_string(file_path) {
        Ok(s) => s,
        Err(e) => {
            eprintln!("Error reading file '{}': {}", file_path, e);
            process::exit(1);
        }
    };

    run_kiwi_source(&source, file_path);
}

fn handle_build(args: &[String]) {
    if args.first().is_some_and(|argument| matches!(argument.as_str(), "help" | "--help" | "-h")) {
        println!("Usage: kiwi build <file.kiwi> [-o <output>] [--lib|--cdylib]");
        println!("Packages a runtime-backed standalone executable or shared library for the current target.");
        return;
    }
    if args.is_empty() {
        eprintln!("Error: Missing source file. Usage: kiwi build <file.kiwi> [-o <out>] [--lib]");
        process::exit(1);
    }

    let input_path = &args[0];
    let mut is_lib = false;
    let mut output_path = String::new();

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "-o" | "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("Error: '{}' requires an output path.", args[i]);
                    process::exit(1);
                }
                output_path = args[i + 1].clone();
                i += 2;
            }
            "--lib" | "--cdylib" => {
                is_lib = true;
                i += 1;
            }
            unknown if unknown.starts_with('-') => {
                eprintln!("Error: Unknown build option '{}'.", unknown);
                process::exit(1);
            }
            unexpected => {
                eprintln!("Error: Unexpected build argument '{}'.", unexpected);
                process::exit(1);
            }
        }
    }

    if output_path.is_empty() {
        if is_lib {
            output_path = if cfg!(target_os = "windows") {
                format!("{}.dll", input_path.trim_end_matches(".kiwi"))
            } else if cfg!(target_os = "macos") {
                format!("{}.dylib", input_path.trim_end_matches(".kiwi"))
            } else {
                format!("{}.so", input_path.trim_end_matches(".kiwi"))
            };
        } else {
            output_path = if cfg!(target_os = "windows") {
                format!("{}.exe", input_path.trim_end_matches(".kiwi"))
            } else {
                input_path.trim_end_matches(".kiwi").to_string()
            };
        }
    } else if output_path.ends_with(".dll") || output_path.ends_with(".so") || output_path.ends_with(".dylib") {
        is_lib = true;
    }

    if same_existing_path(Path::new(input_path), Path::new(&output_path)) {
        eprintln!("Error: Output path must not overwrite the input source.");
        process::exit(1);
    }
    if env::current_exe()
        .ok()
        .is_some_and(|executable| same_existing_path(&executable, Path::new(&output_path)))
    {
        eprintln!("Error: Output path must not overwrite the running Kiwi executable.");
        process::exit(1);
    }

    let target_kind = if is_lib { "runtime-backed C-ABI library" } else { "standalone executable package" };
    println!("Packaging '{}' as {} '{}'...", input_path, target_kind, output_path);
    let start_time = Instant::now();

    // 1. Bundle all modules and validate syntax and types
    let bundled_source = match Parser::bundle_modules(input_path) {
        Ok(s) => s,
        Err(errors) => {
            eprintln!("Error: Syntax / module errors in '{}':", input_path);
            for err in errors {
                eprintln!("  --> {}:{}: {}", err.span.line, err.span.col, err.message);
            }
            process::exit(1);
        }
    };

    let program = match Parser::from_source(&bundled_source) {
        Ok(p) => p,
        Err(errors) => {
            eprintln!("Error: Syntax errors in bundle:");
            for err in errors {
                eprintln!("  --> {}:{}: {}", err.span.line, err.span.col, err.message);
            }
            process::exit(1);
        }
    };

    let mut tc = TypeChecker::new();
    if let Err(errors) = tc.check_program(&program) {
        eprintln!("Error: Type errors:");
        for err in errors {
            eprintln!("  --> {}:{}: {}", err.span.line, err.span.col, err.message);
        }
        process::exit(1);
    }

    // List exported functions if lib
    if is_lib {
        let mut exports = Vec::new();
        for decl in &program.declarations {
            if let kiwi_ast::TopLevelDecl::Fn(f) = decl {
                if f.is_export {
                    exports.push(f.name.clone());
                }
            }
        }
        if !exports.is_empty() {
            println!("  --> Exported Kiwi functions (available through kiwi_call): {}", exports.join(", "));
        }
    }

    if is_lib {
        // Append bundled source to the target-specific C-ABI runtime stub.
        let mut library_bytes = CDYLIB_STUB_BYTES.to_vec();
        if let Err(error) = append_embedded_source(&mut library_bytes, &bundled_source, "shared library") {
            eprintln!("Error: {}", error);
            process::exit(1);
        }
        library_bytes.extend_from_slice(CDYLIB_TRAILER_MAGIC);

        if let Err(e) = write_file_atomically(Path::new(&output_path), &library_bytes, None) {
            eprintln!("Error writing shared library '{}': {}", output_path, e);
            process::exit(1);
        }

        let elapsed = start_time.elapsed();
        println!("Dynamic library successfully generated in {:.2?}!", elapsed);
        println!("  Load it with your platform's dynamic-library API and call exported Kiwi functions through kiwi_call.");
    } else {
        // Clone the kiwi runner executable
        let current_exe = match env::current_exe() {
            Ok(p) => p,
            Err(e) => {
                eprintln!("Could not locate current executable: {}", e);
                process::exit(1);
            }
        };

        let mut exe_bytes = match fs::read(&current_exe) {
            Ok(b) => b,
            Err(e) => {
                eprintln!("Could not read '{}': {}", current_exe.display(), e);
                process::exit(1);
            }
        };

        // If current_exe already had a trailer, truncate it
        let total_len = exe_bytes.len();
        if total_len > 12 && &exe_bytes[total_len - 8..] == TRAILER_MAGIC {
            if let Ok(len_bytes) = exe_bytes[total_len - 12..total_len - 8].try_into() {
                let old_script_len = u32::from_le_bytes(len_bytes) as usize;
                if total_len >= 12 + old_script_len {
                    exe_bytes.truncate(total_len - 12 - old_script_len);
                }
            }
        }

        // Append bundled script bytes, script length (u32 LE), and TRAILER_MAGIC
        if let Err(error) = append_embedded_source(&mut exe_bytes, &bundled_source, "executable") {
            eprintln!("Error: {}", error);
            process::exit(1);
        }
        exe_bytes.extend_from_slice(TRAILER_MAGIC);

        let executable_permissions = match fs::metadata(&current_exe) {
            Ok(metadata) => metadata.permissions(),
            Err(error) => {
                eprintln!("Could not read permissions from '{}': {}", current_exe.display(), error);
                process::exit(1);
            }
        };
        if let Err(e) = write_file_atomically(
            Path::new(&output_path),
            &exe_bytes,
            Some(executable_permissions),
        ) {
            eprintln!("Error writing executable '{}': {}", output_path, e);
            process::exit(1);
        }

        let elapsed = start_time.elapsed();
        println!("Standalone binary successfully generated in {:.2?}!", elapsed);
        println!("  You can run '{}' directly without any dependencies installed.", output_path);
    }
}

fn handle_check(args: &[String]) {
    if args.first().is_some_and(|argument| matches!(argument.as_str(), "help" | "--help" | "-h")) {
        println!("Usage: kiwi check <file.kiwi>");
        println!("Parses the source and checks its static types.");
        return;
    }
    if args.is_empty() {
        eprintln!("Error: Missing source file. Usage: kiwi check <file.kiwi>");
        process::exit(1);
    }
    if args.len() > 1 {
        eprintln!("Usage: kiwi check <file.kiwi>");
        process::exit(1);
    }

    let file_path = &args[0];

    println!("Checking '{}'...", file_path);
    let start_time = Instant::now();

    let program = match Parser::parse_with_modules(file_path) {
        Ok(p) => p,
        Err(errors) => {
            eprintln!("Error: Syntax / module errors in '{}':", file_path);
            for err in errors {
                eprintln!("  --> {}:{}: {}", err.span.line, err.span.col, err.message);
            }
            process::exit(1);
        }
    };

    let mut tc = TypeChecker::new();
    if let Err(errors) = tc.check_program(&program) {
        eprintln!("Error: Semantic / type checking errors:");
        for err in errors {
            eprintln!("  --> {}:{}: {}", err.span.line, err.span.col, err.message);
        }
        process::exit(1);
    }

    let elapsed = start_time.elapsed();
    println!("Syntax and types successfully verified ({:.2?})", elapsed);
}

fn handle_new(args: &[String]) {
    if args.first().is_some_and(|argument| matches!(argument.as_str(), "help" | "--help" | "-h")) {
        println!("Usage: kiwi new <project-name>");
        return;
    }
    if args.is_empty() {
        eprintln!("Error: Missing project name. Usage: kiwi new <project-name>");
        process::exit(1);
    }
    if args.len() > 1 {
        eprintln!("Usage: kiwi new <project-name>");
        process::exit(1);
    }

    let project_name = &args[0];
    if project_name.is_empty()
        || !project_name
            .chars()
            .all(|ch| ch.is_ascii_alphanumeric() || ch == '-' || ch == '_')
    {
        eprintln!("Error: Project names may contain only ASCII letters, digits, '-' and '_'.");
        process::exit(1);
    }

    let project_path = Path::new(project_name);
    if project_path.exists() {
        eprintln!("Error: Directory '{}' already exists.", project_name);
        process::exit(1);
    }

    if let Err(error) = fs::create_dir_all(project_path.join("src")) {
        eprintln!("Error creating project '{}': {}", project_name, error);
        process::exit(1);
    }

    let toml_content = format!(
        r#"[package]
name = "{}"
version = "0.1.0"
"#,
        project_name
    );
    if let Err(error) = fs::write(project_path.join("kiwi.toml"), toml_content) {
        eprintln!("Error writing manifest for '{}': {}", project_name, error);
        process::exit(1);
    }

    let main_kiwi_content = r#"struct User {
    name: str,
    level: i32
}

fn greet(user: User) {
    print("Hello, {user.name}!")
}

fn main() {
    user := User { name: "KiwiDev", level: 10 }
    greet(user)
    for i in 0..5 {
        print("Iteration: {i}")
    }
}
"#;
    if let Err(error) = fs::write(project_path.join("src").join("main.kiwi"), main_kiwi_content) {
        eprintln!("Error writing starter source for '{}': {}", project_name, error);
        process::exit(1);
    }

    println!("Kiwi project '{}' successfully initialized!", project_name);
    println!("To run:");
    println!("  cd {}", project_name);
    println!("  kiwi run src/main.kiwi");
}

fn collect_test_files(directory: &Path, files: &mut Vec<std::path::PathBuf>) -> std::io::Result<()> {
    for entry in fs::read_dir(directory)? {
        let entry = entry?;
        let path = entry.path();
        let file_type = entry.file_type()?;
        if file_type.is_dir() {
            collect_test_files(&path, files)?;
        } else if file_type.is_file() && path.extension().is_some_and(|extension| extension == "kiwi") {
            files.push(path);
        }
    }
    Ok(())
}

fn handle_test(args: &[String]) {
    if args.first().is_some_and(|argument| matches!(argument.as_str(), "help" | "--help" | "-h")) {
        println!("Usage: kiwi test [directory]");
        println!("Recursively runs each .kiwi file under the directory (default: tests).");
        return;
    }
    if args.len() > 1 {
        eprintln!("Usage: kiwi test [directory]");
        process::exit(1);
    }

    let target_dir = if !args.is_empty() {
        &args[0]
    } else {
        "tests"
    };

    println!("Running test suite in '{}'...", target_dir);
    let path = Path::new(target_dir);

    let mut passed = 0;
    let mut failed = 0;
    let mut test_files = Vec::new();
    if let Err(error) = collect_test_files(path, &mut test_files) {
        eprintln!("Error listing test files under '{}': {}", target_dir, error);
        process::exit(1);
    }
    test_files.sort();
    if test_files.is_empty() {
        println!("No .kiwi test files found in '{}'.", target_dir);
    }

    for file_path in test_files {
        let display_path = file_path.strip_prefix(path).unwrap_or(file_path.as_path());
        println!("Test {} ...", display_path.display());

        let program = match Parser::parse_with_modules(&file_path) {
            Ok(program) => program,
            Err(errors) => {
                for error in errors {
                    eprintln!("  Parse error at {}:{}: {}", error.span.line, error.span.col, error.message);
                }
                println!("[FAIL]");
                failed += 1;
                continue;
            }
        };

        let mut type_checker = TypeChecker::new();
        if let Err(errors) = type_checker.check_program(&program) {
            for error in errors {
                eprintln!("  Type error at {}:{}: {}", error.span.line, error.span.col, error.message);
            }
            println!("[FAIL]");
            failed += 1;
            continue;
        }

        let mut evaluator = Evaluator::new();
        if let Err(error) = evaluator.run_program(&program) {
            eprintln!("  Runtime error: {}", error);
            println!("[FAIL]");
            failed += 1;
            continue;
        }

        println!("[PASS]");
        passed += 1;
    }

    println!("\nTest results: {} passed, {} failed.", passed, failed);
    if failed > 0 {
        process::exit(1);
    }
}

fn handle_obfuscate(args: &[String]) {
    if args.first().is_some_and(|argument| matches!(argument.as_str(), "help" | "--help" | "-h")) {
        println!("Usage: kiwi obf <file.lua|file.luau> [-o <output>] [--preset fast|balanced|advanced]");
        println!("       [--target lua|luau] [--seed integer] [--no-rename] [--no-encode-strings] [--no-minify]");
        return;
    }
    if args.is_empty() {
        eprintln!("Usage: kiwi obf <file.lua|file.luau> [-o <output>] [--preset fast|balanced|advanced]");
        process::exit(1);
    }

    let input_path = Path::new(&args[0]);
    let mut output_path: Option<String> = None;
    let mut preset = Preset::Balanced;
    let mut target: Option<String> = None;
    let mut explicit_seed = None;
    let mut disable_renaming = false;
    let mut disable_string_encoding = false;
    let mut disable_minification = false;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "-o" | "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("Error: '{}' requires an output path.", args[i]);
                    process::exit(1);
                }
                output_path = Some(args[i + 1].clone());
                i += 2;
            }
            "--preset" => {
                if i + 1 >= args.len() {
                    eprintln!("Error: '--preset' requires fast, balanced, or advanced.");
                    process::exit(1);
                }
                preset = match args[i + 1].to_ascii_lowercase().as_str() {
                    "fast" => Preset::Fast,
                    "balanced" => Preset::Balanced,
                    "advanced" => Preset::Advanced,
                    value => {
                        eprintln!("Error: Unknown obfuscation preset '{}'.", value);
                        process::exit(1);
                    }
                };
                i += 2;
            }
            "--target" => {
                if i + 1 >= args.len() {
                    eprintln!("Error: '--target' requires lua or luau.");
                    process::exit(1);
                }
                let selected_target = args[i + 1].to_ascii_lowercase();
                if selected_target != "lua" && selected_target != "luau" {
                    eprintln!("Error: Obfuscation target must be 'lua' or 'luau'.");
                    process::exit(1);
                }
                target = Some(selected_target);
                i += 2;
            }
            "--seed" => {
                if i + 1 >= args.len() {
                    eprintln!("Error: '--seed' requires an unsigned integer.");
                    process::exit(1);
                }
                explicit_seed = match args[i + 1].parse::<u64>() {
                    Ok(seed) => Some(seed),
                    Err(error) => {
                        eprintln!("Error: Invalid obfuscation seed '{}': {}", args[i + 1], error);
                        process::exit(1);
                    }
                };
                i += 2;
            }
            "--no-rename" => {
                disable_renaming = true;
                i += 1;
            }
            "--no-encode-strings" => {
                disable_string_encoding = true;
                i += 1;
            }
            "--no-minify" => {
                disable_minification = true;
                i += 1;
            }
            unknown if unknown.starts_with('-') => {
                eprintln!("Error: Unknown obfuscation option '{}'.", unknown);
                process::exit(1);
            }
            unexpected => {
                eprintln!("Error: Unexpected obfuscation argument '{}'.", unexpected);
                process::exit(1);
            }
        }
    }

    let input_extension = input_path
        .extension()
        .and_then(|extension| extension.to_str())
        .map(|extension| extension.to_ascii_lowercase());
    if !matches!(input_extension.as_deref(), Some("lua" | "luau")) {
        eprintln!("Error: Input must have a .lua or .luau extension.");
        process::exit(1);
    }
    let target = target.unwrap_or_else(|| (if input_extension.as_deref() == Some("lua") { "lua" } else { "luau" }).to_string());
    let source = match fs::read_to_string(input_path) {
        Ok(source) => source,
        Err(error) => {
            eprintln!("Error reading '{}': {}", input_path.display(), error);
            process::exit(1);
        }
    };

    let output_path = output_path
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|| {
            let stem = input_path.file_stem().unwrap_or_default().to_string_lossy();
            let extension = input_extension.as_deref().unwrap_or("lua");
            input_path
                .parent()
                .unwrap_or_else(|| Path::new("."))
                .join(format!("{stem}.obf.{extension}"))
        });
    if same_existing_path(input_path, &output_path) {
        eprintln!("Error: Output path must not overwrite the input source.");
        process::exit(1);
    }
    if env::current_exe()
        .ok()
        .is_some_and(|executable| same_existing_path(&executable, &output_path))
    {
        eprintln!("Error: Output path must not overwrite the running Kiwi executable.");
        process::exit(1);
    }

    let mut config = ObfuscationConfig {
        preset,
        rename_locals: true,
        encode_strings: !matches!(preset, Preset::Fast),
        minify: true,
        preserve_public_api: true,
        seed: 12345,
    };
    if matches!(preset, Preset::Advanced) && explicit_seed.is_none() {
        let time_seed = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|duration| duration.as_nanos() as u64)
            .unwrap_or(0);
        config.seed = time_seed ^ u64::from(process::id());
    }
    if let Some(seed) = explicit_seed {
        config.seed = seed;
    }
    config.rename_locals &= !disable_renaming;
    config.encode_strings &= !disable_string_encoding;
    config.minify &= !disable_minification;

    let seed = config.seed;
    let engine = Obfuscator::new(&target);
    let result = match engine.obfuscate(&source, config) {
        Ok(result) => result,
        Err(error) => {
            eprintln!("Obfuscation failed: {}", error);
            process::exit(1);
        }
    };
    if let Err(error) = write_file_atomically(&output_path, result.code.as_bytes(), None) {
        eprintln!("Error writing '{}': {}", output_path.display(), error);
        process::exit(1);
    }
    println!(
        "Obfuscated '{}' -> '{}' ({} -> {} bytes, {} identifiers renamed, {} strings encoded; seed {}).",
        input_path.display(),
        output_path.display(),
        result.original_size,
        result.obfuscated_size,
        result.renamed_count,
        result.encoded_strings_count,
        seed
    );
}

fn handle_install(args: &[String]) {
    if args.first().is_some_and(|argument| matches!(argument.as_str(), "help" | "--help" | "-h")) {
        println!("Usage: kiwi install");
        println!("Copies Kiwi to the user bin directory and prints PATH setup instructions.");
        return;
    }
    if !args.is_empty() {
        eprintln!("Usage: kiwi install");
        process::exit(1);
    }

    println!("Installing 'kiwi' in the user bin directory...");
    let current_exe = match env::current_exe() {
        Ok(p) => p,
        Err(e) => {
            eprintln!("Error: {}", e);
            process::exit(1);
        }
    };

    let user_home = match env::var_os("USERPROFILE").or_else(|| env::var_os("HOME")) {
        Some(path) => path,
        None => {
            eprintln!("Error: Could not determine the current user's home directory.");
            process::exit(1);
        }
    };
    let executable_name = if cfg!(windows) { "kiwi.exe" } else { "kiwi" };
    let kiwi_dir = Path::new(&user_home).join(".kiwi").join("bin");
    let installed_path = kiwi_dir.join(executable_name);
    let cargo_path = Path::new(&user_home).join(".cargo").join("bin").join(executable_name);

    if let Err(error) = fs::create_dir_all(&kiwi_dir) {
        eprintln!("Error creating install directory '{}': {}", kiwi_dir.display(), error);
        process::exit(1);
    }
    if let Err(error) = fs::copy(&current_exe, &installed_path) {
        eprintln!("Error installing Kiwi to '{}': {}", installed_path.display(), error);
        process::exit(1);
    }

    if cargo_path.parent().is_some_and(Path::exists) {
        if let Err(error) = fs::copy(&current_exe, &cargo_path) {
            eprintln!("Warning: Could not also copy Kiwi to '{}': {}", cargo_path.display(), error);
        }
    }

    println!("Kiwi is installed at {}.", installed_path.display());
    println!("Add '{}' to PATH if the command is not already available.", kiwi_dir.display());
    println!("You can now open any terminal and run:");
    println!("    kiwi run main.kiwi");
    println!("    kiwi build main.kiwi");
    println!("    kiwi release main.kiwi");
    println!("    kiwi check main.kiwi");
    println!("    kiwi test");
}
