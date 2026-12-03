use kiwi_ast::*;
use kiwi_lexer::Span;
use regex::Regex;
use sha2::{Digest, Sha256};
use std::cell::{Cell, RefCell};
use std::collections::HashMap;
use std::ffi::CString;
use std::fmt;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::process::Command;
use std::rc::Rc;
use std::sync::{Arc, Mutex, MutexGuard};

static TCP_LISTENERS: Mutex<Option<HashMap<i64, TcpListener>>> = Mutex::new(None);
static TCP_STREAMS: Mutex<Option<HashMap<i64, Arc<Mutex<TcpStream>>>>> = Mutex::new(None);
static NEXT_NET_ID: Mutex<i64> = Mutex::new(1);
const MAX_DYNAMIC_BUFFER_BYTES: usize = 16 * 1024 * 1024;
const MAX_MATERIALIZED_RANGE_ITEMS: i128 = 1_000_000;
const MAX_GAME_WINDOWS: usize = 4;
const MAX_GAME_PIXELS: usize = 8_294_400;
const MAX_GAME_TEXTURES: usize = 128;
const MAX_GAME_TEXTURE_PIXELS_TOTAL: usize = 16_777_216;

#[cfg(any(windows, unix))]
static FFI_LIBRARIES: Mutex<Option<HashMap<i64, Arc<NativeLibrary>>>> = Mutex::new(None);
#[cfg(any(windows, unix))]
static NEXT_FFI_HANDLE: Mutex<i64> = Mutex::new(1);

#[cfg(any(windows, unix))]
struct NativeLibrary {
    raw_handle: usize,
}

#[cfg(windows)]
impl Drop for NativeLibrary {
    fn drop(&mut self) {
        unsafe { FreeLibrary(self.raw_handle as *mut std::ffi::c_void) };
    }
}

#[cfg(unix)]
impl Drop for NativeLibrary {
    fn drop(&mut self) {
        unsafe { dlclose(self.raw_handle as *mut std::ffi::c_void) };
    }
}

#[cfg(any(windows, unix))]
fn register_ffi_library(raw_handle: usize) -> Result<i64, String> {
    let library = Arc::new(NativeLibrary { raw_handle });
    let mut next_handle = NEXT_FFI_HANDLE
        .lock()
        .map_err(|_| "FFI handle counter was poisoned by an earlier panic".to_string())?;
    let public_handle = *next_handle;
    *next_handle = (*next_handle)
        .checked_add(1)
        .ok_or_else(|| "FFI handle id limit reached".to_string())?;
    let mut libraries = FFI_LIBRARIES
        .lock()
        .map_err(|_| "FFI library table was poisoned by an earlier panic".to_string())?;
    libraries.get_or_insert_with(HashMap::new).insert(public_handle, library);
    Ok(public_handle)
}

#[cfg(any(windows, unix))]
fn get_ffi_library(public_handle: i64) -> Result<Arc<NativeLibrary>, String> {
    if public_handle <= 0 {
        return Err("invalid FFI library handle".into());
    }
    FFI_LIBRARIES
        .lock()
        .map_err(|_| "FFI library table was poisoned by an earlier panic".to_string())?
        .as_ref()
        .and_then(|libraries| libraries.get(&public_handle).cloned())
        .ok_or_else(|| "FFI library handle is invalid or has already been unloaded".into())
}

fn fill_secure_random(buffer: &mut [u8]) -> std::io::Result<()> {
    if buffer.is_empty() {
        return Ok(());
    }

    #[cfg(unix)]
    {
        std::fs::File::open("/dev/urandom")?.read_exact(buffer)
    }

    #[cfg(windows)]
    {
        use std::ffi::c_void;

        #[link(name = "bcrypt")]
        extern "system" {
            fn BCryptGenRandom(
                algorithm: *mut c_void,
                buffer: *mut u8,
                length: u32,
                flags: u32,
            ) -> i32;
        }

        let length = u32::try_from(buffer.len()).map_err(|_| {
            std::io::Error::new(std::io::ErrorKind::InvalidInput, "random buffer is too large")
        })?;
        let status = unsafe { BCryptGenRandom(std::ptr::null_mut(), buffer.as_mut_ptr(), length, 0x0000_0002) };
        if status >= 0 {
            Ok(())
        } else {
            Err(std::io::Error::new(std::io::ErrorKind::Other, format!("BCryptGenRandom failed: {status}")))
        }
    }

    #[cfg(not(any(unix, windows)))]
    {
        let _ = buffer;
        Err(std::io::Error::new(
            std::io::ErrorKind::Unsupported,
            "secure random bytes are unavailable on this platform",
        ))
    }
}

fn json_to_kiwi_value(val: serde_json::Value) -> Value {
    match val {
        serde_json::Value::Null => Value::Null,
        serde_json::Value::Bool(b) => Value::Bool(b),
        serde_json::Value::Number(n) => {
            if let Some(i) = n.as_i64() {
                Value::Int(i)
            } else if let Some(f) = n.as_f64() {
                Value::Float(f)
            } else {
                Value::Int(0)
            }
        }
        serde_json::Value::String(s) => Value::Str(s),
        serde_json::Value::Array(arr) => {
            let items: Vec<Value> = arr.into_iter().map(json_to_kiwi_value).collect();
            Value::Array(Rc::new(RefCell::new(items)))
        }
        serde_json::Value::Object(obj) => {
            let mut map = HashMap::new();
            for (k, v) in obj {
                map.insert(k, json_to_kiwi_value(v));
            }
            Value::Map(Rc::new(RefCell::new(map)))
        }
    }
}

fn kiwi_value_to_json(val: &Value) -> serde_json::Value {
    match val {
        Value::Null | Value::Void => serde_json::Value::Null,
        Value::Bool(b) => serde_json::Value::Bool(*b),
        Value::Int(i) => serde_json::Value::Number(serde_json::Number::from(*i)),
        Value::Float(f) => serde_json::Number::from_f64(*f)
            .map(serde_json::Value::Number)
            .unwrap_or(serde_json::Value::Null),
        Value::Str(s) => serde_json::Value::String(s.clone()),
        Value::Array(a) => {
            let b = a.borrow();
            let arr = b.iter().map(kiwi_value_to_json).collect();
            serde_json::Value::Array(arr)
        }
        Value::Map(m) => {
            let b = m.borrow();
            let mut obj = serde_json::Map::new();
            for (k, v) in b.iter() {
                obj.insert(k.clone(), kiwi_value_to_json(v));
            }
            serde_json::Value::Object(obj)
        }
        Value::Struct { name, fields } => {
            let mut obj = serde_json::Map::new();
            obj.insert("__struct__".to_string(), serde_json::Value::String(name.clone()));
            for (k, v) in fields {
                obj.insert(k.clone(), kiwi_value_to_json(v));
            }
            serde_json::Value::Object(obj)
        }
        Value::EnumVariant { enum_name, variant, data } => {
            let mut obj = serde_json::Map::new();
            obj.insert("__enum__".to_string(), serde_json::Value::String(enum_name.clone()));
            obj.insert("__variant__".to_string(), serde_json::Value::String(variant.clone()));
            let arr = data.iter().map(kiwi_value_to_json).collect();
            obj.insert("data".to_string(), serde_json::Value::Array(arr));
            serde_json::Value::Object(obj)
        }
        Value::Bytes(b) => {
            let arr: Vec<serde_json::Value> = b.borrow().iter().map(|&byte| serde_json::Value::from(byte as i64)).collect();
            serde_json::Value::Array(arr)
        }
        Value::Result(res) => match res {
            Ok(v) => {
                let mut obj = serde_json::Map::new();
                obj.insert("Ok".to_string(), kiwi_value_to_json(v));
                serde_json::Value::Object(obj)
            }
            Err(e) => {
                let mut obj = serde_json::Map::new();
                obj.insert("Error".to_string(), kiwi_value_to_json(e));
                serde_json::Value::Object(obj)
            }
        }
    }
}

fn toml_to_kiwi_value(val: toml::Value) -> Value {
    match val {
        toml::Value::String(s) => Value::Str(s),
        toml::Value::Integer(i) => Value::Int(i),
        toml::Value::Float(f) => Value::Float(f),
        toml::Value::Boolean(b) => Value::Bool(b),
        toml::Value::Datetime(d) => Value::Str(d.to_string()),
        toml::Value::Array(arr) => {
            let items: Vec<Value> = arr.into_iter().map(toml_to_kiwi_value).collect();
            Value::Array(Rc::new(RefCell::new(items)))
        }
        toml::Value::Table(tbl) => {
            let mut map = HashMap::new();
            for (k, v) in tbl {
                map.insert(k, toml_to_kiwi_value(v));
            }
            Value::Map(Rc::new(RefCell::new(map)))
        }
    }
}

fn kiwi_value_to_toml(val: &Value) -> toml::Value {
    match val {
        Value::Null | Value::Void => toml::Value::String("".into()),
        Value::Bool(b) => toml::Value::Boolean(*b),
        Value::Int(i) => toml::Value::Integer(*i),
        Value::Float(f) => toml::Value::Float(*f),
        Value::Str(s) => toml::Value::String(s.clone()),
        Value::Array(a) => {
            let b = a.borrow();
            let arr = b.iter().map(kiwi_value_to_toml).collect();
            toml::Value::Array(arr)
        }
        Value::Map(m) => {
            let b = m.borrow();
            let mut tbl = toml::map::Map::new();
            for (k, v) in b.iter() {
                tbl.insert(k.clone(), kiwi_value_to_toml(v));
            }
            toml::Value::Table(tbl)
        }
        other => toml::Value::String(other.to_string()),
    }
}

fn ini_parse_str(content: &str) -> Value {
    let mut root_map: HashMap<String, Value> = HashMap::new();
    let mut current_section: Option<String> = None;
    let mut section_map: HashMap<String, Value> = HashMap::new();

    for line in content.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() || trimmed.starts_with('#') || trimmed.starts_with(';') {
            continue;
        }
        if trimmed.starts_with('[') && trimmed.ends_with(']') {
            if let Some(sec) = current_section.take() {
                root_map.insert(sec, Value::Map(Rc::new(RefCell::new(section_map))));
                section_map = HashMap::new();
            }
            let sec_name = trimmed[1..trimmed.len() - 1].trim();
            current_section = Some(sec_name.to_string());
        } else if let Some((k, v)) = trimmed.split_once('=') {
            let key = k.trim().to_string();
            let mut val = v.trim();
            if (val.starts_with('"') && val.ends_with('"')) || (val.starts_with('\'') && val.ends_with('\'')) {
                if val.len() >= 2 {
                    val = &val[1..val.len() - 1];
                }
            }
            if current_section.is_some() {
                section_map.insert(key, Value::Str(val.to_string()));
            } else {
                root_map.insert(key, Value::Str(val.to_string()));
            }
        }
    }
    if let Some(sec) = current_section {
        root_map.insert(sec, Value::Map(Rc::new(RefCell::new(section_map))));
    }
    Value::Map(Rc::new(RefCell::new(root_map)))
}

fn ini_stringify_val(val: &Value) -> String {
    let mut out = String::new();
    if let Value::Map(m) = val {
        let b = m.borrow();
        for (k, v) in b.iter() {
            if !matches!(v, Value::Map(_)) {
                out.push_str(&format!("{} = {}\n", k, v.to_string().trim_matches('"')));
            }
        }
        for (sec_name, sec_val) in b.iter() {
            if let Value::Map(sec_m) = sec_val {
                if !out.is_empty() && !out.ends_with("\n\n") {
                    out.push('\n');
                }
                out.push_str(&format!("[{}]\n", sec_name));
                let sec_b = sec_m.borrow();
                for (k, v) in sec_b.iter() {
                    out.push_str(&format!("{} = {}\n", k, v.to_string().trim_matches('"')));
                }
            }
        }
    }
    out
}

fn kv_parse_str(content: &str, sep: &str) -> Value {
    let mut map: HashMap<String, Value> = HashMap::new();
    let delimiter = if sep.is_empty() { "=" } else { sep };

    for line in content.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() || trimmed.starts_with('#') {
            continue;
        }
        if let Some((k, v)) = trimmed.split_once(delimiter) {
            let key = k.trim().to_string();
            let mut val = v.trim();
            if (val.starts_with('"') && val.ends_with('"')) || (val.starts_with('\'') && val.ends_with('\'')) {
                if val.len() >= 2 {
                    val = &val[1..val.len() - 1];
                }
            }
            map.insert(key, Value::Str(val.to_string()));
        }
    }
    Value::Map(Rc::new(RefCell::new(map)))
}

fn kv_stringify_val(val: &Value, sep: &str) -> String {
    let delimiter = if sep.is_empty() { "=" } else { sep };
    let mut out = String::new();
    if let Value::Map(m) = val {
        let b = m.borrow();
        for (k, v) in b.iter() {
            let s = v.to_string();
            let clean = s.trim_matches('"');
            if clean.contains(' ') {
                out.push_str(&format!("{}{} \"{}\"\n", k, delimiter, clean));
            } else {
                out.push_str(&format!("{}{}{}\n", k, delimiter, clean));
            }
        }
    }
    out
}

fn walk_dir_recursive(path: &std::path::Path, acc: &mut Vec<Value>) {
    if let Ok(entries) = std::fs::read_dir(path) {
        for entry in entries.flatten() {
            let p = entry.path();
            acc.push(Value::Str(p.to_string_lossy().to_string().replace('\\', "/")));
            if p.is_dir() {
                walk_dir_recursive(&p, acc);
            }
        }
    }
}

fn compute_sha256(data: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(data);
    format!("{:x}", hasher.finalize())
}

fn compute_sha256_file(path: &str) -> Result<String, std::io::Error> {
    let mut file = std::fs::File::open(path)?;
    let mut hasher = Sha256::new();
    std::io::copy(&mut file, &mut hasher)?;
    Ok(format!("{:x}", hasher.finalize()))
}

fn base64_encode_str(input: &[u8]) -> Result<String, String> {
    const CHARSET: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let output_len = input
        .len()
        .checked_add(2)
        .and_then(|length| (length / 3).checked_mul(4))
        .ok_or_else(|| "base64_encode() output size overflowed".to_string())?;
    if output_len > MAX_DYNAMIC_BUFFER_BYTES {
        return Err(format!("base64_encode() output exceeds the {MAX_DYNAMIC_BUFFER_BYTES}-byte limit"));
    }
    let mut out = String::with_capacity(output_len);
    for chunk in input.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let triple = (b0 << 16) | (b1 << 8) | b2;
        out.push(CHARSET[((triple >> 18) & 0x3F) as usize] as char);
        out.push(CHARSET[((triple >> 12) & 0x3F) as usize] as char);
        if chunk.len() > 1 {
            out.push(CHARSET[((triple >> 6) & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
        if chunk.len() > 2 {
            out.push(CHARSET[(triple & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
    }
    Ok(out)
}

fn base64_decode_raw(input: &str) -> Result<Vec<u8>, String> {
    let decode_val = |b: u8| -> Option<u8> {
        match b {
            b'A'..=b'Z' => Some(b - b'A'),
            b'a'..=b'z' => Some(b - b'a' + 26),
            b'0'..=b'9' => Some(b - b'0' + 52),
            b'+' => Some(62),
            b'/' => Some(63),
            _ => None,
        }
    };

    let mut output = Vec::new();
    let mut group = [0u8; 4];
    let mut group_len = 0usize;
    let mut saw_padding = false;
    for byte in input.bytes() {
        if byte.is_ascii_whitespace() {
            continue;
        }

        if saw_padding {
            return Err("base64_decode() found data after padding".into());
        }
        if byte == b'=' {
            group[group_len] = 64;
        } else {
            if group[..group_len].contains(&64) {
                return Err("base64_decode() found invalid padding".into());
            }
            group[group_len] = decode_val(byte)
                .ok_or_else(|| "base64_decode() found a non-base64 character".to_string())?;
        }
        group_len += 1;

        if group_len == 4 {
            if group[0] == 64 || group[1] == 64 {
                return Err("base64_decode() found invalid padding".into());
            }
            let output_count = if group[2] == 64 {
                if group[3] != 64 || group[1] & 0x0F != 0 {
                    return Err("base64_decode() found invalid padding".into());
                }
                1
            } else if group[3] == 64 {
                if group[2] & 0x03 != 0 {
                    return Err("base64_decode() found invalid padding".into());
                }
                2
            } else {
                3
            };
            if output.len().checked_add(output_count).map_or(true, |length| length > MAX_DYNAMIC_BUFFER_BYTES) {
                return Err(format!("base64_decode() output exceeds the {MAX_DYNAMIC_BUFFER_BYTES}-byte limit"));
            }
            let triple = (u32::from(group[0]) << 18)
                | (u32::from(group[1]) << 12)
                | (u32::from(group[2] & 0x3F) << 6)
                | u32::from(group[3] & 0x3F);
            output.push(((triple >> 16) & 0xFF) as u8);
            if output_count >= 2 { output.push(((triple >> 8) & 0xFF) as u8); }
            if output_count == 3 { output.push((triple & 0xFF) as u8); }
            saw_padding = output_count != 3;
            group_len = 0;
        }
    }

    if group_len == 1 {
        return Err("base64_decode() input length is invalid".into());
    }
    if group_len > 1 {
        if group[..group_len].contains(&64) {
            return Err("base64_decode() found incomplete padding".into());
        }
        if group_len == 2 && group[1] & 0x0F != 0 {
            return Err("base64_decode() input has non-zero trailing bits".into());
        }
        if group_len == 3 && group[2] & 0x03 != 0 {
            return Err("base64_decode() input has non-zero trailing bits".into());
        }
        let output_count = group_len - 1;
        if output.len().checked_add(output_count).map_or(true, |length| length > MAX_DYNAMIC_BUFFER_BYTES) {
            return Err(format!("base64_decode() output exceeds the {MAX_DYNAMIC_BUFFER_BYTES}-byte limit"));
        }
        let triple = (u32::from(group[0]) << 18)
            | (u32::from(group[1]) << 12)
            | (u32::from(group.get(2).copied().unwrap_or(0)) << 6);
        output.push(((triple >> 16) & 0xFF) as u8);
        if output_count == 2 { output.push(((triple >> 8) & 0xFF) as u8); }
    }

    Ok(output)
}

fn find_python_executable() -> String {
    #[cfg(windows)]
    {
        if Command::new("python").arg("--version").output().is_ok() {
            return "python".into();
        }
        if Command::new("py").arg("--version").output().is_ok() {
            return "py".into();
        }
    }
    #[cfg(not(windows))]
    {
        if Command::new("python3").arg("--version").output().is_ok() {
            return "python3".into();
        }
        if Command::new("python").arg("--version").output().is_ok() {
            return "python".into();
        }
    }
    "python".into()
}

fn run_py_eval(expr: &str) -> Value {
    let py = find_python_executable();
    let runner = "import json, sys\ntry:\n    res = eval(sys.argv[1])\n    print('__KIWI_PY_JSON__:' + json.dumps(res, default=str))\nexcept Exception as e:\n    print('__KIWI_PY_ERR__:' + str(e))\n";
    let mut cmd = Command::new(py);
    cmd.arg("-c").arg(runner).arg(expr);
    if let Ok(output) = cmd.output() {
        let stdout = String::from_utf8_lossy(&output.stdout);
        for line in stdout.lines() {
            if let Some(rest) = line.strip_prefix("__KIWI_PY_JSON__:") {
                if let Ok(jval) = serde_json::from_str::<serde_json::Value>(rest) {
                    return json_to_kiwi_value(jval);
                }
            }
        }
    }
    Value::Null
}

fn run_py_exec(code: &str) -> Value {
    let py = find_python_executable();
    let mut cmd = Command::new(py);
    cmd.stdin(std::process::Stdio::piped());
    cmd.stdout(std::process::Stdio::piped());
    cmd.stderr(std::process::Stdio::piped());
    let mut out_map = HashMap::new();
    if let Ok(mut child) = cmd.spawn() {
        use std::io::Write;
        if let Some(mut stdin) = child.stdin.take() {
            let _ = stdin.write_all(code.as_bytes());
        }
        if let Ok(output) = child.wait_with_output() {
            out_map.insert("stdout".to_string(), Value::Str(String::from_utf8_lossy(&output.stdout).to_string()));
            out_map.insert("stderr".to_string(), Value::Str(String::from_utf8_lossy(&output.stderr).to_string()));
            out_map.insert("code".to_string(), Value::Int(output.status.code().unwrap_or(-1) as i64));
            out_map.insert("success".to_string(), Value::Bool(output.status.success()));
            return Value::Map(Rc::new(RefCell::new(out_map)));
        }
    }
    out_map.insert("stdout".to_string(), Value::Str("".into()));
    out_map.insert("stderr".to_string(), Value::Str("Failed to launch python".into()));
    out_map.insert("code".to_string(), Value::Int(-1));
    out_map.insert("success".to_string(), Value::Bool(false));
    Value::Map(Rc::new(RefCell::new(out_map)))
}

fn run_py_call(module: &str, function: &str, args_val: &Value) -> Value {
    let py = find_python_executable();
    let runner = "import json, sys, importlib\ntry:\n    m = importlib.import_module(sys.argv[1])\n    f = getattr(m, sys.argv[2])\n    args = json.loads(sys.argv[3])\n    if isinstance(args, list):\n        res = f(*args)\n    elif isinstance(args, dict):\n        res = f(**args)\n    else:\n        res = f(args)\n    print('__KIWI_PY_JSON__:' + json.dumps(res, default=str))\nexcept Exception as e:\n    print('__KIWI_PY_ERR__:' + str(e))\n";
    let args_json = serde_json::to_string(&kiwi_value_to_json(args_val)).unwrap_or_else(|_| "[]".into());
    let mut cmd = Command::new(py);
    cmd.arg("-c").arg(runner).arg(module).arg(function).arg(&args_json);
    if let Ok(output) = cmd.output() {
        let stdout = String::from_utf8_lossy(&output.stdout);
        for line in stdout.lines() {
            if let Some(rest) = line.strip_prefix("__KIWI_PY_JSON__:") {
                if let Ok(jval) = serde_json::from_str::<serde_json::Value>(rest) {
                    return json_to_kiwi_value(jval);
                }
            }
        }
    }
    Value::Null
}

fn run_unity_load_bundle(bundle_path: &str) -> Value {
    let py = find_python_executable();
    let runner = "import json, sys, os\npath = sys.argv[1]\ntry:\n    import UnityPy\n    env = UnityPy.load(path)\n    assets = []\n    for obj in env.objects:\n        info = {'path_id': getattr(obj, 'path_id', 0), 'type': getattr(obj.type, 'name', str(obj.type)), 'byte_size': getattr(obj, 'byte_size', 0)}\n        try:\n            data = obj.read()\n            if hasattr(data, 'name') and data.name:\n                info['name'] = data.name\n        except Exception:\n            pass\n        assets.append(info)\n    out = {'bundle': os.path.basename(path), 'total_objects': len(env.objects), 'assets': assets, 'success': True}\n    print('__KIWI_PY_JSON__:' + json.dumps(out))\nexcept Exception as e:\n    print('__KIWI_PY_JSON__:' + json.dumps({'error': str(e), 'success': False, 'assets': []}))\n";
    let mut cmd = Command::new(py);
    cmd.arg("-c").arg(runner).arg(bundle_path);
    if let Ok(output) = cmd.output() {
        let stdout = String::from_utf8_lossy(&output.stdout);
        for line in stdout.lines() {
            if let Some(rest) = line.strip_prefix("__KIWI_PY_JSON__:") {
                if let Ok(jval) = serde_json::from_str::<serde_json::Value>(rest) {
                    return json_to_kiwi_value(jval);
                }
            }
        }
    }
    Value::Null
}

fn run_unity_extract_assets(bundle_path: &str, output_dir: &str) -> Value {
    let py = find_python_executable();
    let runner = "import json, sys, os\npath = sys.argv[1]\nout_dir = sys.argv[2]\nos.makedirs(out_dir, exist_ok=True)\nextracted = []\ntry:\n    import UnityPy\n    env = UnityPy.load(path)\n    for obj in env.objects:\n        try:\n            data = obj.read()\n            name = getattr(data, 'name', f'{obj.type}_{obj.path_id}') or f'{obj.type}_{obj.path_id}'\n            t_name = getattr(obj.type, 'name', str(obj.type))\n            if t_name == 'Texture2D' and hasattr(data, 'image'):\n                dest = os.path.join(out_dir, f'{name}.png')\n                data.image.save(dest)\n                extracted.append(dest.replace('\\\\', '/'))\n            elif t_name == 'TextAsset' and hasattr(data, 'text'):\n                dest = os.path.join(out_dir, f'{name}.txt')\n                with open(dest, 'w', encoding='utf-8', errors='ignore') as f:\n                    f.write(data.text)\n                extracted.append(dest.replace('\\\\', '/'))\n            elif hasattr(data, 'script') and data.script:\n                dest = os.path.join(out_dir, f'{name}.bin')\n                with open(dest, 'wb') as f:\n                    f.write(bytes(data.script))\n                extracted.append(dest.replace('\\\\', '/'))\n        except Exception:\n            pass\n    print('__KIWI_PY_JSON__:' + json.dumps(extracted))\nexcept Exception as e:\n    print('__KIWI_PY_JSON__:' + json.dumps([]))\n";
    let mut cmd = Command::new(py);
    cmd.arg("-c").arg(runner).arg(bundle_path).arg(output_dir);
    if let Ok(output) = cmd.output() {
        let stdout = String::from_utf8_lossy(&output.stdout);
        for line in stdout.lines() {
            if let Some(rest) = line.strip_prefix("__KIWI_PY_JSON__:") {
                if let Ok(jval) = serde_json::from_str::<serde_json::Value>(rest) {
                    return json_to_kiwi_value(jval);
                }
            }
        }
    }
    Value::Array(Rc::new(RefCell::new(Vec::new())))
}

fn get_vec_floats(v: &Value) -> Vec<f64> {
    match v {
        Value::Array(a) => a.borrow().iter().map(|item| match item {
            Value::Float(f) => *f,
            Value::Int(i) => *i as f64,
            _ => 0.0,
        }).collect(),
        _ => Vec::new(),
    }
}

#[cfg(windows)]
#[link(name = "kernel32")]
extern "system" {
    fn LoadLibraryW(lpLibFileName: *const u16) -> *mut std::ffi::c_void;
    fn GetProcAddress(hModule: *mut std::ffi::c_void, lpProcName: *const std::ffi::c_char) -> *mut std::ffi::c_void;
    fn FreeLibrary(hModule: *mut std::ffi::c_void) -> i32;
}

#[cfg(unix)]
#[cfg_attr(not(target_os = "macos"), link(name = "dl"))]
extern "C" {
    fn dlopen(filename: *const std::ffi::c_char, flags: i32) -> *mut std::ffi::c_void;
    fn dlsym(handle: *mut std::ffi::c_void, symbol: *const std::ffi::c_char) -> *mut std::ffi::c_void;
    fn dlclose(handle: *mut std::ffi::c_void) -> i32;
    fn dlerror() -> *const std::ffi::c_char;
}

#[derive(Debug, Clone, PartialEq)]
pub enum Value {
    Int(i64),
    Float(f64),
    Bool(bool),
    Str(String),
    Array(Rc<RefCell<Vec<Value>>>),
    Map(Rc<RefCell<HashMap<String, Value>>>),
    Struct {
        name: String,
        fields: HashMap<String, Value>,
    },
    EnumVariant {
        enum_name: String,
        variant: String,
        data: Vec<Value>,
    },
    Bytes(Rc<RefCell<Vec<u8>>>),
    Result(Result<Box<Value>, Box<Value>>),
    Void,
    Null,
}

impl fmt::Display for Value {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Value::Int(i) => write!(f, "{}", i),
            Value::Float(fl) => write!(f, "{}", fl),
            Value::Bool(b) => write!(f, "{}", b),
            Value::Str(s) => write!(f, "{}", s),
            Value::Void => write!(f, "void"),
            Value::Null => write!(f, "null"),
            Value::Array(items) => {
                write!(f, "[")?;
                let b = items.borrow();
                for (i, it) in b.iter().enumerate() {
                    if i > 0 {
                        write!(f, ", ")?;
                    }
                    write!(f, "{}", it)?;
                }
                write!(f, "]")
            }
            Value::Map(entries) => {
                write!(f, "{{ ")?;
                let b = entries.borrow();
                let mut first = true;
                for (k, v) in b.iter() {
                    if !first {
                        write!(f, ", ")?;
                    }
                    write!(f, "\"{}\": {}", k, v)?;
                    first = false;
                }
                write!(f, " }}")
            }
            Value::Struct { name, fields } => {
                write!(f, "{} {{ ", name)?;
                let mut first = true;
                for (k, v) in fields {
                    if !first {
                        write!(f, ", ")?;
                    }
                    write!(f, "{}: {}", k, v)?;
                    first = false;
                }
                write!(f, " }}")
            }
            Value::EnumVariant { enum_name, variant, data } => {
                if data.is_empty() {
                    write!(f, "{}::{}", enum_name, variant)
                } else {
                    write!(f, "{}::{}(", enum_name, variant)?;
                    for (i, d) in data.iter().enumerate() {
                        if i > 0 { write!(f, ", ")?; }
                        write!(f, "{}", d)?;
                    }
                    write!(f, ")")
                }
            }
            Value::Bytes(b) => {
                let bytes = b.borrow();
                write!(f, "Bytes(len={}, [", bytes.len())?;
                for (i, byte) in bytes.iter().take(8).enumerate() {
                    if i > 0 { write!(f, ", ")?; }
                    write!(f, "{:#04x}", byte)?;
                }
                if bytes.len() > 8 { write!(f, ", ...")?; }
                write!(f, "])")
            }
            Value::Result(res) => match res {
                Ok(v) => write!(f, "Ok({})", v),
                Err(e) => write!(f, "Error({})", e),
            },
        }
    }
}

#[derive(Debug)]
pub enum ControlFlow {
    Return(Value),
    Error(RuntimeError),
}

const ERROR_PROPAGATION_MARKER: &str = "\0kiwi-error-propagation";

#[derive(Debug, Clone)]
pub struct RuntimeError {
    pub message: String,
    pub span: Span,
}

impl fmt::Display for RuntimeError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "Runtime error: {} (line {}, column {})", self.message, self.span.line, self.span.col)
    }
}

struct KiwiGameWindow {
    window: minifb::Window,
    framebuffer: Vec<u32>,
    width: usize,
    height: usize,
    last_frame: std::time::Instant,
    delta_seconds: f64,
    mouse_down: [bool; 3],
    mouse_pressed: [bool; 3],
}

struct KiwiGameTexture {
    width: usize,
    height: usize,
    pixels: Vec<u32>,
}

thread_local! {
    // minifb windows are intentionally !Send/!Sync and must stay on the
    // thread that created them, so the registry is thread-local as well.
    static GAME_WINDOWS: RefCell<Option<HashMap<i64, KiwiGameWindow>>> = RefCell::new(None);
    static NEXT_GAME_HANDLE: Cell<i64> = Cell::new(1);
    static GAME_TEXTURES: RefCell<Option<HashMap<i64, std::sync::Arc<KiwiGameTexture>>>> = RefCell::new(None);
    static NEXT_GAME_TEXTURE_HANDLE: Cell<i64> = Cell::new(1);
}

fn game_error(message: impl Into<String>, span: Span) -> RuntimeError {
    RuntimeError { message: message.into(), span }
}

fn next_game_handle(span: Span) -> Result<i64, RuntimeError> {
    NEXT_GAME_HANDLE.with(|counter| {
        let current = counter.get();
        let next = current.checked_add(1).ok_or_else(|| game_error("game window handle limit reached", span))?;
        counter.set(next);
        Ok(current)
    })
}

fn with_game_windows<T>(
    span: Span,
    action: impl FnOnce(&mut HashMap<i64, KiwiGameWindow>) -> Result<T, RuntimeError>,
) -> Result<T, RuntimeError> {
    GAME_WINDOWS.with(|windows| {
        let mut windows = windows
            .try_borrow_mut()
            .map_err(|_| game_error("game window registry is already in use", span))?;
        action(windows.get_or_insert_with(HashMap::new))
    })
}

fn with_game_window<T>(
    handle: i64,
    span: Span,
    action: impl FnOnce(&mut KiwiGameWindow) -> Result<T, RuntimeError>,
) -> Result<T, RuntimeError> {
    with_game_windows(span, |windows| {
        let window = windows
            .get_mut(&handle)
            .ok_or_else(|| game_error(format!("unknown game window handle {handle}"), span))?;
        action(window)
    })
}

fn next_game_texture_handle(span: Span) -> Result<i64, RuntimeError> {
    NEXT_GAME_TEXTURE_HANDLE.with(|counter| {
        let current = counter.get();
        let next = current.checked_add(1).ok_or_else(|| game_error("game texture handle limit reached", span))?;
        counter.set(next);
        Ok(current)
    })
}

fn with_game_textures<T>(
    span: Span,
    action: impl FnOnce(&mut HashMap<i64, std::sync::Arc<KiwiGameTexture>>) -> Result<T, RuntimeError>,
) -> Result<T, RuntimeError> {
    GAME_TEXTURES.with(|textures| {
        let mut textures = textures
            .try_borrow_mut()
            .map_err(|_| game_error("game texture registry is already in use", span))?;
        action(textures.get_or_insert_with(HashMap::new))
    })
}

fn load_game_texture(path: &str, span: Span) -> Result<i64, RuntimeError> {
    let mut reader = image::io::Reader::open(path)
        .map_err(|error| game_error(format!("could not open game texture '{path}': {error}"), span))?
        .with_guessed_format()
        .map_err(|error| game_error(format!("could not identify game texture '{path}': {error}"), span))?;
    let mut limits = image::io::Limits::default();
    limits.max_image_width = Some(4096);
    limits.max_image_height = Some(4096);
    limits.max_alloc = Some(64 * 1024 * 1024);
    reader.limits(limits);
    let decoded = reader
        .decode()
        .map_err(|error| game_error(format!("could not decode game texture '{path}': {error}"), span))?;
    let (width, height) = (decoded.width() as usize, decoded.height() as usize);
    let pixel_count = width.checked_mul(height).ok_or_else(|| game_error("game texture dimensions overflowed", span))?;
    if width == 0 || height == 0 || pixel_count > MAX_GAME_PIXELS {
        return Err(game_error(format!("game texture exceeds the {MAX_GAME_PIXELS}-pixel limit"), span));
    }
    let rgba = decoded.to_rgba8();
    let pixels = rgba.pixels().map(|pixel| {
        (u32::from(pixel[3]) << 24) | (u32::from(pixel[0]) << 16) | (u32::from(pixel[1]) << 8) | u32::from(pixel[2])
    }).collect::<Vec<_>>();
    let handle = next_game_texture_handle(span)?;
    with_game_textures(span, |textures| {
        let total_pixels = textures.values().try_fold(pixel_count, |total, texture| total.checked_add(texture.pixels.len()))
            .ok_or_else(|| game_error("game texture memory size overflowed", span))?;
        if textures.len() >= MAX_GAME_TEXTURES {
            return Err(game_error(format!("at most {MAX_GAME_TEXTURES} game textures may be loaded"), span));
        }
        if total_pixels > MAX_GAME_TEXTURE_PIXELS_TOTAL {
            return Err(game_error(format!("loaded game textures exceed the {MAX_GAME_TEXTURE_PIXELS_TOTAL}-pixel memory limit"), span));
        }
        textures.insert(handle, std::sync::Arc::new(KiwiGameTexture { width, height, pixels }));
        Ok(())
    })?;
    Ok(handle)
}

fn game_blit_texture_region(
    window: &mut KiwiGameWindow,
    texture: &KiwiGameTexture,
    source_x: usize,
    source_y: usize,
    source_width: usize,
    source_height: usize,
    x: i64,
    y: i64,
    dest_width: i64,
    dest_height: i64,
) {
    if dest_width <= 0 || dest_height <= 0 { return; }
    let left = x.max(0).min(window.width as i64);
    let top = y.max(0).min(window.height as i64);
    let right = x.saturating_add(dest_width).max(0).min(window.width as i64);
    let bottom = y.saturating_add(dest_height).max(0).min(window.height as i64);
    if left >= right || top >= bottom { return; }

    for dest_y in top..bottom {
        let relative_y = i128::from(dest_y) - i128::from(y);
        let pixel_y = source_y + (relative_y * source_height as i128 / i128::from(dest_height)) as usize;
        for dest_x in left..right {
            let relative_x = i128::from(dest_x) - i128::from(x);
            let pixel_x = source_x + (relative_x * source_width as i128 / i128::from(dest_width)) as usize;
            let source = texture.pixels[pixel_y * texture.width + pixel_x];
            let alpha = (source >> 24) & 255;
            if alpha == 0 { continue; }
            let index = dest_y as usize * window.width + dest_x as usize;
            if alpha == 255 {
                window.framebuffer[index] = source & 0x00ff_ffff;
            } else {
                let inverse = 255 - alpha;
                let destination = window.framebuffer[index];
                let red = ((((source >> 16) & 255) * alpha + ((destination >> 16) & 255) * inverse + 127) / 255) & 255;
                let green = ((((source >> 8) & 255) * alpha + ((destination >> 8) & 255) * inverse + 127) / 255) & 255;
                let blue = (( (source & 255) * alpha + (destination & 255) * inverse + 127) / 255) & 255;
                window.framebuffer[index] = (red << 16) | (green << 8) | blue;
            }
        }
    }
}

fn game_glyph_rows(character: char) -> [u8; 7] {
    let c = if character.is_ascii() { character.to_ascii_uppercase() } else { '?' };
    match c {
        'A' => [14, 17, 17, 31, 17, 17, 17], 'B' => [30, 17, 17, 30, 17, 17, 30],
        'C' => [14, 17, 16, 16, 16, 17, 14], 'D' => [30, 17, 17, 17, 17, 17, 30],
        'E' => [31, 16, 16, 30, 16, 16, 31], 'F' => [31, 16, 16, 30, 16, 16, 16],
        'G' => [14, 17, 16, 23, 17, 17, 15], 'H' => [17, 17, 17, 31, 17, 17, 17],
        'I' => [31, 4, 4, 4, 4, 4, 31], 'J' => [7, 2, 2, 2, 18, 18, 12],
        'K' => [17, 18, 20, 24, 20, 18, 17], 'L' => [16, 16, 16, 16, 16, 16, 31],
        'M' => [17, 27, 21, 21, 17, 17, 17], 'N' => [17, 25, 25, 21, 19, 19, 17],
        'O' => [14, 17, 17, 17, 17, 17, 14], 'P' => [30, 17, 17, 30, 16, 16, 16],
        'Q' => [14, 17, 17, 17, 21, 18, 13], 'R' => [30, 17, 17, 30, 20, 18, 17],
        'S' => [15, 16, 16, 14, 1, 1, 30], 'T' => [31, 4, 4, 4, 4, 4, 4],
        'U' => [17, 17, 17, 17, 17, 17, 14], 'V' => [17, 17, 17, 17, 17, 10, 4],
        'W' => [17, 17, 17, 21, 21, 21, 10], 'X' => [17, 17, 10, 4, 10, 17, 17],
        'Y' => [17, 17, 10, 4, 4, 4, 4], 'Z' => [31, 1, 2, 4, 8, 16, 31],
        '0' => [14, 17, 19, 21, 25, 17, 14], '1' => [4, 12, 4, 4, 4, 4, 14],
        '2' => [14, 17, 1, 2, 4, 8, 31], '3' => [30, 1, 1, 14, 1, 1, 30],
        '4' => [2, 6, 10, 18, 31, 2, 2], '5' => [31, 16, 16, 30, 1, 1, 30],
        '6' => [14, 16, 16, 30, 17, 17, 14], '7' => [31, 1, 2, 4, 8, 8, 8],
        '8' => [14, 17, 17, 14, 17, 17, 14], '9' => [14, 17, 17, 15, 1, 1, 14],
        ':' => [0, 4, 4, 0, 4, 4, 0], '.' => [0, 0, 0, 0, 0, 4, 4],
        '-' => [0, 0, 0, 31, 0, 0, 0], '+' => [0, 4, 4, 31, 4, 4, 0],
        '/' => [1, 2, 2, 4, 8, 8, 16], '?' => [14, 17, 1, 2, 4, 0, 4],
        '!' => [4, 4, 4, 4, 4, 0, 4], '_' => [0, 0, 0, 0, 0, 0, 31],
        ' ' => [0, 0, 0, 0, 0, 0, 0],
        _ => [14, 17, 1, 2, 4, 0, 4],
    }
}

fn game_integer_arg(args: &[Value], index: usize, name: &str, span: Span) -> Result<i64, RuntimeError> {
    match args.get(index) {
        Some(Value::Int(value)) => Ok(*value),
        Some(Value::Float(value)) if value.is_finite() && *value >= i64::MIN as f64 && *value <= i64::MAX as f64 => {
            Ok(value.trunc() as i64)
        }
        _ => Err(game_error(format!("{name} must be a finite number"), span)),
    }
}

fn game_number_arg(args: &[Value], index: usize, name: &str, span: Span) -> Result<f64, RuntimeError> {
    match args.get(index) {
        Some(Value::Int(value)) => Ok(*value as f64),
        Some(Value::Float(value)) if value.is_finite() => Ok(*value),
        _ => Err(game_error(format!("{name} must be a finite number"), span)),
    }
}

fn game_handle_arg(args: &[Value], span: Span) -> Result<i64, RuntimeError> {
    match args.first() {
        Some(Value::Int(handle)) => Ok(*handle),
        _ => Err(game_error("game window handle must be an integer", span)),
    }
}

fn game_string_arg<'a>(args: &'a [Value], index: usize, name: &str, span: Span) -> Result<&'a str, RuntimeError> {
    match args.get(index) {
        Some(Value::Str(value)) => Ok(value),
        _ => Err(game_error(format!("{name} must be a string"), span)),
    }
}

fn game_color_arg(args: &[Value], index: usize, span: Span) -> Result<u32, RuntimeError> {
    let color = game_integer_arg(args, index, "color", span)?;
    u32::try_from(color)
        .ok()
        .filter(|value| *value <= 0x00ff_ffff)
        .ok_or_else(|| game_error("color must be an RGB integer from 0x000000 to 0xFFFFFF", span))
}

fn game_key_from_name(name: &str) -> Option<minifb::Key> {
    Some(match name.to_ascii_uppercase().as_str() {
        "A" => minifb::Key::A, "B" => minifb::Key::B, "C" => minifb::Key::C,
        "D" => minifb::Key::D, "E" => minifb::Key::E, "F" => minifb::Key::F,
        "G" => minifb::Key::G, "H" => minifb::Key::H, "I" => minifb::Key::I,
        "J" => minifb::Key::J, "K" => minifb::Key::K, "L" => minifb::Key::L,
        "M" => minifb::Key::M, "N" => minifb::Key::N, "O" => minifb::Key::O,
        "P" => minifb::Key::P, "Q" => minifb::Key::Q, "R" => minifb::Key::R,
        "S" => minifb::Key::S, "T" => minifb::Key::T, "U" => minifb::Key::U,
        "V" => minifb::Key::V, "W" => minifb::Key::W, "X" => minifb::Key::X,
        "Y" => minifb::Key::Y, "Z" => minifb::Key::Z,
        "0" => minifb::Key::Key0, "1" => minifb::Key::Key1, "2" => minifb::Key::Key2,
        "3" => minifb::Key::Key3, "4" => minifb::Key::Key4, "5" => minifb::Key::Key5,
        "6" => minifb::Key::Key6, "7" => minifb::Key::Key7, "8" => minifb::Key::Key8,
        "9" => minifb::Key::Key9,
        "LEFT" | "ARROW_LEFT" => minifb::Key::Left,
        "RIGHT" | "ARROW_RIGHT" => minifb::Key::Right,
        "UP" | "ARROW_UP" => minifb::Key::Up,
        "DOWN" | "ARROW_DOWN" => minifb::Key::Down,
        "SPACE" => minifb::Key::Space,
        "ENTER" => minifb::Key::Enter,
        "ESCAPE" | "ESC" => minifb::Key::Escape,
        "TAB" => minifb::Key::Tab,
        "SHIFT" => minifb::Key::LeftShift,
        "CTRL" | "CONTROL" => minifb::Key::LeftCtrl,
        "BACKSPACE" => minifb::Key::Backspace,
        _ => return None,
    })
}

fn game_mouse_button_from_name(name: &str) -> Option<minifb::MouseButton> {
    match name.to_ascii_lowercase().as_str() {
        "left" => Some(minifb::MouseButton::Left),
        "right" => Some(minifb::MouseButton::Right),
        "middle" => Some(minifb::MouseButton::Middle),
        _ => None,
    }
}

fn game_fill_rect(window: &mut KiwiGameWindow, x: i64, y: i64, width: i64, height: i64, color: u32) {
    if width <= 0 || height <= 0 { return; }
    let left = x.max(0).min(window.width as i64);
    let top = y.max(0).min(window.height as i64);
    let right = x.saturating_add(width).max(0).min(window.width as i64);
    let bottom = y.saturating_add(height).max(0).min(window.height as i64);
    if left >= right || top >= bottom { return; }
    for row in top as usize..bottom as usize {
        let start = row * window.width + left as usize;
        let end = row * window.width + right as usize;
        window.framebuffer[start..end].fill(color);
    }
}

fn game_draw_line(window: &mut KiwiGameWindow, x0: i64, y0: i64, x1: i64, y1: i64, color: u32) {
    // Clip with Liang-Barsky before rasterizing so even huge, off-screen lines
    // take at most one pass over the visible edge of the framebuffer.
    let (x0, y0, x1, y1) = (x0 as f64, y0 as f64, x1 as f64, y1 as f64);
    let dx = x1 - x0;
    let dy = y1 - y0;
    let bounds = [
        (-dx, x0),
        (dx, window.width.saturating_sub(1) as f64 - x0),
        (-dy, y0),
        (dy, window.height.saturating_sub(1) as f64 - y0),
    ];
    let (mut t_min, mut t_max): (f64, f64) = (0.0, 1.0);
    for (p, q) in bounds {
        if p == 0.0 {
            if q < 0.0 { return; }
            continue;
        }
        let t = q / p;
        if p < 0.0 {
            if t > t_max { return; }
            t_min = t_min.max(t);
        } else {
            if t < t_min { return; }
            t_max = t_max.min(t);
        }
    }
    let start_x = x0;
    let start_y = y0;
    let mut x0 = (start_x + t_min * dx).round().clamp(0.0, window.width.saturating_sub(1) as f64) as i64;
    let mut y0 = (start_y + t_min * dy).round().clamp(0.0, window.height.saturating_sub(1) as f64) as i64;
    let x1 = (start_x + t_max * dx).round().clamp(0.0, window.width.saturating_sub(1) as f64) as i64;
    let y1 = (start_y + t_max * dy).round().clamp(0.0, window.height.saturating_sub(1) as f64) as i64;
    let delta_x = (x1 - x0).abs();
    let step_x = if x0 < x1 { 1 } else { -1 };
    let delta_y = -(y1 - y0).abs();
    let step_y = if y0 < y1 { 1 } else { -1 };
    let mut error = delta_x + delta_y;
    loop {
        let index = y0 as usize * window.width + x0 as usize;
        window.framebuffer[index] = color;
        if x0 == x1 && y0 == y1 { break; }
        let doubled_error = error * 2;
        if doubled_error >= delta_y {
            error += delta_y;
            x0 += step_x;
        }
        if doubled_error <= delta_x {
            error += delta_x;
            y0 += step_y;
        }
    }
}

fn require_game_arity(name: &str, args: &[Value], expected: usize, span: Span) -> Result<(), RuntimeError> {
    if args.len() == expected {
        Ok(())
    } else {
        Err(game_error(format!("{name}() expects {expected} arguments, received {}", args.len()), span))
    }
}

fn eval_game_collision_builtin(name: &str, args: &[Value], span: Span) -> Option<Result<Value, RuntimeError>> {
    match name {
        "circle_intersect" => Some((|| {
            require_game_arity(name, args, 6, span)?;
            let x1 = game_number_arg(args, 0, "x1", span)?;
            let y1 = game_number_arg(args, 1, "y1", span)?;
            let radius1 = game_number_arg(args, 2, "radius1", span)?;
            let x2 = game_number_arg(args, 3, "x2", span)?;
            let y2 = game_number_arg(args, 4, "y2", span)?;
            let radius2 = game_number_arg(args, 5, "radius2", span)?;
            if radius1 < 0.0 || radius2 < 0.0 {
                return Err(game_error("circle radii must be non-negative", span));
            }
            // Normalize first to avoid overflow when squaring large coordinates.
            let scale = [x1.abs(), y1.abs(), x2.abs(), y2.abs(), radius1, radius2]
                .into_iter()
                .fold(0.0_f64, f64::max);
            let intersects = if scale == 0.0 {
                true
            } else {
                let dx = x1 / scale - x2 / scale;
                let dy = y1 / scale - y2 / scale;
                dx.hypot(dy) <= radius1 / scale + radius2 / scale
            };
            Ok(Value::Bool(intersects))
        })()),
        "rect_intersect" => Some((|| {
            require_game_arity(name, args, 8, span)?;
            let x1 = game_number_arg(args, 0, "x1", span)?;
            let y1 = game_number_arg(args, 1, "y1", span)?;
            let width1 = game_number_arg(args, 2, "width1", span)?;
            let height1 = game_number_arg(args, 3, "height1", span)?;
            let x2 = game_number_arg(args, 4, "x2", span)?;
            let y2 = game_number_arg(args, 5, "y2", span)?;
            let width2 = game_number_arg(args, 6, "width2", span)?;
            let height2 = game_number_arg(args, 7, "height2", span)?;
            if width1 < 0.0 || height1 < 0.0 || width2 < 0.0 || height2 < 0.0 {
                return Err(game_error("rectangle dimensions must be non-negative", span));
            }
            Ok(Value::Bool(
                x1 <= x2 + width2 && x2 <= x1 + width1
                    && y1 <= y2 + height2 && y2 <= y1 + height1,
            ))
        })()),
        "point_in_rect" => Some((|| {
            require_game_arity(name, args, 6, span)?;
            let point_x = game_number_arg(args, 0, "point_x", span)?;
            let point_y = game_number_arg(args, 1, "point_y", span)?;
            let x = game_number_arg(args, 2, "x", span)?;
            let y = game_number_arg(args, 3, "y", span)?;
            let width = game_number_arg(args, 4, "width", span)?;
            let height = game_number_arg(args, 5, "height", span)?;
            if width < 0.0 || height < 0.0 {
                return Err(game_error("rectangle dimensions must be non-negative", span));
            }
            Ok(Value::Bool(point_x >= x && point_x <= x + width && point_y >= y && point_y <= y + height))
        })()),
        _ => None,
    }
}

fn eval_game_builtin(name: &str, args: &[Value], span: Span) -> Option<Result<Value, RuntimeError>> {
    if let Some(result) = eval_game_collision_builtin(name, args, span) {
        return Some(result);
    }
    match name {
        "game_window" => Some((|| {
            require_game_arity(name, args, 3, span)?;
            let title = game_string_arg(args, 0, "title", span)?;
            let width = match args.get(1) { Some(Value::Int(value)) => *value, _ => return Err(game_error("window width must be an integer", span)) };
            let height = match args.get(2) { Some(Value::Int(value)) => *value, _ => return Err(game_error("window height must be an integer", span)) };
            if width <= 0 || height <= 0 || width > 4096 || height > 4096 {
                return Err(game_error("window dimensions must each be between 1 and 4096 pixels", span));
            }
            let width = usize::try_from(width).map_err(|_| game_error("window width is out of range", span))?;
            let height = usize::try_from(height).map_err(|_| game_error("window height is out of range", span))?;
            let pixel_count = width.checked_mul(height).ok_or_else(|| game_error("window framebuffer size overflowed", span))?;
            if pixel_count > MAX_GAME_PIXELS {
                return Err(game_error(format!("window framebuffer exceeds the {MAX_GAME_PIXELS}-pixel limit"), span));
            }
            let mut window = minifb::Window::new(title, width, height, minifb::WindowOptions::default())
                .map_err(|error| game_error(format!("could not create game window: {error}"), span))?;
            window.set_target_fps(60);
            let handle = next_game_handle(span)?;
            with_game_windows(span, |windows| {
                if windows.len() >= MAX_GAME_WINDOWS {
                    return Err(game_error(format!("at most {MAX_GAME_WINDOWS} game windows may be open"), span));
                }
                windows.insert(handle, KiwiGameWindow {
                    window,
                    framebuffer: vec![0; pixel_count],
                    width,
                    height,
                    last_frame: std::time::Instant::now(),
                    delta_seconds: 0.0,
                    mouse_down: [false; 3],
                    mouse_pressed: [false; 3],
                });
                Ok(Value::Int(handle))
            })
        })()),
        "game_window_width" | "game_window_height" => Some((|| {
            require_game_arity(name, args, 1, span)?;
            let handle = game_handle_arg(args, span)?;
            with_game_window(handle, span, |window| {
                let size = if name == "game_window_width" { window.width } else { window.height };
                Ok(Value::Int(size as i64))
            })
        })()),
        "game_set_target_fps" => Some((|| {
            require_game_arity(name, args, 2, span)?;
            let handle = game_handle_arg(args, span)?;
            let fps = game_integer_arg(args, 1, "fps", span)?;
            if !(1..=240).contains(&fps) {
                return Err(game_error("target FPS must be between 1 and 240", span));
            }
            with_game_window(handle, span, |window| {
                window.window.set_target_fps(fps as usize);
                Ok(Value::Void)
            })
        })()),
        "game_clear" => Some((|| {
            require_game_arity(name, args, 2, span)?;
            let handle = game_handle_arg(args, span)?;
            let color = game_color_arg(args, 1, span)?;
            with_game_window(handle, span, |window| {
                window.framebuffer.fill(color);
                Ok(Value::Void)
            })
        })()),
        "game_set_title" => Some((|| {
            require_game_arity(name, args, 2, span)?;
            let handle = game_handle_arg(args, span)?;
            let title = game_string_arg(args, 1, "title", span)?;
            with_game_window(handle, span, |window| {
                window.window.set_title(title);
                Ok(Value::Void)
            })
        })()),
        "game_draw_text" => Some((|| {
            require_game_arity(name, args, 6, span)?;
            let handle = game_handle_arg(args, span)?;
            let text = game_string_arg(args, 1, "text", span)?;
            if text.len() > 1024 {
                return Err(game_error("game_draw_text() is limited to 1024 UTF-8 bytes per call", span));
            }
            let x = game_integer_arg(args, 2, "x", span)?;
            let y = game_integer_arg(args, 3, "y", span)?;
            let color = game_color_arg(args, 4, span)?;
            let scale = game_integer_arg(args, 5, "scale", span)?;
            if !(1..=8).contains(&scale) {
                return Err(game_error("game_draw_text() scale must be between 1 and 8", span));
            }
            with_game_window(handle, span, |window| {
                for (character_index, character) in text.chars().enumerate() {
                    let offset = i64::try_from(character_index).unwrap_or(i64::MAX).saturating_mul(6 * scale);
                    let origin_x = x.saturating_add(offset);
                    let rows = game_glyph_rows(character);
                    for (row, pattern) in rows.iter().enumerate() {
                        for column in 0..5 {
                            if *pattern & (1 << (4 - column)) != 0 {
                                game_fill_rect(window, origin_x.saturating_add(column * scale), y.saturating_add(row as i64 * scale), scale, scale, color);
                            }
                        }
                    }
                }
                Ok(Value::Void)
            })
        })()),
        "game_load_texture" => Some((|| {
            require_game_arity(name, args, 1, span)?;
            let path = game_string_arg(args, 0, "path", span)?;
            Ok(Value::Int(load_game_texture(path, span)?))
        })()),
        "game_texture_width" | "game_texture_height" => Some((|| {
            require_game_arity(name, args, 1, span)?;
            let handle = game_handle_arg(args, span)?;
            with_game_textures(span, |textures| {
                let texture = textures.get(&handle)
                    .ok_or_else(|| game_error(format!("unknown game texture handle {handle}"), span))?;
                let size = if name == "game_texture_width" { texture.width } else { texture.height };
                Ok(Value::Int(size as i64))
            })
        })()),
        "game_texture_free" => Some((|| {
            require_game_arity(name, args, 1, span)?;
            let handle = game_handle_arg(args, span)?;
            with_game_textures(span, |textures| Ok(Value::Bool(textures.remove(&handle).is_some())))
        })()),
        "game_draw_texture" | "game_draw_texture_scaled" | "game_draw_texture_region" => Some((|| {
            let region = name == "game_draw_texture_region";
            let scaled = name == "game_draw_texture_scaled";
            require_game_arity(name, args, if region { 10 } else if scaled { 6 } else { 4 }, span)?;
            let window_handle = game_handle_arg(args, span)?;
            let texture_handle = match args.get(1) {
                Some(Value::Int(handle)) => *handle,
                _ => return Err(game_error("game texture handle must be an integer", span)),
            };
            let texture = with_game_textures(span, |textures| {
                textures.get(&texture_handle).cloned()
                    .ok_or_else(|| game_error(format!("unknown game texture handle {texture_handle}"), span))
            })?;
            let (source_x, source_y, source_width, source_height, x, y, width, height) = if region {
                let source_x = game_integer_arg(args, 2, "source_x", span)?;
                let source_y = game_integer_arg(args, 3, "source_y", span)?;
                let source_width = game_integer_arg(args, 4, "source_width", span)?;
                let source_height = game_integer_arg(args, 5, "source_height", span)?;
                if source_x < 0 || source_y < 0 || source_width <= 0 || source_height <= 0
                    || source_x.saturating_add(source_width) > texture.width as i64
                    || source_y.saturating_add(source_height) > texture.height as i64
                {
                    return Err(game_error("source rectangle is outside the game texture", span));
                }
                (
                    source_x as usize,
                    source_y as usize,
                    source_width as usize,
                    source_height as usize,
                    game_integer_arg(args, 6, "x", span)?,
                    game_integer_arg(args, 7, "y", span)?,
                    game_integer_arg(args, 8, "width", span)?,
                    game_integer_arg(args, 9, "height", span)?,
                )
            } else {
                let (x, y) = (game_integer_arg(args, 2, "x", span)?, game_integer_arg(args, 3, "y", span)?);
                let (width, height) = if scaled {
                    (game_integer_arg(args, 4, "width", span)?, game_integer_arg(args, 5, "height", span)?)
                } else {
                    (texture.width as i64, texture.height as i64)
                };
                (0, 0, texture.width, texture.height, x, y, width, height)
            };
            if width <= 0 || height <= 0 {
                return Err(game_error("destination texture size must be positive", span));
            }
            with_game_window(window_handle, span, |window| {
                game_blit_texture_region(window, &texture, source_x, source_y, source_width, source_height, x, y, width, height);
                Ok(Value::Void)
            })
        })()),
        "game_draw_rect" => Some((|| {
            require_game_arity(name, args, 6, span)?;
            let handle = game_handle_arg(args, span)?;
            let x = game_integer_arg(args, 1, "x", span)?;
            let y = game_integer_arg(args, 2, "y", span)?;
            let width = game_integer_arg(args, 3, "width", span)?;
            let height = game_integer_arg(args, 4, "height", span)?;
            let color = game_color_arg(args, 5, span)?;
            with_game_window(handle, span, |window| {
                game_fill_rect(window, x, y, width, height, color);
                Ok(Value::Void)
            })
        })()),
        "game_draw_line" => Some((|| {
            require_game_arity(name, args, 6, span)?;
            let handle = game_handle_arg(args, span)?;
            let x0 = game_integer_arg(args, 1, "x1", span)?;
            let y0 = game_integer_arg(args, 2, "y1", span)?;
            let x1 = game_integer_arg(args, 3, "x2", span)?;
            let y1 = game_integer_arg(args, 4, "y2", span)?;
            let color = game_color_arg(args, 5, span)?;
            with_game_window(handle, span, |window| {
                game_draw_line(window, x0, y0, x1, y1, color);
                Ok(Value::Void)
            })
        })()),
        "game_draw_circle" => Some((|| {
            require_game_arity(name, args, 5, span)?;
            let handle = game_handle_arg(args, span)?;
            let center_x = game_integer_arg(args, 1, "x", span)?;
            let center_y = game_integer_arg(args, 2, "y", span)?;
            let radius = game_integer_arg(args, 3, "radius", span)?;
            let color = game_color_arg(args, 4, span)?;
            if radius < 0 || radius > 4096 {
                return Err(game_error("circle radius must be between 0 and 4096 pixels", span));
            }
            with_game_window(handle, span, |window| {
                let radius = i128::from(radius);
                let left = center_x.saturating_sub(radius as i64).max(0).min(window.width as i64);
                let top = center_y.saturating_sub(radius as i64).max(0).min(window.height as i64);
                let right = center_x.saturating_add(radius as i64).saturating_add(1).min(window.width as i64);
                let bottom = center_y.saturating_add(radius as i64).saturating_add(1).min(window.height as i64);
                let radius_squared = radius * radius;
                for y in top..bottom {
                    for x in left..right {
                        let dx = i128::from(x) - i128::from(center_x);
                        let dy = i128::from(y) - i128::from(center_y);
                        if dx * dx + dy * dy <= radius_squared {
                            let index = y as usize * window.width + x as usize;
                            window.framebuffer[index] = color;
                        }
                    }
                }
                Ok(Value::Void)
            })
        })()),
        "game_present" => Some((|| {
            require_game_arity(name, args, 1, span)?;
            let handle = game_handle_arg(args, span)?;
            with_game_window(handle, span, |window| {
                let now = std::time::Instant::now();
                window.delta_seconds = now.duration_since(window.last_frame).as_secs_f64().min(0.25);
                window.last_frame = now;
                window.window.update_with_buffer(&window.framebuffer, window.width, window.height)
                    .map_err(|error| game_error(format!("could not present game frame: {error}"), span))?;
                for (index, button) in [minifb::MouseButton::Left, minifb::MouseButton::Right, minifb::MouseButton::Middle].iter().enumerate() {
                    let is_down = window.window.get_mouse_down(*button);
                    window.mouse_pressed[index] = is_down && !window.mouse_down[index];
                    window.mouse_down[index] = is_down;
                }
                Ok(Value::Float(window.delta_seconds))
            })
        })()),
        "game_is_open" => Some((|| {
            require_game_arity(name, args, 1, span)?;
            let handle = game_handle_arg(args, span)?;
            with_game_window(handle, span, |window| Ok(Value::Bool(window.window.is_open())))
        })()),
        "game_key_down" | "game_key_pressed" => Some((|| {
            require_game_arity(name, args, 2, span)?;
            let handle = game_handle_arg(args, span)?;
            let key_name = game_string_arg(args, 1, "key", span)?;
            let key = game_key_from_name(key_name)
                .ok_or_else(|| game_error(format!("unsupported game key '{key_name}'"), span))?;
            with_game_window(handle, span, |window| {
                let pressed = if name == "game_key_down" {
                    window.window.is_key_down(key)
                } else {
                    window.window.is_key_pressed(key, minifb::KeyRepeat::No)
                };
                Ok(Value::Bool(pressed))
            })
        })()),
        "game_mouse_x" | "game_mouse_y" => Some((|| {
            require_game_arity(name, args, 1, span)?;
            let handle = game_handle_arg(args, span)?;
            with_game_window(handle, span, |window| {
                let position = window.window.get_mouse_pos(minifb::MouseMode::Discard);
                let coordinate = match (name, position) {
                    ("game_mouse_x", Some((x, _))) => x as f64,
                    ("game_mouse_y", Some((_, y))) => y as f64,
                    _ => -1.0,
                };
                Ok(Value::Float(coordinate))
            })
        })()),
        "game_mouse_down" | "game_mouse_pressed" => Some((|| {
            require_game_arity(name, args, 2, span)?;
            let handle = game_handle_arg(args, span)?;
            let button_name = game_string_arg(args, 1, "button", span)?;
            let button = game_mouse_button_from_name(button_name)
                .ok_or_else(|| game_error(format!("unsupported mouse button '{button_name}'",), span))?;
            with_game_window(handle, span, |window| {
                let pressed = match button {
                    minifb::MouseButton::Left => window.mouse_pressed[0],
                    minifb::MouseButton::Right => window.mouse_pressed[1],
                    minifb::MouseButton::Middle => window.mouse_pressed[2],
                    _ => false,
                };
                Ok(Value::Bool(if name == "game_mouse_pressed" { pressed } else { window.window.get_mouse_down(button) }))
            })
        })()),
        "game_fps" => Some((|| {
            require_game_arity(name, args, 1, span)?;
            let handle = game_handle_arg(args, span)?;
            with_game_window(handle, span, |window| Ok(Value::Int(window.window.get_fps().min(i32::MAX as usize) as i64)))
        })()),
        "game_close" => Some((|| {
            require_game_arity(name, args, 1, span)?;
            let handle = game_handle_arg(args, span)?;
            with_game_windows(span, |windows| Ok(Value::Bool(windows.remove(&handle).is_some())))
        })()),
        _ => None,
    }
}

fn bounded_string_repeat(
    value: &str,
    count: usize,
    span: Span,
    operation: &str,
) -> Result<String, RuntimeError> {
    let output_len = value.len().checked_mul(count).ok_or_else(|| RuntimeError {
        message: format!("{operation} output size overflowed"),
        span,
    })?;
    if output_len > MAX_DYNAMIC_BUFFER_BYTES {
        return Err(RuntimeError {
            message: format!("{operation} output exceeds the {}-byte limit", MAX_DYNAMIC_BUFFER_BYTES),
            span,
        });
    }
    Ok(value.repeat(count))
}

fn check_buffer_growth(
    current_len: usize,
    additional_len: usize,
    span: Span,
    operation: &str,
) -> Result<(), RuntimeError> {
    let output_len = current_len.checked_add(additional_len).ok_or_else(|| RuntimeError {
        message: format!("{operation} output size overflowed"),
        span,
    })?;
    if output_len > MAX_DYNAMIC_BUFFER_BYTES {
        return Err(RuntimeError {
            message: format!("{operation} output exceeds the {}-byte limit", MAX_DYNAMIC_BUFFER_BYTES),
            span,
        });
    }
    Ok(())
}

fn lock_state<'a, T>(
    state: &'a Mutex<T>,
    name: &str,
    span: Span,
) -> Result<MutexGuard<'a, T>, RuntimeError> {
    state.lock().map_err(|_| RuntimeError {
        message: format!("{name} state lock was poisoned by an earlier panic"),
        span,
    })
}

pub struct Environment {
    scopes: Vec<HashMap<String, Value>>,
}

impl Environment {
    pub fn new() -> Self {
        Self {
            scopes: vec![HashMap::new()],
        }
    }

    pub fn push_scope(&mut self) {
        self.scopes.push(HashMap::new());
    }

    pub fn pop_scope(&mut self) {
        self.scopes.pop();
    }

    pub fn declare(&mut self, name: String, value: Value) {
        if let Some(scope) = self.scopes.last_mut() {
            scope.insert(name, value);
        }
    }

    pub fn assign(&mut self, name: &str, value: Value) -> bool {
        for scope in self.scopes.iter_mut().rev() {
            if scope.contains_key(name) {
                scope.insert(name.to_string(), value);
                return true;
            }
        }
        false
    }

    pub fn lookup(&self, name: &str) -> Option<Value> {
        for scope in self.scopes.iter().rev() {
            if let Some(val) = scope.get(name) {
                return Some(val.clone());
            }
        }
        None
    }
}

pub struct Evaluator {
    env: Environment,
    functions: HashMap<String, FnDecl>,
    struct_defs: HashMap<String, StructDecl>,
    output_buffer: Vec<String>,
    last_statement_value: Option<Value>,
    pending_propagated_return: Option<Value>,
    deferred_scopes: Vec<Vec<Stmt>>,
}

impl Evaluator {
    pub fn new() -> Self {
        Self {
            env: Environment::new(),
            functions: HashMap::new(),
            struct_defs: HashMap::new(),
            output_buffer: Vec::new(),
            last_statement_value: None,
            pending_propagated_return: None,
            deferred_scopes: Vec::new(),
        }
    }

    pub fn get_output(&self) -> &[String] {
        &self.output_buffer
    }

    fn with_scope<T, E>(
        &mut self,
        f: impl FnOnce(&mut Self) -> Result<T, E>,
        convert_defer_flow: impl FnOnce(&mut Self, ControlFlow) -> E,
    ) -> Result<T, E> {
        self.env.push_scope();
        self.deferred_scopes.push(Vec::new());
        let result = f(self);
        let last_statement_value = self.last_statement_value.clone();
        let pending_propagated_return = self.pending_propagated_return.clone();
        let mut defer_flow = None;
        loop {
            let deferred = self.deferred_scopes.last_mut().and_then(|scope| scope.pop());
            let Some(deferred) = deferred else { break };
            if let Err(flow) = self.eval_stmt(&deferred) {
                if defer_flow.is_none() {
                    defer_flow = Some(flow);
                }
            }
        }
        self.deferred_scopes.pop();
        self.env.pop_scope();
        self.last_statement_value = last_statement_value;

        match result {
            Err(error) => {
                self.pending_propagated_return = pending_propagated_return;
                Err(error)
            }
            Ok(value) => match defer_flow {
                Some(flow) => Err(convert_defer_flow(self, flow)),
                None => Ok(value),
            },
        }
    }

    fn runtime_error_to_control_flow(&mut self, error: RuntimeError) -> ControlFlow {
        if error.message == ERROR_PROPAGATION_MARKER {
            if let Some(value) = self.pending_propagated_return.take() {
                return ControlFlow::Return(value);
            }
        }
        ControlFlow::Error(error)
    }

    fn initialize_program(&mut self, program: &Program) -> Result<Option<Value>, RuntimeError> {
        for decl in &program.declarations {
            if let TopLevelDecl::Struct(s) = decl {
                self.struct_defs.insert(s.name.clone(), s.clone());
            }
        }

        for decl in &program.declarations {
            if let TopLevelDecl::Fn(f) = decl {
                self.functions.insert(f.name.clone(), f.clone());
            }
        }

        for decl in &program.declarations {
            match decl {
                TopLevelDecl::Const(c) => {
                    let val = self.eval_expr(&c.init)?;
                    self.env.declare(c.name.clone(), val);
                }
                TopLevelDecl::Stmt(s) => {
                    match self.eval_stmt(s) {
                        Ok(()) => {}
                        Err(ControlFlow::Return(v)) => return Ok(Some(v)),
                        Err(ControlFlow::Error(e)) => return Err(e),
                    }
                }
                _ => {}
            }
        }
        Ok(None)
    }

    /// Loads declarations and top-level statements without invoking `main`.
    /// Useful for embedded runtimes and shared libraries that export functions.
    pub fn load_program(&mut self, program: &Program) -> Result<(), RuntimeError> {
        self.initialize_program(program).map(|_| ())
    }

    pub fn run_program(&mut self, program: &Program) -> Result<Value, RuntimeError> {
        if let Some(value) = self.initialize_program(program)? {
            return Ok(value);
        }

        if let Some(main_fn) = self.functions.get("main").cloned() {
            match self.call_function(&main_fn, vec![]) {
                Ok(val) => Ok(val),
                Err(ControlFlow::Return(val)) => Ok(val),
                Err(ControlFlow::Error(err)) => Err(err),
            }
        } else {
            Ok(Value::Void)
        }
    }

    fn eval_lvalue(&mut self, lval: &LValue, span: Span) -> Result<Value, ControlFlow> {
        match lval {
            LValue::Ident(id) => self.env.lookup(id).ok_or_else(|| {
                ControlFlow::Error(RuntimeError {
                    message: format!("Undefined variable '{}'", id),
                    span,
                })
            }),
            LValue::MemberAccess { object, member } => {
                let obj = self.eval_lvalue(object, span)?;
                match obj {
                    Value::Struct { fields, .. } => fields.get(member).cloned().ok_or_else(|| {
                        ControlFlow::Error(RuntimeError {
                            message: format!("Field not found '{}'", member),
                            span,
                        })
                    }),
                    _ => Err(ControlFlow::Error(RuntimeError {
                        message: "Invalid member access".into(),
                        span,
                    })),
                }
            }
            LValue::Index { object, index } => {
                let obj = self.eval_lvalue(object, span)?;
                let idx = self.eval_expr(index).map_err(|error| self.runtime_error_to_control_flow(error))?;
                match (obj, idx) {
                    (Value::Array(a), Value::Int(i)) => {
                        let b = a.borrow();
                        if i >= 0 && (i as usize) < b.len() {
                            Ok(b[i as usize].clone())
                        } else {
                            Err(ControlFlow::Error(RuntimeError {
                                message: "Index out of bounds".into(),
                                span,
                            }))
                        }
                    }
                    (Value::Map(m), k) => {
                        let key = k.to_string();
                        let b = m.borrow();
                        Ok(b.get(&key).cloned().unwrap_or(Value::Null))
                    }
                    _ => Err(ControlFlow::Error(RuntimeError {
                        message: "Invalid indexing".into(),
                        span,
                    })),
                }
            }
        }
    }

    fn apply_assign_op(
        &self,
        current: Value,
        op: AssignOp,
        value: Value,
        span: Span,
    ) -> Result<Value, ControlFlow> {
        if op == AssignOp::Assign {
            return Ok(value);
        }

        let binary_op = match op {
            AssignOp::PlusAssign => BinaryOp::Add,
            AssignOp::MinusAssign => BinaryOp::Sub,
            AssignOp::StarAssign => BinaryOp::Mul,
            AssignOp::SlashAssign => BinaryOp::Div,
            AssignOp::PercentAssign => BinaryOp::Mod,
            AssignOp::BitAndAssign => BinaryOp::BitAnd,
            AssignOp::BitOrAssign => BinaryOp::BitOr,
            AssignOp::BitXorAssign => BinaryOp::BitXor,
            AssignOp::ShlAssign => BinaryOp::Shl,
            AssignOp::ShrAssign => BinaryOp::Shr,
            AssignOp::Assign => unreachable!(),
        };
        self.eval_binary_op(&current, binary_op, &value, span)
            .map_err(ControlFlow::Error)
    }

    fn assign_lvalue(&mut self, target: &LValue, value: Value, span: Span) -> Result<(), ControlFlow> {
        match target {
            LValue::Ident(name) => {
                if self.env.assign(name, value) {
                    Ok(())
                } else {
                    Err(ControlFlow::Error(RuntimeError {
                        message: format!("Undefined variable '{}'", name),
                        span,
                    }))
                }
            }
            LValue::MemberAccess { object, member } => {
                let object_value = self.eval_lvalue(object, span)?;
                match object_value {
                    Value::Struct { name, mut fields } => {
                        fields.insert(member.clone(), value);
                        self.assign_lvalue(object, Value::Struct { name, fields }, span)
                    }
                    _ => Err(ControlFlow::Error(RuntimeError {
                        message: format!("Cannot assign field '{}' on a non-struct value", member),
                        span,
                    })),
                }
            }
            LValue::Index { object, index } => {
                let object_value = self.eval_lvalue(object, span)?;
                let index_value = self.eval_expr(index).map_err(|error| self.runtime_error_to_control_flow(error))?;
                match (object_value, index_value) {
                    (Value::Map(map), key) => {
                        map.borrow_mut().insert(key.to_string(), value);
                        Ok(())
                    }
                    (Value::Array(array), Value::Int(index)) => {
                        let mut items = array.borrow_mut();
                        if index >= 0 && (index as usize) < items.len() {
                            items[index as usize] = value;
                            Ok(())
                        } else {
                            Err(ControlFlow::Error(RuntimeError {
                                message: "Index out of bounds".into(),
                                span,
                            }))
                        }
                    }
                    _ => Err(ControlFlow::Error(RuntimeError {
                        message: "Invalid indexed assignment".into(),
                        span,
                    })),
                }
            }
        }
    }

    fn match_pattern(&self, pattern: &Pattern, val: &Value) -> Option<Vec<(String, Value)>> {
        let mut bindings = Vec::new();
        if self.match_pattern_rec(pattern, val, &mut bindings) {
            Some(bindings)
        } else {
            None
        }
    }

    fn match_pattern_rec(&self, pattern: &Pattern, val: &Value, bindings: &mut Vec<(String, Value)>) -> bool {
        match pattern {
            Pattern::Wildcard(_) => true,
            Pattern::Ident(name, _) => {
                bindings.push((name.clone(), val.clone()));
                true
            }
            Pattern::Literal(lit, _) => match (lit, val) {
                (Literal::Int(i), Value::Int(v)) => *i == *v,
                (Literal::Float(f), Value::Float(v)) => (*f - *v).abs() < f64::EPSILON,
                (Literal::Bool(b), Value::Bool(v)) => *b == *v,
                (Literal::Str(s), Value::Str(v)) => s == v,
                (Literal::Null, Value::Null) => true,
                _ => false,
            },
            Pattern::EnumVariant { enum_name, variant, sub_patterns, .. } => {
                if let Value::EnumVariant { enum_name: val_enum, variant: val_var, data } = val {
                    if let Some(expected_enum) = enum_name {
                        if expected_enum != val_enum {
                            return false;
                        }
                    }
                    if variant != val_var {
                        return false;
                    }
                    if sub_patterns.len() != data.len() {
                        return false;
                    }
                    for (sub_pat, sub_val) in sub_patterns.iter().zip(data.iter()) {
                        if !self.match_pattern_rec(sub_pat, sub_val, bindings) {
                            return false;
                        }
                    }
                    true
                } else {
                    false
                }
            }
        }
    }

    fn eval_stmt(&mut self, stmt: &Stmt) -> Result<(), ControlFlow> {
        match stmt {
            Stmt::VarDecl { name, init, .. } => {
                let val = self.eval_expr(init).map_err(|error| self.runtime_error_to_control_flow(error))?;
                self.env.declare(name.clone(), val);
                Ok(())
            }
            Stmt::Assign {
                target,
                op,
                value,
                span,
            } => {
                let rval = self.eval_expr(value).map_err(|error| self.runtime_error_to_control_flow(error))?;
                match target {
                    LValue::Ident(id) => {
                        let final_val = if *op == AssignOp::Assign {
                            rval
                        } else {
                            let cur = self.env.lookup(id).ok_or_else(|| {
                                ControlFlow::Error(RuntimeError {
                                    message: format!("Undefined variable '{}'", id),
                                    span: *span,
                                })
                            })?;
                            self.apply_assign_op(cur, *op, rval, *span)?
                        };
                        if !self.env.assign(id, final_val) {
                            return Err(ControlFlow::Error(RuntimeError {
                                message: format!("Undefined variable '{}'", id),
                                span: *span,
                            }));
                        }
                    }
                    LValue::Index { object, index } => {
                        let target_val = self.eval_lvalue(object, *span)?;
                        let idx_val = self.eval_expr(index).map_err(|error| self.runtime_error_to_control_flow(error))?;
                        match target_val {
                            Value::Map(m) => {
                                let key = idx_val.to_string();
                                let current = m.borrow().get(&key).cloned().unwrap_or(Value::Null);
                                let final_val = self.apply_assign_op(current, *op, rval, *span)?;
                                m.borrow_mut().insert(key, final_val);
                            }
                            Value::Array(a) => {
                                if let Value::Int(i) = idx_val {
                                    let current = a.borrow().get(i as usize).cloned().filter(|_| i >= 0).ok_or_else(|| {
                                        ControlFlow::Error(RuntimeError {
                                            message: "Index out of bounds".into(),
                                            span: *span,
                                        })
                                    })?;
                                    let final_val = self.apply_assign_op(current, *op, rval, *span)?;
                                    a.borrow_mut()[i as usize] = final_val;
                                } else {
                                    return Err(ControlFlow::Error(RuntimeError {
                                        message: "Array index must be an integer".into(),
                                        span: *span,
                                    }));
                                }
                            }
                            _ => {
                                return Err(ControlFlow::Error(RuntimeError {
                                    message: "Invalid indexed assignment".into(),
                                    span: *span,
                                }))
                            }
                        }
                    }
                    LValue::MemberAccess { object, member } => {
                        let object_val = self.eval_lvalue(object, *span)?;
                        match object_val {
                            Value::Struct { name, mut fields } => {
                                let current = fields.get(member).cloned().unwrap_or(Value::Null);
                                let final_val = self.apply_assign_op(current, *op, rval, *span)?;
                                fields.insert(member.clone(), final_val);
                                self.assign_lvalue(object, Value::Struct { name, fields }, *span)?;
                            }
                            _ => {
                                return Err(ControlFlow::Error(RuntimeError {
                                    message: format!("Cannot assign field '{}' on a non-struct value", member),
                                    span: *span,
                                }))
                            }
                        }
                    }
                }
                Ok(())
            }
            Stmt::If {
                condition,
                then_branch,
                else_branch,
                span,
            } => {
                let cond_val = self.eval_expr(condition).map_err(|error| self.runtime_error_to_control_flow(error))?;
                let is_true = match cond_val {
                    Value::Bool(b) => b,
                    _ => {
                        return Err(ControlFlow::Error(RuntimeError {
                            message: "If condition must be a boolean".into(),
                            span: *span,
                        }))
                    }
                };
                let branch = if is_true {
                    Some(then_branch.as_slice())
                } else {
                    else_branch.as_deref()
                };
                if let Some(branch) = branch {
                    self.with_scope(|evaluator| {
                        for statement in branch {
                            evaluator.eval_stmt(statement)?;
                        }
                        Ok(())
                    }, |_, flow| flow)?;
                }
                Ok(())
            }
            Stmt::While { condition, body, span } => {
                loop {
                    let cond_val = self.eval_expr(condition).map_err(|error| self.runtime_error_to_control_flow(error))?;
                    let is_true = match cond_val {
                        Value::Bool(b) => b,
                        _ => {
                            return Err(ControlFlow::Error(RuntimeError {
                                message: "While condition must be a boolean".into(),
                                span: *span,
                            }))
                        }
                    };
                    if !is_true {
                        break;
                    }
                    self.with_scope(|evaluator| {
                        for statement in body {
                            evaluator.eval_stmt(statement)?;
                        }
                        Ok(())
                    }, |_, flow| flow)?;
                }
                Ok(())
            }
            Stmt::For {
                var,
                iter,
                body,
                span,
            } => {
                if let Expr::Range { start, end, inclusive, .. } = iter {
                    let start_value = self.eval_expr(start).map_err(|error| self.runtime_error_to_control_flow(error))?;
                    let end_value = self.eval_expr(end).map_err(|error| self.runtime_error_to_control_flow(error))?;
                    let (mut current, last) = match (start_value, end_value) {
                        (Value::Int(start), Value::Int(end)) => (start, end),
                        _ => {
                            return Err(ControlFlow::Error(RuntimeError {
                                message: "For loop range bounds must be integers".into(),
                                span: *span,
                            }))
                        }
                    };

                    while if *inclusive { current <= last } else { current < last } {
                        self.with_scope(|evaluator| {
                            evaluator.env.declare(var.clone(), Value::Int(current));
                            for statement in body {
                                evaluator.eval_stmt(statement)?;
                            }
                            Ok(())
                        }, |_, flow| flow)?;

                        if current == last {
                            break;
                        }
                        current = current.checked_add(1).ok_or_else(|| {
                            ControlFlow::Error(RuntimeError {
                                message: "For loop range overflowed the integer limit".into(),
                                span: *span,
                            })
                        })?;
                    }
                    return Ok(());
                }

                let iter_val = self.eval_expr(iter).map_err(|error| self.runtime_error_to_control_flow(error))?;
                let items: Vec<Value> = match iter_val {
                    Value::Array(arr) => arr.borrow().clone(),
                    _ => {
                        return Err(ControlFlow::Error(RuntimeError {
                            message: "For loop requires an array or range".into(),
                            span: *span,
                        }))
                    }
                };

                for item in items {
                    self.with_scope(|evaluator| {
                        evaluator.env.declare(var.clone(), item);
                        for statement in body {
                            evaluator.eval_stmt(statement)?;
                        }
                        Ok(())
                    }, |_, flow| flow)?;
                }
                Ok(())
            }
            Stmt::Repeat { count, body, span } => {
                let count_val = self.eval_expr(count).map_err(|error| self.runtime_error_to_control_flow(error))?;
                let n = match count_val {
                    Value::Int(i) => i,
                    _ => {
                        return Err(ControlFlow::Error(RuntimeError {
                            message: "Argument to 'repeat' must be an integer".into(),
                            span: *span,
                        }))
                    }
                };

                for _ in 0..n {
                    self.with_scope(|evaluator| {
                        for statement in body {
                            evaluator.eval_stmt(statement)?;
                        }
                        Ok(())
                    }, |_, flow| flow)?;
                }
                Ok(())
            }
            Stmt::Return { value, .. } => {
                let ret_val = if let Some(v) = value {
                    self.eval_expr(v).map_err(|error| self.runtime_error_to_control_flow(error))?
                } else {
                    Value::Void
                };
                Err(ControlFlow::Return(ret_val))
            }
            Stmt::Match { expr, arms, .. } => {
                let val = self.eval_expr(expr).map_err(|error| self.runtime_error_to_control_flow(error))?;
                let mut match_val = Value::Void;
                for arm in arms {
                    if let Some(bindings) = self.match_pattern(&arm.pattern, &val) {
                        let arm_result = self.with_scope(|evaluator| {
                            for (name, value) in bindings {
                                evaluator.env.declare(name, value);
                            }
                            if let Some(guard) = &arm.guard {
                                let guard_value = evaluator
                                    .eval_expr(guard)
                                    .map_err(|error| evaluator.runtime_error_to_control_flow(error))?;
                                if guard_value != Value::Bool(true) {
                                    return Ok(None);
                                }
                            }

                            let value = match &arm.body {
                                MatchArmBody::Block(statements) => {
                                    for statement in statements {
                                        evaluator.eval_stmt(statement)?;
                                    }
                                    Value::Void
                                }
                                MatchArmBody::Expr(expr) => evaluator
                                    .eval_expr(expr)
                                    .map_err(|error| evaluator.runtime_error_to_control_flow(error))?,
                            };
                            Ok(Some(value))
                        }, |_, flow| flow)?;
                        if let Some(value) = arm_result {
                            match_val = value;
                            break;
                        }
                    }
                }
                self.last_statement_value = Some(match_val);
                Ok(())
            }
            Stmt::Defer { stmt, span } => {
                if let Some(scope) = self.deferred_scopes.last_mut() {
                    scope.push((**stmt).clone());
                    Ok(())
                } else {
                    Err(ControlFlow::Error(RuntimeError {
                        message: "'defer' is only valid inside a function scope".into(),
                        span: *span,
                    }))
                }
            }
            Stmt::Expr { expr, .. } => {
                let v = self.eval_expr(expr).map_err(|error| self.runtime_error_to_control_flow(error))?;
                self.last_statement_value = Some(v);
                Ok(())
            }
        }
    }

    pub fn eval_expr(&mut self, expr: &Expr) -> Result<Value, RuntimeError> {
        match expr {
            Expr::Literal(lit, _) => Ok(match lit {
                Literal::Int(i) => Value::Int(*i),
                Literal::Float(f) => Value::Float(*f),
                Literal::Bool(b) => Value::Bool(*b),
                Literal::Str(s) => Value::Str(s.clone()),
                Literal::Null => Value::Null,
            }),
            Expr::Ident(name, span) => self.env.lookup(name).ok_or_else(|| RuntimeError {
                message: format!("Undefined variable or identifier '{}'", name),
                span: *span,
            }),
            Expr::Binary {
                left,
                op,
                right,
                span,
            } => {
                let lval = self.eval_expr(left)?;
                if matches!(op, BinaryOp::And | BinaryOp::Or) {
                    let Value::Bool(left_value) = lval else {
                        return Err(RuntimeError {
                            message: "Logical operators require boolean operands".into(),
                            span: *span,
                        });
                    };
                    if (*op == BinaryOp::And && !left_value) || (*op == BinaryOp::Or && left_value) {
                        return Ok(Value::Bool(left_value));
                    }
                    let right_value = self.eval_expr(right)?;
                    return match right_value {
                        Value::Bool(value) => Ok(Value::Bool(value)),
                        _ => Err(RuntimeError {
                            message: "Logical operators require boolean operands".into(),
                            span: *span,
                        }),
                    };
                }
                let rval = self.eval_expr(right)?;
                self.eval_binary_op(&lval, *op, &rval, *span)
            }
            Expr::Unary { op, expr, span } => {
                let val = self.eval_expr(expr)?;
                match op {
                    UnaryOp::Pos => match val {
                        numeric @ (Value::Int(_) | Value::Float(_)) => Ok(numeric),
                        _ => Err(RuntimeError {
                            message: "Unary '+' requires a numeric value".into(),
                            span: *span,
                        }),
                    },
                    UnaryOp::Neg => match val {
                        Value::Int(i) => i.checked_neg().map(Value::Int).ok_or_else(|| RuntimeError {
                            message: "Integer overflow during unary negation".into(),
                            span: *span,
                        }),
                        Value::Float(f) => Ok(Value::Float(-f)),
                        _ => Err(RuntimeError {
                            message: "Arithmetic negation not supported on this type".into(),
                            span: *span,
                        }),
                    },
                    UnaryOp::Not => match val {
                        Value::Bool(b) => Ok(Value::Bool(!b)),
                        _ => Err(RuntimeError {
                            message: "Logical not '!' only applicable on booleans".into(),
                            span: *span,
                        }),
                    },
                    UnaryOp::BitNot => match val {
                        Value::Int(i) => Ok(Value::Int(!i)),
                        _ => Err(RuntimeError {
                            message: "Bitwise not '~' only applicable on integers".into(),
                            span: *span,
                        }),
                    },
                }
            }
            Expr::Call { callee, args, span } => {
                let mut evaluated_args = Vec::new();
                for a in args {
                    evaluated_args.push(self.eval_expr(a)?);
                }

                if let Expr::Ident(name, _) = &**callee {
                    if name == "print" || name == "println" {
                        let text = evaluated_args
                            .iter()
                            .map(|v| v.to_string())
                            .collect::<Vec<_>>()
                            .join(" ");
                        self.output_buffer.push(text.clone());
                        println!("{}", text);
                        return Ok(Value::Void);
                    } else if name == "assert" {
                        match evaluated_args.as_slice() {
                            [Value::Bool(true)] => return Ok(Value::Void),
                            [Value::Bool(false)] => {
                                return Err(RuntimeError {
                                    message: "Assertion failed".into(),
                                    span: *span,
                                })
                            }
                            [_] => {
                                return Err(RuntimeError {
                                    message: "assert() expects a boolean".into(),
                                    span: *span,
                                })
                            }
                            _ => {
                                return Err(RuntimeError {
                                    message: "assert() expects exactly one argument".into(),
                                    span: *span,
                                })
                            }
                        }
                    } else if name == "assert_eq" || name == "assert_ne" {
                        let (Some(left), Some(right)) = (evaluated_args.first(), evaluated_args.get(1)) else {
                            return Err(RuntimeError {
                                message: format!("{}() expects two arguments", name),
                                span: *span,
                            });
                        };
                        if evaluated_args.len() != 2 {
                            return Err(RuntimeError {
                                message: format!("{}() expects exactly two arguments", name),
                                span: *span,
                            });
                        }
                        let succeeded = if name == "assert_eq" { left == right } else { left != right };
                        if succeeded {
                            return Ok(Value::Void);
                        }
                        return Err(RuntimeError {
                            message: format!("Assertion failed: {} {} {}", left, if name == "assert_eq" { "!=" } else { "==" }, right),
                            span: *span,
                        });
                    } else if name == "to_string" {
                        let s = evaluated_args.first().map(|v| v.to_string()).unwrap_or_default();
                        return Ok(Value::Str(s));
                    } else if name == "read" {
                        let path = match evaluated_args.first() {
                            Some(Value::Str(s)) => s,
                            _ => return Err(RuntimeError { message: "read() expects a string path".into(), span: *span }),
                        };
                        return match std::fs::read_to_string(path) {
                            Ok(content) => Ok(Value::Result(Ok(Box::new(Value::Str(content))))),
                            Err(e) => Ok(Value::Result(Err(Box::new(Value::Str(e.to_string()))))),
                        };
                    } else if name == "write" {
                        let path = match evaluated_args.get(0) {
                            Some(Value::Str(s)) => s,
                            _ => return Err(RuntimeError { message: "write() expects a path as first argument".into(), span: *span }),
                        };
                        let content = match evaluated_args.get(1) {
                            Some(Value::Str(s)) => s,
                            _ => return Err(RuntimeError { message: "write() expects content as second argument".into(), span: *span }),
                        };
                        return match std::fs::write(path, content) {
                            Ok(()) => Ok(Value::Result(Ok(Box::new(Value::Void)))),
                            Err(e) => Ok(Value::Result(Err(Box::new(Value::Str(e.to_string()))))),
                        };
                    } else if name == "len" {
                        let len = match evaluated_args.first() {
                            Some(Value::Str(s)) => s.chars().count() as i64,
                            Some(Value::Array(a)) => a.borrow().len() as i64,
                            Some(Value::Map(m)) => m.borrow().len() as i64,
                            _ => 0,
                        };
                        return Ok(Value::Int(len));
                    } else if name == "replace" {
                        if let (Some(Value::Str(s)), Some(Value::Str(from)), Some(Value::Str(to))) = (evaluated_args.get(0), evaluated_args.get(1), evaluated_args.get(2)) {
                            return Ok(Value::Str(s.replace(from, to)));
                        } else {
                            return Err(RuntimeError { message: "replace() expects 3 str arguments".into(), span: *span });
                        }
                    } else if name == "trim" {
                        let s = match evaluated_args.get(0) {
                            Some(Value::Str(s)) => s.trim().to_string(),
                            Some(other) => other.to_string().trim().to_string(),
                            None => "".to_string(),
                        };
                        return Ok(Value::Str(s));
                    } else if name == "split" {
                        let src = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let sep = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        let parts: Vec<Value> = if sep.is_empty() {
                            src.chars().map(|c| Value::Str(c.to_string())).collect()
                        } else {
                            src.split(sep).map(|s| Value::Str(s.to_string())).collect()
                        };
                        return Ok(Value::Array(Rc::new(RefCell::new(parts))));
                    } else if name == "join" {
                        let sep = match evaluated_args.get(1) { Some(Value::Str(s)) => s.as_str(), _ => "" };
                        let s = match evaluated_args.get(0) {
                            Some(Value::Array(a)) => {
                                let b = a.borrow();
                                b.iter().map(|v| v.to_string()).collect::<Vec<_>>().join(sep)
                            }
                            _ => "".to_string(),
                        };
                        return Ok(Value::Str(s));
                    } else if name == "push" {
                        if let (Some(Value::Array(a)), Some(item)) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            a.borrow_mut().push(item.clone());
                        }
                        return Ok(Value::Void);
                    } else if name == "slice" {
                        let start = match evaluated_args.get(1) {
                            Some(Value::Int(i)) => usize::try_from(*i).map_err(|_| RuntimeError {
                                message: "slice() start index must be non-negative".into(),
                                span: *span,
                            })?,
                            _ => return Err(RuntimeError { message: "slice() expects integer indexes".into(), span: *span }),
                        };
                        let end = match evaluated_args.get(2) {
                            Some(Value::Int(i)) => usize::try_from(*i).map_err(|_| RuntimeError {
                                message: "slice() end index must be non-negative".into(),
                                span: *span,
                            })?,
                            _ => return Err(RuntimeError { message: "slice() expects integer indexes".into(), span: *span }),
                        };
                        match evaluated_args.get(0) {
                            Some(Value::Str(s)) => {
                                let chars: Vec<char> = s.chars().collect();
                                let actual_end = end.min(chars.len());
                                let actual_start = start.min(actual_end);
                                let sub: String = chars[actual_start..actual_end].iter().collect();
                                return Ok(Value::Str(sub));
                            }
                            Some(Value::Array(a)) => {
                                let b = a.borrow();
                                let actual_end = end.min(b.len());
                                let actual_start = start.min(actual_end);
                                let sub = b[actual_start..actual_end].to_vec();
                                return Ok(Value::Array(Rc::new(RefCell::new(sub))));
                            }
                            _ => return Ok(Value::Null),
                        }
                    } else if name == "chars" {
                        let src = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let chs: Vec<Value> = src.chars().map(|c| Value::Str(c.to_string())).collect();
                        return Ok(Value::Array(Rc::new(RefCell::new(chs))));
                    } else if name == "ord" {
                        let src = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let code = src.chars().next().map(|c| c as i64).unwrap_or(0);
                        return Ok(Value::Int(code));
                    } else if name == "chr" {
                        let code = match evaluated_args.get(0) {
                            Some(Value::Int(i)) => u32::try_from(*i).map_err(|_| RuntimeError {
                                message: "chr() expects a Unicode scalar value".into(),
                                span: *span,
                            })?,
                            _ => return Err(RuntimeError { message: "chr() expects an integer".into(), span: *span }),
                        };
                        let ch = char::from_u32(code).ok_or_else(|| RuntimeError {
                            message: "chr() value is not a valid Unicode scalar".into(),
                            span: *span,
                        })?;
                        return Ok(Value::Str(ch.to_string()));
                    } else if name == "hex" {
                        let code = match evaluated_args.get(0) { Some(Value::Int(i)) => *i, _ => 0 };
                        return Ok(Value::Str(format!("{:X}", code)));
                    } else if name == "rand" {
                        let min = match evaluated_args.get(0) {
                            Some(Value::Int(i)) => *i,
                            _ => return Err(RuntimeError { message: "rand() expects integer bounds".into(), span: *span }),
                        };
                        let max = match evaluated_args.get(1) {
                            Some(Value::Int(i)) => *i,
                            _ => return Err(RuntimeError { message: "rand() expects integer bounds".into(), span: *span }),
                        };
                        if max <= min {
                            return Err(RuntimeError { message: "rand() requires max to be greater than min".into(), span: *span });
                        }
                        let range = u64::try_from(i128::from(max) - i128::from(min)).map_err(|_| RuntimeError {
                            message: "rand() range is too large".into(),
                            span: *span,
                        })?;
                        let rejection_floor = range.wrapping_neg() % range;
                        loop {
                            let mut random = [0u8; 8];
                            fill_secure_random(&mut random).map_err(|error| RuntimeError {
                                message: format!("rand() could not read secure random bytes: {error}"),
                                span: *span,
                            })?;
                            let sample = u64::from_le_bytes(random);
                            if sample >= rejection_floor {
                                let value = i64::try_from(i128::from(min) + i128::from(sample % range))
                                    .map_err(|_| RuntimeError {
                                        message: "rand() generated a value outside the integer range".into(),
                                        span: *span,
                                    })?;
                                return Ok(Value::Int(value));
                            }
                        }
                    } else if name == "rand_float" {
                        let mut random = [0u8; 8];
                        fill_secure_random(&mut random).map_err(|error| RuntimeError {
                            message: format!("rand_float() could not read secure random bytes: {error}"),
                            span: *span,
                        })?;
                        let fraction = u64::from_le_bytes(random) >> 11;
                        return Ok(Value::Float(fraction as f64 / ((1u64 << 53) as f64)));
                    } else if name == "rand_bytes" {
                        let count = match evaluated_args.get(0) {
                            Some(Value::Int(count)) if *count >= 0 => usize::try_from(*count).unwrap_or(usize::MAX),
                            Some(Value::Int(_)) => return Err(RuntimeError { message: "rand_bytes() count must be non-negative".into(), span: *span }),
                            _ => return Err(RuntimeError { message: "rand_bytes() expects an integer count".into(), span: *span }),
                        };
                        if count > MAX_DYNAMIC_BUFFER_BYTES {
                            return Err(RuntimeError {
                                message: format!("rand_bytes() count exceeds the {}-byte limit", MAX_DYNAMIC_BUFFER_BYTES),
                                span: *span,
                            });
                        }
                        let mut bytes = vec![0; count];
                        fill_secure_random(&mut bytes).map_err(|error| RuntimeError {
                            message: format!("rand_bytes() could not read secure random bytes: {error}"),
                            span: *span,
                        })?;
                        return Ok(Value::Bytes(Rc::new(RefCell::new(bytes))));
                    } else if name == "keys" || name == "map_keys" {
                        match evaluated_args.get(0) {
                            Some(Value::Map(m)) => {
                                let b = m.borrow();
                                let ks: Vec<Value> = b.keys().map(|k| Value::Str(k.clone())).collect();
                                return Ok(Value::Array(Rc::new(RefCell::new(ks))));
                            }
                            _ => return Ok(Value::Array(Rc::new(RefCell::new(vec![])))),
                        }
                    } else if name == "map_values" {
                        match evaluated_args.get(0) {
                            Some(Value::Map(m)) => {
                                let b = m.borrow();
                                let vs: Vec<Value> = b.values().cloned().collect();
                                return Ok(Value::Array(Rc::new(RefCell::new(vs))));
                            }
                            _ => return Ok(Value::Array(Rc::new(RefCell::new(vec![])))),
                        }
                    } else if name == "map_remove" {
                        match (evaluated_args.get(0), evaluated_args.get(1)) {
                            (Some(Value::Map(m)), Some(k)) => {
                                let key = k.to_string();
                                let removed = m.borrow_mut().remove(&key).is_some();
                                return Ok(Value::Bool(removed));
                            }
                            _ => return Ok(Value::Bool(false)),
                        }
                    } else if name == "map_clear" {
                        if let Some(Value::Map(m)) = evaluated_args.get(0) {
                            m.borrow_mut().clear();
                        }
                        return Ok(Value::Void);
                    } else if name == "array_pop" {
                        if let Some(Value::Array(a)) = evaluated_args.get(0) {
                            let popped = a.borrow_mut().pop().unwrap_or(Value::Null);
                            return Ok(popped);
                        }
                        return Ok(Value::Null);
                    } else if name == "array_insert" {
                        if let (Some(Value::Array(a)), Some(Value::Int(idx)), Some(item)) = (evaluated_args.get(0), evaluated_args.get(1), evaluated_args.get(2)) {
                            let mut mut_a = a.borrow_mut();
                            let clamped_idx = (*idx as usize).min(mut_a.len());
                            mut_a.insert(clamped_idx, item.clone());
                        }
                        return Ok(Value::Void);
                    } else if name == "array_remove" {
                        if let (Some(Value::Array(a)), Some(Value::Int(idx))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let mut mut_a = a.borrow_mut();
                            let i = *idx as usize;
                            if i < mut_a.len() {
                                return Ok(mut_a.remove(i));
                            }
                        }
                        return Ok(Value::Null);
                    } else if name == "array_reverse" {
                        if let Some(Value::Array(a)) = evaluated_args.get(0) {
                            let mut rev: Vec<Value> = a.borrow().clone();
                            rev.reverse();
                            return Ok(Value::Array(Rc::new(RefCell::new(rev))));
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(vec![]))));
                    } else if name == "array_contains" {
                        if let (Some(Value::Array(a)), Some(item)) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let found = a.borrow().contains(item);
                            return Ok(Value::Bool(found));
                        }
                        return Ok(Value::Bool(false));
                    } else if name == "has" {
                        match (evaluated_args.get(0), evaluated_args.get(1)) {
                            (Some(Value::Map(m)), Some(k)) => {
                                let key = k.to_string();
                                let exists = m.borrow().contains_key(&key);
                                return Ok(Value::Bool(exists));
                            }
                            _ => return Ok(Value::Bool(false)),
                        }
                    } else if name == "kiwi_obfuscate" {
                        let code = match evaluated_args.get(0) {
                            Some(Value::Str(s)) => s,
                            _ => "",
                        };
                        let preset_str = match evaluated_args.get(1) {
                            Some(Value::Str(s)) => s.as_str(),
                            _ => "balanced",
                        };
                        let preset = match preset_str {
                            "fast" => kiwi_obf::Preset::Fast,
                            "advanced" => kiwi_obf::Preset::Advanced,
                            _ => kiwi_obf::Preset::Balanced,
                        };
                        let engine = kiwi_obf::Engine::new("luau");
                        let cfg = kiwi_obf::ObfuscationConfig {
                            preset,
                            rename_locals: true,
                            encode_strings: preset != kiwi_obf::Preset::Fast,
                            minify: true,
                            preserve_public_api: true,
                            seed: 987654321,
                        };
                        return match engine.obfuscate(code, cfg) {
                            Ok(res) => Ok(Value::Str(res.code)),
                            Err(e) => Err(RuntimeError { message: e, span: *span }),
                        };
                    } else if name == "Ok" {
                        let inner = evaluated_args.first().cloned().unwrap_or(Value::Void);
                        return Ok(Value::Result(Ok(Box::new(inner))));
                    } else if name == "Err" || name == "Error" {
                        let inner = evaluated_args.first().cloned().unwrap_or(Value::Str("Erreur".into()));
                        return Ok(Value::Result(Err(Box::new(inner))));
                    } else if name == "bytes_new" {
                        return Ok(Value::Bytes(Rc::new(RefCell::new(Vec::new()))));
                    } else if name == "bytes_with_capacity" {
                        let cap = match evaluated_args.get(0) {
                            Some(Value::Int(i)) => usize::try_from(*i).map_err(|_| RuntimeError {
                                message: "bytes_with_capacity() requires a non-negative capacity".into(),
                                span: *span,
                            })?,
                            _ => return Err(RuntimeError {
                                message: "bytes_with_capacity() expects an integer capacity".into(),
                                span: *span,
                            }),
                        };
                        if cap > MAX_DYNAMIC_BUFFER_BYTES {
                            return Err(RuntimeError {
                                message: format!("bytes_with_capacity() exceeds the {}-byte limit", MAX_DYNAMIC_BUFFER_BYTES),
                                span: *span,
                            });
                        }
                        return Ok(Value::Bytes(Rc::new(RefCell::new(Vec::with_capacity(cap)))));
                    } else if name == "bytes_from_array" {
                        let mut v = Vec::new();
                        if let Some(Value::Array(a)) = evaluated_args.get(0) {
                            for item in a.borrow().iter() {
                                if let Value::Int(i) = item {
                                    check_buffer_growth(v.len(), 1, *span, "bytes_from_array()")?;
                                    v.push((*i & 0xFF) as u8);
                                }
                            }
                        }
                        return Ok(Value::Bytes(Rc::new(RefCell::new(v))));
                    } else if name == "bytes_to_array" {
                        if let Some(Value::Bytes(b)) = evaluated_args.get(0) {
                            let bytes = b.borrow();
                            if bytes.len() > MAX_MATERIALIZED_RANGE_ITEMS as usize {
                                return Err(RuntimeError {
                                    message: format!("bytes_to_array() exceeds the {}-item limit", MAX_MATERIALIZED_RANGE_ITEMS),
                                    span: *span,
                                });
                            }
                            let arr = bytes.iter().map(|&byte| Value::Int(byte as i64)).collect();
                            return Ok(Value::Array(Rc::new(RefCell::new(arr))));
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(Vec::new()))));
                    } else if name == "bytes_write_u8" {
                        if let (Some(Value::Bytes(b)), Some(Value::Int(val))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let mut bytes = b.borrow_mut();
                            check_buffer_growth(bytes.len(), 1, *span, "bytes_write_u8()")?;
                            bytes.push((*val & 0xFF) as u8);
                        }
                        return Ok(Value::Void);
                    } else if name == "bytes_write_u16_le" {
                        if let (Some(Value::Bytes(b)), Some(Value::Int(val))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let bytes = (*val as u16).to_le_bytes();
                            let mut buffer = b.borrow_mut();
                            check_buffer_growth(buffer.len(), bytes.len(), *span, "bytes_write_u16_le()")?;
                            buffer.extend_from_slice(&bytes);
                        }
                        return Ok(Value::Void);
                    } else if name == "bytes_write_u32_le" {
                        if let (Some(Value::Bytes(b)), Some(val)) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let num = match val { Value::Int(i) => *i as u32, Value::Float(f) => *f as u32, _ => 0 };
                            let bytes = num.to_le_bytes();
                            let mut buffer = b.borrow_mut();
                            check_buffer_growth(buffer.len(), bytes.len(), *span, "bytes_write_u32_le()")?;
                            buffer.extend_from_slice(&bytes);
                        }
                        return Ok(Value::Void);
                    } else if name == "bytes_write_u64_le" {
                        if let (Some(Value::Bytes(b)), Some(val)) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let num = match val { Value::Int(i) => *i as u64, _ => 0 };
                            let bytes = num.to_le_bytes();
                            let mut buffer = b.borrow_mut();
                            check_buffer_growth(buffer.len(), bytes.len(), *span, "bytes_write_u64_le()")?;
                            buffer.extend_from_slice(&bytes);
                        }
                        return Ok(Value::Void);
                    } else if name == "bytes_write_u32_be" {
                        if let (Some(Value::Bytes(b)), Some(val)) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let num = match val { Value::Int(i) => *i as u32, _ => 0 };
                            let bytes = num.to_be_bytes();
                            let mut buffer = b.borrow_mut();
                            check_buffer_growth(buffer.len(), bytes.len(), *span, "bytes_write_u32_be()")?;
                            buffer.extend_from_slice(&bytes);
                        }
                        return Ok(Value::Void);
                    } else if name == "bytes_write_varint" {
                        if let (Some(Value::Bytes(b)), Some(val)) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let mut v = match val {
                                Value::Int(i) if *i >= 0 => *i as u64,
                                Value::Int(_) => return Err(RuntimeError {
                                    message: "bytes_write_varint() expects a non-negative integer".into(),
                                    span: *span,
                                }),
                                _ => return Err(RuntimeError {
                                    message: "bytes_write_varint() expects an integer".into(),
                                    span: *span,
                                }),
                            };
                            let mut encoded = Vec::with_capacity(10);
                            loop {
                                let mut byte = (v & 0x7F) as u8;
                                v >>= 7;
                                if v != 0 {
                                    byte |= 0x80;
                                }
                                encoded.push(byte);
                                if v == 0 { break; }
                            }
                            let mut mut_b = b.borrow_mut();
                            check_buffer_growth(mut_b.len(), encoded.len(), *span, "bytes_write_varint()")?;
                            mut_b.extend_from_slice(&encoded);
                        }
                        return Ok(Value::Void);
                    } else if name == "bytes_write_string" {
                        if let (Some(Value::Bytes(b)), Some(Value::Str(s))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let mut buffer = b.borrow_mut();
                            check_buffer_growth(buffer.len(), s.len(), *span, "bytes_write_string()")?;
                            buffer.extend_from_slice(s.as_bytes());
                        }
                        return Ok(Value::Void);
                    } else if name == "bytes_read_u8" {
                        if let (Some(Value::Bytes(b)), Some(Value::Int(off))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let o = *off as usize;
                            let bytes = b.borrow();
                            if o < bytes.len() {
                                return Ok(Value::Int(bytes[o] as i64));
                            }
                        }
                        return Ok(Value::Int(0));
                    } else if name == "bytes_read_u16_le" {
                        if let (Some(Value::Bytes(b)), Some(Value::Int(off))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let o = *off as usize;
                            let bytes = b.borrow();
                            if o.checked_add(2).is_some_and(|end| end <= bytes.len()) {
                                let val = u16::from_le_bytes([bytes[o], bytes[o + 1]]);
                                return Ok(Value::Int(val as i64));
                            }
                        }
                        return Ok(Value::Int(0));
                    } else if name == "bytes_read_u32_le" {
                        if let (Some(Value::Bytes(b)), Some(Value::Int(off))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let o = *off as usize;
                            let bytes = b.borrow();
                            if o.checked_add(4).is_some_and(|end| end <= bytes.len()) {
                                let val = u32::from_le_bytes([
                                    bytes[o],
                                    bytes[o + 1],
                                    bytes[o + 2],
                                    bytes[o + 3],
                                ]);
                                return Ok(Value::Int(val as i64));
                            }
                        }
                        return Ok(Value::Int(0));
                    } else if name == "bytes_read_varint" {
                        if let (Some(Value::Bytes(b)), Some(Value::Int(off))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let mut cur = usize::try_from(*off).map_err(|_| RuntimeError {
                                message: "bytes_read_varint() offset must be non-negative".into(),
                                span: *span,
                            })?;
                            let bytes = b.borrow();
                            if cur > bytes.len() {
                                return Err(RuntimeError {
                                    message: "bytes_read_varint() offset is out of bounds".into(),
                                    span: *span,
                                });
                            }
                            let mut result: u64 = 0;
                            let mut decoded = false;
                            for index in 0u32..10 {
                                if cur >= bytes.len() {
                                    return Err(RuntimeError {
                                        message: "bytes_read_varint() found a truncated value".into(),
                                        span: *span,
                                    });
                                }
                                let byte = bytes[cur];
                                cur += 1;
                                if index == 9 && byte > 1 {
                                    return Err(RuntimeError {
                                        message: "bytes_read_varint() value exceeds 64 bits".into(),
                                        span: *span,
                                    });
                                }
                                if index > 0 && byte == 0 {
                                    return Err(RuntimeError {
                                        message: "bytes_read_varint() value is not canonically encoded".into(),
                                        span: *span,
                                    });
                                }
                                result |= (u64::from(byte & 0x7F)) << (index * 7);
                                if (byte & 0x80) == 0 {
                                    decoded = true;
                                    break;
                                }
                            }
                            if !decoded {
                                return Err(RuntimeError {
                                    message: "bytes_read_varint() value exceeds 10 bytes".into(),
                                    span: *span,
                                });
                            }
                            let value = i64::try_from(result).map_err(|_| RuntimeError {
                                message: "bytes_read_varint() value exceeds Kiwi's signed integer range".into(),
                                span: *span,
                            })?;
                            return Ok(Value::Array(Rc::new(RefCell::new(vec![
                                Value::Int(value),
                                Value::Int(cur as i64),
                            ]))));
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(vec![Value::Int(0), Value::Int(0)]))));
                    } else if name == "bytes_len" {
                        if let Some(Value::Bytes(b)) = evaluated_args.get(0) {
                            return Ok(Value::Int(b.borrow().len() as i64));
                        }
                        return Ok(Value::Int(0));
                    } else if name == "bytes_to_hex" {
                        if let Some(Value::Bytes(b)) = evaluated_args.get(0) {
                            let bytes = b.borrow();
                            if bytes.len() > MAX_DYNAMIC_BUFFER_BYTES / 2 {
                                return Err(RuntimeError {
                                    message: format!("bytes_to_hex() output exceeds the {}-byte limit", MAX_DYNAMIC_BUFFER_BYTES),
                                    span: *span,
                                });
                            }
                            let mut h = String::with_capacity(bytes.len() * 2);
                            const HEX_DIGITS: &[u8; 16] = b"0123456789abcdef";
                            for byte in bytes.iter() {
                                h.push(HEX_DIGITS[(*byte >> 4) as usize] as char);
                                h.push(HEX_DIGITS[(*byte & 0x0F) as usize] as char);
                            }
                            return Ok(Value::Str(h));
                        }
                        return Ok(Value::Str("".into()));
                    } else if name == "bytes_from_hex" {
                        if let Some(Value::Str(s)) = evaluated_args.get(0) {
                            let mut v = Vec::new();
                            let mut chars = s.chars().filter(|character| !character.is_ascii_whitespace());
                            loop {
                                let Some(high) = chars.next() else { break };
                                let low = chars.next().ok_or_else(|| RuntimeError {
                                    message: "bytes_from_hex() requires an even number of hexadecimal digits".into(),
                                    span: *span,
                                })?;
                                let high = high.to_digit(16).filter(|_| high.is_ascii()).ok_or_else(|| RuntimeError {
                                    message: "bytes_from_hex() received a non-hexadecimal character".into(),
                                    span: *span,
                                })?;
                                let low = low.to_digit(16).filter(|_| low.is_ascii()).ok_or_else(|| RuntimeError {
                                    message: "bytes_from_hex() received a non-hexadecimal character".into(),
                                    span: *span,
                                })?;
                                check_buffer_growth(v.len(), 1, *span, "bytes_from_hex()")?;
                                v.push(((high << 4) | low) as u8);
                            }
                            return Ok(Value::Bytes(Rc::new(RefCell::new(v))));
                        }
                        return Ok(Value::Bytes(Rc::new(RefCell::new(Vec::new()))));
                    } else if name == "rotl" {
                        let val = match evaluated_args.get(0) { Some(Value::Int(i)) => *i as u32, _ => 0 };
                        let n = match evaluated_args.get(1) { Some(Value::Int(i)) => *i as u32, _ => 0 };
                        return Ok(Value::Int(val.rotate_left(n) as i64));
                    } else if name == "rotr" {
                        let val = match evaluated_args.get(0) { Some(Value::Int(i)) => *i as u32, _ => 0 };
                        let n = match evaluated_args.get(1) { Some(Value::Int(i)) => *i as u32, _ => 0 };
                        return Ok(Value::Int(val.rotate_right(n) as i64));
                    } else if name == "set_new" {
                        return Ok(Value::Map(Rc::new(RefCell::new(HashMap::new()))));
                    } else if name == "set_add" {
                        if let (Some(Value::Map(m)), Some(item)) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            m.borrow_mut().insert(item.to_string(), Value::Bool(true));
                        }
                        return Ok(Value::Void);
                    } else if name == "set_has" {
                        if let (Some(Value::Map(m)), Some(item)) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let exists = m.borrow().contains_key(&item.to_string());
                            return Ok(Value::Bool(exists));
                        }
                        return Ok(Value::Bool(false));
                    } else if name == "set_remove" {
                        if let (Some(Value::Map(m)), Some(item)) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            m.borrow_mut().remove(&item.to_string());
                        }
                        return Ok(Value::Void);
                    } else if name == "set_len" {
                        if let Some(Value::Map(m)) = evaluated_args.get(0) {
                            return Ok(Value::Int(m.borrow().len() as i64));
                        }
                        return Ok(Value::Int(0));
                    } else if name == "set_to_array" {
                        if let Some(Value::Map(m)) = evaluated_args.get(0) {
                            let items: Vec<Value> = m.borrow().keys().map(|k| Value::Str(k.clone())).collect();
                            return Ok(Value::Array(Rc::new(RefCell::new(items))));
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(Vec::new()))));
                    } else if name == "bitset_new" {
                        let size = match evaluated_args.get(0) {
                            Some(Value::Int(i)) => usize::try_from(*i).map_err(|_| RuntimeError {
                                message: "bitset_new() size must be non-negative".into(),
                                span: *span,
                            })?,
                            _ => 64,
                        };
                        if size > MAX_MATERIALIZED_RANGE_ITEMS as usize {
                            return Err(RuntimeError {
                                message: format!("bitset_new() exceeds the {}-bit limit", MAX_MATERIALIZED_RANGE_ITEMS),
                                span: *span,
                            });
                        }
                        let word_count = (size.saturating_add(63) / 64).max(1);
                        let words = vec![Value::Int(0); word_count];
                        return Ok(Value::Array(Rc::new(RefCell::new(words))));
                    } else if name == "bitset_set" {
                        if let (Some(Value::Array(a)), Some(Value::Int(idx)), Some(Value::Bool(v))) = (evaluated_args.get(0), evaluated_args.get(1), evaluated_args.get(2)) {
                            let i = usize::try_from(*idx).map_err(|_| RuntimeError {
                                message: "bitset_set() index must be non-negative".into(),
                                span: *span,
                            })?;
                            if i >= MAX_MATERIALIZED_RANGE_ITEMS as usize {
                                return Err(RuntimeError {
                                    message: format!("bitset_set() index exceeds the {}-bit limit", MAX_MATERIALIZED_RANGE_ITEMS),
                                    span: *span,
                                });
                            }
                            let word_idx = i / 64;
                            let bit_idx = (i % 64) as u32;
                            let mut b = a.borrow_mut();
                            while b.len() <= word_idx { b.push(Value::Int(0)); }
                            if let Value::Int(ref mut w) = b[word_idx] {
                                let mask = 1i64.wrapping_shl(bit_idx);
                                if *v { *w |= mask; } else { *w &= !mask; }
                            }
                        }
                        return Ok(Value::Void);
                    } else if name == "bitset_get" {
                        if let (Some(Value::Array(a)), Some(Value::Int(idx))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let Ok(i) = usize::try_from(*idx) else { return Ok(Value::Bool(false)) };
                            if i >= MAX_MATERIALIZED_RANGE_ITEMS as usize {
                                return Ok(Value::Bool(false));
                            }
                            let word_idx = i / 64;
                            let bit_idx = (i % 64) as u32;
                            let b = a.borrow();
                            if word_idx < b.len() {
                                if let Value::Int(w) = b[word_idx] {
                                    let mask = 1i64.wrapping_shl(bit_idx);
                                    return Ok(Value::Bool((w & mask) != 0));
                                }
                            }
                        }
                        return Ok(Value::Bool(false));
                    } else if name == "bitset_union" {
                        if let (Some(Value::Array(a1)), Some(Value::Array(a2))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let b1 = a1.borrow();
                            let b2 = a2.borrow();
                            let max_len = b1.len().max(b2.len());
                            let mut out = Vec::with_capacity(max_len);
                            for i in 0..max_len {
                                let w1 = match b1.get(i) { Some(Value::Int(w)) => *w, _ => 0 };
                                let w2 = match b2.get(i) { Some(Value::Int(w)) => *w, _ => 0 };
                                out.push(Value::Int(w1 | w2));
                            }
                            return Ok(Value::Array(Rc::new(RefCell::new(out))));
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(Vec::new()))));
                    } else if name == "bitset_intersect" {
                        if let (Some(Value::Array(a1)), Some(Value::Array(a2))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let b1 = a1.borrow();
                            let b2 = a2.borrow();
                            let min_len = b1.len().min(b2.len());
                            let mut out = Vec::with_capacity(min_len);
                            for i in 0..min_len {
                                let w1 = match b1.get(i) { Some(Value::Int(w)) => *w, _ => 0 };
                                let w2 = match b2.get(i) { Some(Value::Int(w)) => *w, _ => 0 };
                                out.push(Value::Int(w1 & w2));
                            }
                            return Ok(Value::Array(Rc::new(RefCell::new(out))));
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(Vec::new()))));
                    } else if name == "bitset_count" {
                        if let Some(Value::Array(a)) = evaluated_args.get(0) {
                            let mut count = 0i64;
                            for item in a.borrow().iter() {
                                if let Value::Int(w) = item {
                                    count = count.saturating_add((*w as u64).count_ones() as i64);
                                }
                            }
                            return Ok(Value::Int(count));
                        }
                        return Ok(Value::Int(0));
                    } else if name == "bitset_to_array" {
                        if let Some(Value::Array(a)) = evaluated_args.get(0) {
                            let mut indices = Vec::new();
                            for (w_idx, item) in a.borrow().iter().enumerate() {
                                if let Value::Int(w) = item {
                                    let mut word = *w as u64;
                                    while word != 0 {
                                        if indices.len() >= MAX_MATERIALIZED_RANGE_ITEMS as usize {
                                            return Err(RuntimeError {
                                                message: format!("bitset_to_array() exceeds the {}-item limit", MAX_MATERIALIZED_RANGE_ITEMS),
                                                span: *span,
                                            });
                                        }
                                        let trailing = word.trailing_zeros();
                                        let bit_index = w_idx
                                            .checked_mul(64)
                                            .and_then(|base| base.checked_add(trailing as usize))
                                            .and_then(|index| i64::try_from(index).ok())
                                            .ok_or_else(|| RuntimeError {
                                                message: "bitset_to_array() bit index exceeds Kiwi's integer range".into(),
                                                span: *span,
                                            })?;
                                        indices.push(Value::Int(bit_index));
                                        word &= !(1u64 << trailing);
                                    }
                                }
                            }
                            return Ok(Value::Array(Rc::new(RefCell::new(indices))));
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(Vec::new()))));
                    } else if name == "arena_new" {
                        return Ok(Value::Array(Rc::new(RefCell::new(Vec::new()))));
                    } else if name == "arena_alloc" {
                        if let (Some(Value::Array(a)), Some(item)) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let mut b = a.borrow_mut();
                            if b.len() >= MAX_MATERIALIZED_RANGE_ITEMS as usize {
                                return Err(RuntimeError {
                                    message: format!("arena_alloc() exceeds the {}-item limit", MAX_MATERIALIZED_RANGE_ITEMS),
                                    span: *span,
                                });
                            }
                            let id = b.len() as i64;
                            b.push(item.clone());
                            return Ok(Value::Int(id));
                        }
                        return Ok(Value::Int(-1));
                    } else if name == "arena_get" {
                        if let (Some(Value::Array(a)), Some(Value::Int(id))) = (evaluated_args.get(0), evaluated_args.get(1)) {
                            let b = a.borrow();
                            let idx = *id as usize;
                            if idx < b.len() {
                                return Ok(b[idx].clone());
                            }
                        }
                        return Ok(Value::Null);
                    } else if name == "arena_set" {
                        if let (Some(Value::Array(a)), Some(Value::Int(id)), Some(item)) = (evaluated_args.get(0), evaluated_args.get(1), evaluated_args.get(2)) {
                            let mut b = a.borrow_mut();
                            let idx = *id as usize;
                            if idx < b.len() {
                                b[idx] = item.clone();
                            }
                        }
                        return Ok(Value::Void);
                    } else if name == "arena_len" {
                        if let Some(Value::Array(a)) = evaluated_args.get(0) {
                            return Ok(Value::Int(a.borrow().len() as i64));
                        }
                        return Ok(Value::Int(0));
                    } else if name == "arena_clear" {
                        if let Some(Value::Array(a)) = evaluated_args.get(0) {
                            a.borrow_mut().clear();
                        }
                        return Ok(Value::Void);
                    } else if name == "ffi_load" {
                        let lib_name = match evaluated_args.first() {
                            Some(Value::Str(name)) if !name.is_empty() => name,
                            Some(Value::Str(_)) => {
                                return Err(RuntimeError { message: "ffi_load() requires a non-empty library name".into(), span: *span });
                            }
                            _ => {
                                return Err(RuntimeError { message: "ffi_load() expects a string library name".into(), span: *span });
                            }
                        };
                        #[cfg(windows)]
                        let handle = {
                            use std::os::windows::ffi::OsStrExt;
                            if lib_name.contains('\0') {
                                return Err(RuntimeError { message: "Library name contains a null byte".into(), span: *span });
                            }
                            let wide_name: Vec<u16> = std::ffi::OsStr::new(lib_name).encode_wide().chain(Some(0)).collect();
                            unsafe { LoadLibraryW(wide_name.as_ptr()) }
                        };
                        #[cfg(unix)]
                        let handle = {
                            let c_name = CString::new(lib_name.as_bytes()).map_err(|_| RuntimeError {
                                message: "Library name contains a null byte".into(),
                                span: *span,
                            })?;
                            unsafe { dlopen(c_name.as_ptr(), 2) }
                        };
                        #[cfg(not(any(windows, unix)))]
                        return Err(RuntimeError {
                            message: "Dynamic library loading is not supported on this platform".into(),
                            span: *span,
                        });
                        #[cfg(any(windows, unix))]
                        {
                            if handle.is_null() {
                                #[cfg(windows)]
                                let detail = std::io::Error::last_os_error().to_string();
                                #[cfg(unix)]
                                let detail = {
                                    let error = unsafe { dlerror() };
                                    if error.is_null() {
                                        "dynamic loader returned no error detail".to_string()
                                    } else {
                                        unsafe { std::ffi::CStr::from_ptr(error) }.to_string_lossy().into_owned()
                                    }
                                };
                                return Err(RuntimeError {
                                    message: format!("Could not load dynamic library '{}': {}", lib_name, detail),
                                    span: *span,
                                });
                            }
                            let public_handle = register_ffi_library(handle as usize).map_err(|message| RuntimeError {
                                message,
                                span: *span,
                            })?;
                            return Ok(Value::Int(public_handle));
                        }
                    } else if name == "ffi_unload" {
                        let public_handle = match evaluated_args.first() {
                            Some(Value::Int(handle)) if *handle > 0 => *handle,
                            _ => return Ok(Value::Bool(false)),
                        };
                        #[cfg(any(windows, unix))]
                        {
                            let removed = {
                                let mut libraries = FFI_LIBRARIES.lock().map_err(|_| RuntimeError {
                                    message: "FFI library table was poisoned by an earlier panic".into(),
                                    span: *span,
                                })?;
                                libraries.as_mut().and_then(|libraries| libraries.remove(&public_handle))
                            };
                            let unloaded = removed.is_some();
                            drop(removed);
                            return Ok(Value::Bool(unloaded));
                        }
                        #[cfg(not(any(windows, unix)))]
                        return Err(RuntimeError {
                            message: "Dynamic library unloading is not supported on this platform".into(),
                            span: *span,
                        });
                    } else if name == "ffi_call" {
                        let public_handle = match evaluated_args.first() {
                            Some(Value::Int(handle)) if *handle > 0 => *handle,
                            _ => return Err(RuntimeError {
                            message: "ffi_call() received an invalid library handle".into(),
                            span: *span,
                            }),
                        };
                        #[cfg(any(windows, unix))]
                        let library = get_ffi_library(public_handle).map_err(|message| RuntimeError {
                            message,
                            span: *span,
                        })?;
                        #[cfg(any(windows, unix))]
                        let raw_handle = library.raw_handle as *mut std::ffi::c_void;
                        let symbol_name = match evaluated_args.get(1) {
                            Some(Value::Str(symbol)) if !symbol.is_empty() => symbol,
                            _ => {
                                return Err(RuntimeError { message: "ffi_call() expects a non-empty symbol name".into(), span: *span });
                            }
                        };
                        let c_symbol = CString::new(symbol_name.as_bytes()).map_err(|_| RuntimeError {
                            message: "FFI symbol name contains a null byte".into(),
                            span: *span,
                        })?;
                        #[cfg(windows)]
                        let fn_ptr = unsafe { GetProcAddress(raw_handle, c_symbol.as_ptr()) };
                        #[cfg(unix)]
                        let fn_ptr = unsafe { dlsym(raw_handle, c_symbol.as_ptr()) };
                        #[cfg(not(any(windows, unix)))]
                        return Err(RuntimeError {
                            message: "Dynamic library calls are not supported on this platform".into(),
                            span: *span,
                        });
                        #[cfg(any(windows, unix))]
                        {
                            if fn_ptr.is_null() {
                                return Err(RuntimeError {
                                    message: format!("FFI symbol not found: '{}'", symbol_name),
                                    span: *span,
                                });
                            }

                            let raw_args = match evaluated_args.get(2) {
                                Some(Value::Array(args)) => args.borrow().clone(),
                                _ => {
                                    return Err(RuntimeError { message: "ffi_call() expects an array of arguments".into(), span: *span });
                                }
                            };
                            if raw_args.len() > 6 {
                                return Err(RuntimeError { message: "ffi_call() supports at most six arguments".into(), span: *span });
                            }

                            let mut arg_vals = Vec::with_capacity(raw_args.len());
                            let mut owned_buffers: Vec<Vec<u8>> = Vec::new();
                            for arg in &raw_args {
                                let value = match arg {
                                    Value::Int(value) => *value,
                                    Value::Bool(value) => i64::from(*value),
                                    Value::Str(value) => {
                                        let mut buffer = value.as_bytes().to_vec();
                                        buffer.push(0);
                                        let pointer = buffer.as_ptr() as usize as i64;
                                        owned_buffers.push(buffer);
                                        pointer
                                    }
                                    Value::Bytes(value) => {
                                        let mut buffer = value.borrow().clone();
                                        buffer.push(0);
                                        let pointer = buffer.as_ptr() as usize as i64;
                                        owned_buffers.push(buffer);
                                        pointer
                                    }
                                    _ => {
                                        return Err(RuntimeError {
                                            message: "FFI arguments must be integers, booleans, strings, or byte buffers".into(),
                                            span: *span,
                                        });
                                    }
                                };
                                arg_vals.push(value);
                            }

                            macro_rules! invoke_ffi {
                                ($return_type:ty) => {{
                                    match arg_vals.len() {
                                        0 => { let function: extern "C" fn() -> $return_type = std::mem::transmute(fn_ptr); function() }
                                        1 => { let function: extern "C" fn(i64) -> $return_type = std::mem::transmute(fn_ptr); function(arg_vals[0]) }
                                        2 => { let function: extern "C" fn(i64, i64) -> $return_type = std::mem::transmute(fn_ptr); function(arg_vals[0], arg_vals[1]) }
                                        3 => { let function: extern "C" fn(i64, i64, i64) -> $return_type = std::mem::transmute(fn_ptr); function(arg_vals[0], arg_vals[1], arg_vals[2]) }
                                        4 => { let function: extern "C" fn(i64, i64, i64, i64) -> $return_type = std::mem::transmute(fn_ptr); function(arg_vals[0], arg_vals[1], arg_vals[2], arg_vals[3]) }
                                        5 => { let function: extern "C" fn(i64, i64, i64, i64, i64) -> $return_type = std::mem::transmute(fn_ptr); function(arg_vals[0], arg_vals[1], arg_vals[2], arg_vals[3], arg_vals[4]) }
                                        6 => { let function: extern "C" fn(i64, i64, i64, i64, i64, i64) -> $return_type = std::mem::transmute(fn_ptr); function(arg_vals[0], arg_vals[1], arg_vals[2], arg_vals[3], arg_vals[4], arg_vals[5]) }
                                        _ => unreachable!(),
                                    }
                                }};
                            }

                            let return_type = match evaluated_args.get(3) {
                                Some(Value::Str(return_type)) => return_type.as_str(),
                                _ => {
                                    return Err(RuntimeError { message: "ffi_call() expects a return type string".into(), span: *span });
                                }
                            };
                            let result = match return_type {
                                "void" => {
                                    let _: () = unsafe { invoke_ffi!(()); };
                                    Value::Void
                                }
                                "bool" => Value::Bool(unsafe { invoke_ffi!(i32) } != 0),
                                "i32" => Value::Int(unsafe { invoke_ffi!(i32) } as i64),
                                "u8" => Value::Int(unsafe { invoke_ffi!(u8) } as i64),
                                "u32" => Value::Int(unsafe { invoke_ffi!(u32) } as i64),
                                "i64" => Value::Int(unsafe { invoke_ffi!(i64) }),
                                "u64" => {
                                    let value = unsafe { invoke_ffi!(u64) };
                                    Value::Int(i64::try_from(value).map_err(|_| RuntimeError {
                                        message: "FFI u64 result is outside Kiwi's signed integer range".into(),
                                        span: *span,
                                    })?)
                                }
                                "f64" => Value::Float(unsafe { invoke_ffi!(f64) }),
                                _ => {
                                    return Err(RuntimeError {
                                        message: format!("Unsupported FFI return type '{}'", return_type),
                                        span: *span,
                                    });
                                }
                            };
                            let _keep_buffers_alive_until_call_returns = owned_buffers;
                            return Ok(result);
                        }
                    } else if name == "fs_exists" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Bool(std::path::Path::new(path).exists()));
                    } else if name == "fs_is_dir" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Bool(std::path::Path::new(path).is_dir()));
                    } else if name == "fs_list_dir" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "." };
                        let mut entries = Vec::new();
                        if let Ok(rd) = std::fs::read_dir(path) {
                            for entry in rd.flatten() {
                                if let Ok(s) = entry.file_name().into_string() {
                                    entries.push(Value::Str(s));
                                }
                            }
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(entries))));
                    } else if name == "fs_create_dir" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Bool(std::fs::create_dir_all(path).is_ok()));
                    } else if name == "fs_remove" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let p = std::path::Path::new(path);
                        let res = if p.is_dir() { std::fs::remove_dir_all(p) } else { std::fs::remove_file(p) };
                        return Ok(Value::Bool(res.is_ok()));
                    } else if name == "fs_remove_dir_all" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Bool(std::fs::remove_dir_all(path).is_ok()));
                    } else if name == "fs_write" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let content = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Bool(std::fs::write(path, content).is_ok()));
                    } else if name == "fs_read" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let content = std::fs::read_to_string(path).unwrap_or_default();
                        return Ok(Value::Str(content));
                    } else if name == "fs_append" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let content = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        use std::io::Write;
                        let res = std::fs::OpenOptions::new().create(true).append(true).open(path)
                            .and_then(|mut f| f.write_all(content.as_bytes()));
                        return Ok(Value::Bool(res.is_ok()));
                    } else if name == "fs_read_bytes" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let bytes = std::fs::read(path).unwrap_or_default();
                        return Ok(Value::Bytes(Rc::new(RefCell::new(bytes))));
                    } else if name == "fs_write_bytes" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        if let Some(Value::Bytes(b)) = evaluated_args.get(1) {
                            let res = std::fs::write(path, &*b.borrow());
                            return Ok(Value::Bool(res.is_ok()));
                        }
                        return Ok(Value::Bool(false));
                    } else if name == "fs_copy" {
                        let src = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let dst = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Bool(std::fs::copy(src, dst).is_ok()));
                    } else if name == "fs_symlink" {
                        let target = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let link_path = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        #[cfg(unix)]
                        {
                            return Ok(Value::Bool(std::os::unix::fs::symlink(target, link_path).is_ok()));
                        }
                        #[cfg(windows)]
                        {
                            let res = if std::path::Path::new(target).is_dir() {
                                std::os::windows::fs::symlink_dir(target, link_path)
                            } else {
                                std::os::windows::fs::symlink_file(target, link_path)
                            };
                            return Ok(Value::Bool(res.is_ok()));
                        }
                        #[cfg(not(any(unix, windows)))]
                        return Ok(Value::Bool(false));
                    } else if name == "fs_read_link" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let res = std::fs::read_link(path).map(|p| p.to_string_lossy().to_string().replace('\\', "/")).unwrap_or_default();
                        return Ok(Value::Str(res));
                    } else if name == "fs_chmod" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let mode = match evaluated_args.get(1) { Some(Value::Int(m)) => *m as u32, _ => 0o755 };
                        #[cfg(unix)]
                        {
                            use std::os::unix::fs::PermissionsExt;
                            let res = std::fs::set_permissions(path, std::fs::Permissions::from_mode(mode));
                            return Ok(Value::Bool(res.is_ok()));
                        }
                        #[cfg(not(unix))]
                        {
                            let _ = (path, mode);
                            return Ok(Value::Bool(true));
                        }
                    } else if name == "fs_walk_dir" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "." };
                        let mut entries = Vec::new();
                        walk_dir_recursive(std::path::Path::new(path), &mut entries);
                        return Ok(Value::Array(Rc::new(RefCell::new(entries))));
                    } else if name == "fs_metadata" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let mut meta_map = HashMap::new();
                        if let Ok(meta) = std::fs::symlink_metadata(path) {
                            meta_map.insert("size".to_string(), Value::Int(meta.len() as i64));
                            meta_map.insert("is_dir".to_string(), Value::Bool(meta.is_dir()));
                            meta_map.insert("is_file".to_string(), Value::Bool(meta.is_file()));
                            meta_map.insert("is_symlink".to_string(), Value::Bool(meta.file_type().is_symlink()));
                            meta_map.insert("readonly".to_string(), Value::Bool(meta.permissions().readonly()));
                        } else {
                            meta_map.insert("size".to_string(), Value::Int(0));
                            meta_map.insert("is_dir".to_string(), Value::Bool(false));
                            meta_map.insert("is_file".to_string(), Value::Bool(false));
                            meta_map.insert("is_symlink".to_string(), Value::Bool(false));
                            meta_map.insert("readonly".to_string(), Value::Bool(false));
                        }
                        return Ok(Value::Map(Rc::new(RefCell::new(meta_map))));
                    } else if name == "env_get" {
                        let key = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Str(std::env::var(key).unwrap_or_default()));
                    } else if name == "env_set" {
                        let key = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let val = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        std::env::set_var(key, val);
                        return Ok(Value::Void);
                    } else if name == "env_remove" {
                        let key = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        std::env::remove_var(key);
                        return Ok(Value::Void);
                    } else if name == "env_all" {
                        let mut all_vars = HashMap::new();
                        for (k, v) in std::env::vars() {
                            all_vars.insert(k, Value::Str(v));
                        }
                        return Ok(Value::Map(Rc::new(RefCell::new(all_vars))));
                    } else if name == "env_args" {
                        let args: Vec<Value> = std::env::args().map(Value::Str).collect();
                        return Ok(Value::Array(Rc::new(RefCell::new(args))));
                    } else if name == "sys_os" {
                        return Ok(Value::Str(std::env::consts::OS.to_string()));
                    } else if name == "sys_arch" {
                        return Ok(Value::Str(std::env::consts::ARCH.to_string()));
                    } else if name == "sys_cpu_count" {
                        let count = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(1) as i64;
                        return Ok(Value::Int(count));
                    } else if name == "time_now_ms" {
                        use std::time::SystemTime;
                        let ms = SystemTime::now()
                            .duration_since(SystemTime::UNIX_EPOCH)
                            .unwrap_or_default()
                            .as_millis()
                            .min(i64::MAX as u128) as i64;
                        return Ok(Value::Int(ms));
                    } else if name == "time_now_unix" {
                        use std::time::SystemTime;
                        let sec = SystemTime::now()
                            .duration_since(SystemTime::UNIX_EPOCH)
                            .unwrap_or_default()
                            .as_secs()
                            .min(i64::MAX as u64) as i64;
                        return Ok(Value::Int(sec));
                    } else if name == "time_sleep" || name == "sleep" {
                        let ms = match evaluated_args.get(0) { Some(Value::Int(i)) => *i.max(&0) as u64, _ => 0 };
                        std::thread::sleep(std::time::Duration::from_millis(ms));
                        return Ok(Value::Void);
                    } else if name == "process_exec" {
                        let cmd_str = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let mut cmd = Command::new(cmd_str);
                        if let Some(Value::Array(a)) = evaluated_args.get(1) {
                            for item in a.borrow().iter() {
                                cmd.arg(item.to_string());
                            }
                        }
                        let mut out_map = HashMap::new();
                        match cmd.output() {
                            Ok(output) => {
                                out_map.insert("stdout".to_string(), Value::Str(String::from_utf8_lossy(&output.stdout).to_string()));
                                out_map.insert("stderr".to_string(), Value::Str(String::from_utf8_lossy(&output.stderr).to_string()));
                                out_map.insert("code".to_string(), Value::Int(output.status.code().unwrap_or(-1) as i64));
                                out_map.insert("success".to_string(), Value::Bool(output.status.success()));
                            }
                            Err(e) => {
                                out_map.insert("stdout".to_string(), Value::Str("".into()));
                                out_map.insert("stderr".to_string(), Value::Str(e.to_string()));
                                out_map.insert("code".to_string(), Value::Int(-1));
                                out_map.insert("success".to_string(), Value::Bool(false));
                            }
                        }
                        return Ok(Value::Map(Rc::new(RefCell::new(out_map))));
                    } else if name == "process_exec_piped" {
                        let cmd_str = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let stdin_str = match evaluated_args.get(2) { Some(Value::Str(s)) => s.clone(), _ => "".into() };
                        let mut cmd = Command::new(cmd_str);
                        if let Some(Value::Array(a)) = evaluated_args.get(1) {
                            for item in a.borrow().iter() {
                                cmd.arg(item.to_string());
                            }
                        }
                        cmd.stdin(std::process::Stdio::piped());
                        cmd.stdout(std::process::Stdio::piped());
                        cmd.stderr(std::process::Stdio::piped());

                        let mut out_map = HashMap::new();
                        match cmd.spawn() {
                            Ok(mut child) => {
                                if let Some(mut stdin) = child.stdin.take() {
                                    let _ = stdin.write_all(stdin_str.as_bytes());
                                }
                                match child.wait_with_output() {
                                    Ok(output) => {
                                        out_map.insert("stdout".to_string(), Value::Str(String::from_utf8_lossy(&output.stdout).to_string()));
                                        out_map.insert("stderr".to_string(), Value::Str(String::from_utf8_lossy(&output.stderr).to_string()));
                                        out_map.insert("code".to_string(), Value::Int(output.status.code().unwrap_or(-1) as i64));
                                        out_map.insert("success".to_string(), Value::Bool(output.status.success()));
                                    }
                                    Err(e) => {
                                        out_map.insert("stdout".to_string(), Value::Str("".into()));
                                        out_map.insert("stderr".to_string(), Value::Str(e.to_string()));
                                        out_map.insert("code".to_string(), Value::Int(-1));
                                        out_map.insert("success".to_string(), Value::Bool(false));
                                    }
                                }
                            }
                            Err(e) => {
                                out_map.insert("stdout".to_string(), Value::Str("".into()));
                                out_map.insert("stderr".to_string(), Value::Str(e.to_string()));
                                out_map.insert("code".to_string(), Value::Int(-1));
                                out_map.insert("success".to_string(), Value::Bool(false));
                            }
                        }
                        return Ok(Value::Map(Rc::new(RefCell::new(out_map))));
                    } else if name == "json_parse" {
                        let json_str = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "{}" };
                        match serde_json::from_str::<serde_json::Value>(json_str) {
                            Ok(jval) => return Ok(json_to_kiwi_value(jval)),
                            Err(_) => return Ok(Value::Null),
                        }
                    } else if name == "json_stringify" {
                        let target = evaluated_args.get(0).unwrap_or(&Value::Null);
                        let jval = kiwi_value_to_json(target);
                        return Ok(Value::Str(serde_json::to_string_pretty(&jval).unwrap_or_default()));
                    } else if name == "ini_parse" {
                        let text = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(ini_parse_str(text));
                    } else if name == "ini_stringify" {
                        let target = evaluated_args.get(0).unwrap_or(&Value::Null);
                        return Ok(Value::Str(ini_stringify_val(target)));
                    } else if name == "kv_parse" {
                        let text = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let sep = match evaluated_args.get(1) { Some(Value::Str(s)) => s.as_str(), _ => "=" };
                        return Ok(kv_parse_str(text, sep));
                    } else if name == "kv_stringify" {
                        let target = evaluated_args.get(0).unwrap_or(&Value::Null);
                        let sep = match evaluated_args.get(1) { Some(Value::Str(s)) => s.as_str(), _ => "=" };
                        return Ok(Value::Str(kv_stringify_val(target, sep)));
                    } else if name == "toml_parse" {
                        let toml_str = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        match toml::from_str::<toml::Value>(toml_str) {
                            Ok(tval) => return Ok(toml_to_kiwi_value(tval)),
                            Err(_) => return Ok(Value::Null),
                        }
                    } else if name == "toml_stringify" {
                        let target = evaluated_args.get(0).unwrap_or(&Value::Null);
                        let tval = kiwi_value_to_toml(target);
                        return Ok(Value::Str(toml::to_string_pretty(&tval).unwrap_or_default()));
                    } else if name == "regex_match" {
                        let pat = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let txt = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        let matched = Regex::new(pat).map(|re| re.is_match(txt)).unwrap_or(false);
                        return Ok(Value::Bool(matched));
                    } else if name == "regex_find" {
                        let pat = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let txt = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        let found = Regex::new(pat)
                            .ok()
                            .and_then(|re| re.find(txt).map(|m| m.as_str().to_string()))
                            .unwrap_or_default();
                        return Ok(Value::Str(found));
                    } else if name == "regex_find_all" {
                        let pat = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let txt = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        let items: Vec<Value> = Regex::new(pat)
                            .map(|re| re.find_iter(txt).map(|m| Value::Str(m.as_str().to_string())).collect())
                            .unwrap_or_default();
                        return Ok(Value::Array(Rc::new(RefCell::new(items))));
                    } else if name == "regex_captures" {
                        let pat = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let txt = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        let mut groups = Vec::new();
                        if let Ok(re) = Regex::new(pat) {
                            if let Some(caps) = re.captures(txt) {
                                for i in 1..caps.len() {
                                    let g = caps.get(i).map(|m| m.as_str().to_string()).unwrap_or_default();
                                    groups.push(Value::Str(g));
                                }
                            }
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(groups))));
                    } else if name == "regex_replace" {
                        let pat = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let repl = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        let txt = match evaluated_args.get(2) { Some(Value::Str(s)) => s, _ => "" };
                        let res = Regex::new(pat).map(|re| re.replace_all(txt, repl).to_string()).unwrap_or_else(|_| txt.to_string());
                        return Ok(Value::Str(res));
                    } else if name == "str_starts_with" {
                        let s = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let prefix = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Bool(s.starts_with(prefix)));
                    } else if name == "str_ends_with" {
                        let s = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let suffix = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Bool(s.ends_with(suffix)));
                    } else if name == "str_contains" {
                        let s = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let needle = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Bool(s.contains(needle)));
                    } else if name == "str_index_of" {
                        let s = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let needle = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        let idx = s
                            .find(needle)
                            .map(|byte_index| s[..byte_index].chars().count() as i64)
                            .unwrap_or(-1);
                        return Ok(Value::Int(idx));
                    } else if name == "str_lines" {
                        let s = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let lines: Vec<Value> = s.lines().map(|l| Value::Str(l.to_string())).collect();
                        return Ok(Value::Array(Rc::new(RefCell::new(lines))));
                    } else if name == "str_to_lower" {
                        let s = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Str(s.to_lowercase()));
                    } else if name == "str_to_upper" {
                        let s = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(Value::Str(s.to_uppercase()));
                    } else if name == "str_pad_left" {
                        let s = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let width = match evaluated_args.get(1) { Some(Value::Int(w)) if *w > 0 => usize::try_from(*w).unwrap_or(usize::MAX), _ => 0 };
                        let pad = match evaluated_args.get(2) { Some(Value::Str(p)) => p.as_str(), _ => " " };
                        let current_width = s.chars().count();
                        if current_width >= width || pad.is_empty() {
                            return Ok(Value::Str(s.to_string()));
                        }
                        let pad_count = width - current_width;
                        let pad_width = pad.chars().count();
                        let repetitions = pad_count / pad_width + (pad_count % pad_width != 0) as usize;
                        let padding = bounded_string_repeat(pad, repetitions, *span, "str_pad_left()")?;
                        let sub_pad: String = padding.chars().take(pad_count).collect();
                        if sub_pad.len().checked_add(s.len()).map_or(true, |length| length > MAX_DYNAMIC_BUFFER_BYTES) {
                            return Err(RuntimeError { message: "str_pad_left() output exceeds the size limit".into(), span: *span });
                        }
                        return Ok(Value::Str(format!("{}{}", sub_pad, s)));
                    } else if name == "str_pad_right" {
                        let s = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let width = match evaluated_args.get(1) { Some(Value::Int(w)) if *w > 0 => usize::try_from(*w).unwrap_or(usize::MAX), _ => 0 };
                        let pad = match evaluated_args.get(2) { Some(Value::Str(p)) => p.as_str(), _ => " " };
                        let current_width = s.chars().count();
                        if current_width >= width || pad.is_empty() {
                            return Ok(Value::Str(s.to_string()));
                        }
                        let pad_count = width - current_width;
                        let pad_width = pad.chars().count();
                        let repetitions = pad_count / pad_width + (pad_count % pad_width != 0) as usize;
                        let padding = bounded_string_repeat(pad, repetitions, *span, "str_pad_right()")?;
                        let sub_pad: String = padding.chars().take(pad_count).collect();
                        if sub_pad.len().checked_add(s.len()).map_or(true, |length| length > MAX_DYNAMIC_BUFFER_BYTES) {
                            return Err(RuntimeError { message: "str_pad_right() output exceeds the size limit".into(), span: *span });
                        }
                        return Ok(Value::Str(format!("{}{}", s, sub_pad)));
                    } else if name == "str_repeat" {
                        let s = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let count = match evaluated_args.get(1) { Some(Value::Int(c)) if *c > 0 => usize::try_from(*c).unwrap_or(usize::MAX), _ => 0 };
                        return Ok(Value::Str(bounded_string_repeat(s, count, *span, "str_repeat()")?));
                    } else if name == "hash_sha256" {
                        let data = match evaluated_args.get(0) { Some(Value::Str(s)) => s.as_bytes(), _ => &[] };
                        return Ok(Value::Str(compute_sha256(data)));
                    } else if name == "hash_sha256_file" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        match compute_sha256_file(path) {
                            Ok(h) => return Ok(Value::Str(h)),
                            Err(e) => return Ok(Value::Str(format!("error: {}", e))),
                        }
                    } else if name == "base64_encode" {
                        let data = match evaluated_args.get(0) { Some(Value::Str(s)) => s.as_bytes(), _ => &[] };
                        let encoded = base64_encode_str(data).map_err(|message| RuntimeError {
                            message,
                            span: *span,
                        })?;
                        return Ok(Value::Str(encoded));
                    } else if name == "base64_encode_bytes" {
                        let data = match evaluated_args.get(0) {
                            Some(Value::Bytes(bytes)) => bytes.borrow(),
                            _ => return Err(RuntimeError {
                                message: "base64_encode_bytes() expects a bytes value".into(),
                                span: *span,
                            }),
                        };
                        let encoded = base64_encode_str(data.as_slice()).map_err(|message| RuntimeError {
                            message,
                            span: *span,
                        })?;
                        return Ok(Value::Str(encoded));
                    } else if name == "base64_decode" {
                        let data = match evaluated_args.get(0) { Some(Value::Str(s)) => s.as_str(), _ => "" };
                        let decoded = base64_decode_raw(data).map_err(|message| RuntimeError {
                            message,
                            span: *span,
                        })?;
                        let decoded = String::from_utf8(decoded).map_err(|_| RuntimeError {
                            message: "base64_decode() result is not UTF-8; use base64_decode_bytes()".into(),
                            span: *span,
                        })?;
                        return Ok(Value::Str(decoded));
                    } else if name == "base64_decode_bytes" {
                        let data = match evaluated_args.get(0) { Some(Value::Str(s)) => s.as_str(), _ => "" };
                        let decoded = base64_decode_raw(data).map_err(|message| RuntimeError {
                            message,
                            span: *span,
                        })?;
                        return Ok(Value::Bytes(Rc::new(RefCell::new(decoded))));
                    } else if name == "math_min" {
                        let a = evaluated_args.get(0).unwrap_or(&Value::Int(0));
                        let b = evaluated_args.get(1).unwrap_or(&Value::Int(0));
                        match (a, b) {
                            (Value::Int(i1), Value::Int(i2)) => return Ok(Value::Int(*i1.min(i2))),
                            (Value::Float(f1), Value::Float(f2)) => return Ok(Value::Float(f1.min(*f2))),
                            (Value::Int(i1), Value::Float(f2)) => return Ok(Value::Float((*i1 as f64).min(*f2))),
                            (Value::Float(f1), Value::Int(i2)) => return Ok(Value::Float(f1.min(*i2 as f64))),
                            _ => return Ok(a.clone()),
                        }
                    } else if name == "math_max" {
                        let a = evaluated_args.get(0).unwrap_or(&Value::Int(0));
                        let b = evaluated_args.get(1).unwrap_or(&Value::Int(0));
                        match (a, b) {
                            (Value::Int(i1), Value::Int(i2)) => return Ok(Value::Int(*i1.max(i2))),
                            (Value::Float(f1), Value::Float(f2)) => return Ok(Value::Float(f1.max(*f2))),
                            (Value::Int(i1), Value::Float(f2)) => return Ok(Value::Float((*i1 as f64).max(*f2))),
                            (Value::Float(f1), Value::Int(i2)) => return Ok(Value::Float(f1.max(*i2 as f64))),
                            _ => return Ok(a.clone()),
                        }
                    } else if name == "math_clamp" {
                        let val = match evaluated_args.get(0) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let min_v = match evaluated_args.get(1) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let max_v = match evaluated_args.get(2) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let res = val.max(min_v).min(max_v);
                        if let Some(Value::Int(_)) = evaluated_args.get(0) {
                            return Ok(Value::Int(res as i64));
                        }
                        return Ok(Value::Float(res));
                    } else if name == "math_round" {
                        let val = match evaluated_args.get(0) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        return Ok(Value::Int(val.round() as i64));
                    } else if name == "math_sqrt" {
                        let num = match evaluated_args.get(0) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        return Ok(Value::Float(num.sqrt()));
                    } else if name == "math_pow" {
                        let base = match evaluated_args.get(0) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let exp = match evaluated_args.get(1) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        return Ok(Value::Float(base.powf(exp)));
                    } else if name == "math_floor" {
                        let num = match evaluated_args.get(0) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        return Ok(Value::Int(num.floor() as i64));
                    } else if name == "math_ceil" {
                        let num = match evaluated_args.get(0) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        return Ok(Value::Int(num.ceil() as i64));
                    } else if name == "math_abs" {
                        match evaluated_args.get(0) {
                            Some(Value::Int(i)) => return Ok(Value::Int(i.abs())),
                            Some(Value::Float(f)) => return Ok(Value::Float(f.abs())),
                            _ => return Ok(Value::Int(0)),
                        }
                    } else if name == "math_sin" {
                        let num = match evaluated_args.get(0) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        return Ok(Value::Float(num.sin()));
                    } else if name == "math_cos" {
                        let num = match evaluated_args.get(0) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        return Ok(Value::Float(num.cos()));
                    } else if name == "math_pi" {
                        return Ok(Value::Float(std::f64::consts::PI));
                    } else if name == "http_get" {
                        let url = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let mut res_map = HashMap::new();
                        match ureq::get(url).call() {
                            Ok(resp) => {
                                let status = resp.status() as i64;
                                let body = resp.into_string().unwrap_or_default();
                                res_map.insert("status".to_string(), Value::Int(status));
                                res_map.insert("body".to_string(), Value::Str(body));
                                res_map.insert("ok".to_string(), Value::Bool(status >= 200 && status < 300));
                            }
                            Err(e) => {
                                res_map.insert("status".to_string(), Value::Int(500));
                                res_map.insert("body".to_string(), Value::Str(e.to_string()));
                                res_map.insert("ok".to_string(), Value::Bool(false));
                            }
                        }
                        return Ok(Value::Map(Rc::new(RefCell::new(res_map))));
                    } else if name == "http_post" {
                        let url = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let body_data = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        let ctype = match evaluated_args.get(2) { Some(Value::Str(s)) => s.as_str(), _ => "application/json" };
                        let mut res_map = HashMap::new();
                        match ureq::post(url).set("Content-Type", ctype).send_string(body_data) {
                            Ok(resp) => {
                                let status = resp.status() as i64;
                                let body = resp.into_string().unwrap_or_default();
                                res_map.insert("status".to_string(), Value::Int(status));
                                res_map.insert("body".to_string(), Value::Str(body));
                                res_map.insert("ok".to_string(), Value::Bool(status >= 200 && status < 300));
                            }
                            Err(e) => {
                                res_map.insert("status".to_string(), Value::Int(500));
                                res_map.insert("body".to_string(), Value::Str(e.to_string()));
                                res_map.insert("ok".to_string(), Value::Bool(false));
                            }
                        }
                        return Ok(Value::Map(Rc::new(RefCell::new(res_map))));
                    } else if name == "tcp_listen" {
                        let addr = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "127.0.0.1:8080" };
                        if let Ok(listener) = TcpListener::bind(addr) {
                            let mut id_guard = lock_state(&NEXT_NET_ID, "network id", *span)?;
                            let id = *id_guard;
                            *id_guard = (*id_guard).checked_add(1).ok_or_else(|| RuntimeError {
                                message: "Network handle id limit reached".into(),
                                span: *span,
                            })?;
                            let mut map_guard = lock_state(&TCP_LISTENERS, "TCP listener", *span)?;
                            map_guard.get_or_insert_with(HashMap::new).insert(id, listener);
                            return Ok(Value::Int(id));
                        }
                        return Ok(Value::Int(-1));
                    } else if name == "tcp_accept_string" {
                        let id = match evaluated_args.get(0) { Some(Value::Int(i)) => *i, _ => -1 };
                        let listener = {
                            let map_guard = lock_state(&TCP_LISTENERS, "TCP listener", *span)?;
                            map_guard
                                .as_ref()
                                .and_then(|map| map.get(&id))
                                .map(TcpListener::try_clone)
                        };
                        let listener = match listener {
                            Some(Ok(listener)) => listener,
                            Some(Err(error)) => return Err(RuntimeError {
                                message: format!("tcp_accept_string() could not clone listener: {error}"),
                                span: *span,
                            }),
                            None => return Ok(Value::Null),
                        };
                        let (mut stream, _) = listener.accept().map_err(|error| RuntimeError {
                            message: format!("tcp_accept_string() accept failed: {error}"),
                            span: *span,
                        })?;
                        let mut buf = vec![0u8; 4096];
                        let n = stream.read(&mut buf).map_err(|error| RuntimeError {
                            message: format!("tcp_accept_string() read failed: {error}"),
                            span: *span,
                        })?;
                        let req_text = String::from_utf8_lossy(&buf[..n]).to_string();

                        let mut sid_guard = lock_state(&NEXT_NET_ID, "network id", *span)?;
                        let sid = *sid_guard;
                        *sid_guard = (*sid_guard).checked_add(1).ok_or_else(|| RuntimeError {
                            message: "Network handle id limit reached".into(),
                            span: *span,
                        })?;
                        drop(sid_guard);
                        let stream = Arc::new(Mutex::new(stream));
                        let mut smap_guard = lock_state(&TCP_STREAMS, "TCP stream", *span)?;
                        smap_guard.get_or_insert_with(HashMap::new).insert(sid, stream);

                        let mut out = HashMap::new();
                        out.insert("stream_id".to_string(), Value::Int(sid));
                        out.insert("data".to_string(), Value::Str(req_text));
                        return Ok(Value::Map(Rc::new(RefCell::new(out))));
                    } else if name == "tcp_respond" {
                        let sid = match evaluated_args.get(0) { Some(Value::Int(i)) => *i, _ => -1 };
                        let resp_str = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        let stream = {
                            let mut smap_guard = lock_state(&TCP_STREAMS, "TCP stream", *span)?;
                            smap_guard.as_mut().and_then(|map| map.remove(&sid))
                        };
                        if let Some(stream) = stream {
                            let mut stream = lock_state(&stream, "TCP stream", *span)?;
                            stream.write_all(resp_str.as_bytes()).and_then(|_| stream.flush()).map_err(|error| RuntimeError {
                                message: format!("tcp_respond() failed: {error}"),
                                span: *span,
                            })?;
                        }
                        return Ok(Value::Void);
                    } else if name == "tcp_connect" {
                        let addr = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "127.0.0.1:8080" };
                        if let Ok(stream) = TcpStream::connect(addr) {
                            let mut sid_guard = lock_state(&NEXT_NET_ID, "network id", *span)?;
                            let sid = *sid_guard;
                            *sid_guard = (*sid_guard).checked_add(1).ok_or_else(|| RuntimeError {
                                message: "Network handle id limit reached".into(),
                                span: *span,
                            })?;
                            drop(sid_guard);
                            let mut smap_guard = lock_state(&TCP_STREAMS, "TCP stream", *span)?;
                            smap_guard.get_or_insert_with(HashMap::new).insert(sid, Arc::new(Mutex::new(stream)));
                            return Ok(Value::Int(sid));
                        }
                        return Ok(Value::Int(-1));
                    } else if name == "tcp_send" {
                        let sid = match evaluated_args.get(0) { Some(Value::Int(i)) => *i, _ => -1 };
                        let data = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        let stream = {
                            let smap_guard = lock_state(&TCP_STREAMS, "TCP stream", *span)?;
                            smap_guard.as_ref().and_then(|map| map.get(&sid).cloned())
                        };
                        if let Some(stream) = stream {
                            let mut stream = lock_state(&stream, "TCP stream", *span)?;
                            let res = stream.write_all(data.as_bytes()).and_then(|_| stream.flush());
                            return Ok(Value::Bool(res.is_ok()));
                        }
                        return Ok(Value::Bool(false));
                    } else if name == "tcp_recv" {
                        let sid = match evaluated_args.get(0) {
                            Some(Value::Int(i)) => *i,
                            _ => return Err(RuntimeError { message: "tcp_recv() expects an integer stream id".into(), span: *span }),
                        };
                        let max_len = match evaluated_args.get(1) {
                            Some(Value::Int(i)) if *i > 0 => usize::try_from(*i).unwrap_or(usize::MAX),
                            Some(Value::Int(_)) => return Err(RuntimeError { message: "tcp_recv() buffer size must be positive".into(), span: *span }),
                            _ => return Err(RuntimeError { message: "tcp_recv() expects an integer buffer size".into(), span: *span }),
                        };
                        if max_len > MAX_DYNAMIC_BUFFER_BYTES {
                            return Err(RuntimeError {
                                message: format!("tcp_recv() buffer exceeds the {}-byte limit", MAX_DYNAMIC_BUFFER_BYTES),
                                span: *span,
                            });
                        }
                        let stream = {
                            let smap_guard = lock_state(&TCP_STREAMS, "TCP stream", *span)?;
                            smap_guard.as_ref().and_then(|map| map.get(&sid).cloned())
                        };
                        if let Some(stream) = stream {
                            let mut stream = lock_state(&stream, "TCP stream", *span)?;
                            let mut buf = vec![0u8; max_len];
                            let n = stream.read(&mut buf).map_err(|error| RuntimeError {
                                message: format!("tcp_recv() failed: {error}"),
                                span: *span,
                            })?;
                            return Ok(Value::Str(String::from_utf8_lossy(&buf[..n]).to_string()));
                        }
                        return Ok(Value::Str("".into()));
                    } else if name == "tcp_close" {
                        let sid = match evaluated_args.get(0) { Some(Value::Int(i)) => *i, _ => -1 };
                        let mut smap_guard = lock_state(&TCP_STREAMS, "TCP stream", *span)?;
                        return Ok(Value::Bool(smap_guard.as_mut().and_then(|map| map.remove(&sid)).is_some()));
                    } else if name == "py_eval" {
                        let expr = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(run_py_eval(expr));
                    } else if name == "py_exec" {
                        let code = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(run_py_exec(code));
                    } else if name == "py_call" {
                        let module = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let function = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "" };
                        let args_val = evaluated_args.get(2).unwrap_or(&Value::Null);
                        return Ok(run_py_call(module, function, args_val));
                    } else if name == "py_install" {
                        let pkg = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let py = find_python_executable();
                        let status = Command::new(py).args(["-m", "pip", "install", pkg]).status();
                        return Ok(Value::Bool(status.map(|s| s.success()).unwrap_or(false)));
                    } else if name == "unity_load_bundle" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        return Ok(run_unity_load_bundle(path));
                    } else if name == "unity_extract_assets" {
                        let path = match evaluated_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                        let out_dir = match evaluated_args.get(1) { Some(Value::Str(s)) => s, _ => "extracted_assets" };
                        return Ok(run_unity_extract_assets(path, out_dir));
                    } else if let Some(result) = eval_game_builtin(name, &evaluated_args, *span) {
                        return result;
                    } else if name == "vec2" {
                        let x = match evaluated_args.get(0) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let y = match evaluated_args.get(1) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        return Ok(Value::Array(Rc::new(RefCell::new(vec![Value::Float(x), Value::Float(y)]))));
                    } else if name == "vec3" {
                        let x = match evaluated_args.get(0) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let y = match evaluated_args.get(1) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let z = match evaluated_args.get(2) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        return Ok(Value::Array(Rc::new(RefCell::new(vec![Value::Float(x), Value::Float(y), Value::Float(z)]))));
                    } else if name == "vec4" {
                        let x = match evaluated_args.get(0) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let y = match evaluated_args.get(1) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let z = match evaluated_args.get(2) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let w = match evaluated_args.get(3) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        return Ok(Value::Array(Rc::new(RefCell::new(vec![Value::Float(x), Value::Float(y), Value::Float(z), Value::Float(w)]))));
                    } else if name == "vec_add" {
                        let v1 = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let v2 = evaluated_args.get(1).map(get_vec_floats).unwrap_or_default();
                        let len = v1.len().min(v2.len());
                        let mut out = Vec::with_capacity(len);
                        for i in 0..len {
                            out.push(Value::Float(v1[i] + v2[i]));
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(out))));
                    } else if name == "vec_sub" {
                        let v1 = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let v2 = evaluated_args.get(1).map(get_vec_floats).unwrap_or_default();
                        let len = v1.len().min(v2.len());
                        let mut out = Vec::with_capacity(len);
                        for i in 0..len {
                            out.push(Value::Float(v1[i] - v2[i]));
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(out))));
                    } else if name == "vec_mul" {
                        let v1 = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let s = match evaluated_args.get(1) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 1.0 };
                        let out: Vec<Value> = v1.iter().map(|&x| Value::Float(x * s)).collect();
                        return Ok(Value::Array(Rc::new(RefCell::new(out))));
                    } else if name == "vec_dot" {
                        let v1 = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let v2 = evaluated_args.get(1).map(get_vec_floats).unwrap_or_default();
                        let len = v1.len().min(v2.len());
                        let mut sum = 0.0;
                        for i in 0..len {
                            sum += v1[i] * v2[i];
                        }
                        return Ok(Value::Float(sum));
                    } else if name == "vec_cross" {
                        let v1 = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let v2 = evaluated_args.get(1).map(get_vec_floats).unwrap_or_default();
                        if v1.len() >= 3 && v2.len() >= 3 {
                            let cx = v1[1] * v2[2] - v1[2] * v2[1];
                            let cy = v1[2] * v2[0] - v1[0] * v2[2];
                            let cz = v1[0] * v2[1] - v1[1] * v2[0];
                            return Ok(Value::Array(Rc::new(RefCell::new(vec![Value::Float(cx), Value::Float(cy), Value::Float(cz)]))));
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(vec![Value::Float(0.0), Value::Float(0.0), Value::Float(0.0)]))));
                    } else if name == "vec_len" {
                        let v = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let sum: f64 = v.iter().map(|&x| x * x).sum();
                        return Ok(Value::Float(sum.sqrt()));
                    } else if name == "vec_dist" {
                        let v1 = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let v2 = evaluated_args.get(1).map(get_vec_floats).unwrap_or_default();
                        let len = v1.len().min(v2.len());
                        let mut sum = 0.0;
                        for i in 0..len {
                            let diff = v1[i] - v2[i];
                            sum += diff * diff;
                        }
                        return Ok(Value::Float(sum.sqrt()));
                    } else if name == "vec_normalize" {
                        let v = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let mag: f64 = v.iter().map(|&x| x * x).sum::<f64>().sqrt();
                        let out: Vec<Value> = if mag > 1e-9 {
                            v.iter().map(|&x| Value::Float(x / mag)).collect()
                        } else {
                            v.iter().map(|_| Value::Float(0.0)).collect()
                        };
                        return Ok(Value::Array(Rc::new(RefCell::new(out))));
                    } else if name == "vec_lerp" {
                        let v1 = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let v2 = evaluated_args.get(1).map(get_vec_floats).unwrap_or_default();
                        let t = match evaluated_args.get(2) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let len = v1.len().min(v2.len());
                        let mut out = Vec::with_capacity(len);
                        for i in 0..len {
                            out.push(Value::Float(v1[i] + (v2[i] - v1[i]) * t));
                        }
                        return Ok(Value::Array(Rc::new(RefCell::new(out))));
                    } else if name == "aabb_intersect" {
                        let min_a = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let max_a = evaluated_args.get(1).map(get_vec_floats).unwrap_or_default();
                        let min_b = evaluated_args.get(2).map(get_vec_floats).unwrap_or_default();
                        let max_b = evaluated_args.get(3).map(get_vec_floats).unwrap_or_default();
                        let dim = min_a.len().min(max_a.len()).min(min_b.len()).min(max_b.len());
                        for i in 0..dim {
                            if min_a[i] > max_b[i] || max_a[i] < min_b[i] {
                                return Ok(Value::Bool(false));
                            }
                        }
                        return Ok(Value::Bool(true));
                    } else if name == "sphere_intersect" {
                        let p1 = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let r1 = match evaluated_args.get(1) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let p2 = evaluated_args.get(2).map(get_vec_floats).unwrap_or_default();
                        let r2 = match evaluated_args.get(3) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        let len = p1.len().min(p2.len());
                        let mut dist_sq = 0.0;
                        for i in 0..len {
                            let diff = p1[i] - p2[i];
                            dist_sq += diff * diff;
                        }
                        let r_sum = r1 + r2;
                        return Ok(Value::Bool(dist_sq <= r_sum * r_sum));
                    } else if name == "ray_plane_intersect" {
                        let ro = evaluated_args.get(0).map(get_vec_floats).unwrap_or_default();
                        let rd = evaluated_args.get(1).map(get_vec_floats).unwrap_or_default();
                        let pn = evaluated_args.get(2).map(get_vec_floats).unwrap_or_default();
                        let pd = match evaluated_args.get(3) { Some(Value::Float(f)) => *f, Some(Value::Int(i)) => *i as f64, _ => 0.0 };
                        if ro.len() >= 3 && rd.len() >= 3 && pn.len() >= 3 {
                            let denom = pn[0] * rd[0] + pn[1] * rd[1] + pn[2] * rd[2];
                            if denom.abs() > 1e-6 {
                                let numer = -(pn[0] * ro[0] + pn[1] * ro[1] + pn[2] * ro[2] + pd);
                                let t = numer / denom;
                                return Ok(Value::Float(t));
                            }
                        }
                        return Ok(Value::Float(-1.0));
                    } else if let Some(func_decl) = self.functions.get(name).cloned() {
                        return match self.call_function(&func_decl, evaluated_args) {
                            Ok(v) => Ok(v),
                            Err(ControlFlow::Return(v)) => Ok(v),
                            Err(ControlFlow::Error(e)) => Err(e),
                        };
                    }
                } else if let Expr::Path { segments, .. } = &**callee {
                    if segments.len() == 2 {
                        let enum_name = segments[0].clone();
                        let variant = segments[1].clone();
                        return Ok(Value::EnumVariant {
                            enum_name,
                            variant,
                            data: evaluated_args,
                        });
                    }
                }

                Err(RuntimeError {
                    message: "Unresolved function call target".into(),
                    span: *span,
                })
            }
            Expr::MemberAccess {
                object,
                member,
                optional,
                span,
            } => {
                let obj = self.eval_expr(object)?;
                match obj {
                    Value::Null if *optional => Ok(Value::Null),
                    Value::Struct { fields, .. } => {
                        if let Some(value) = fields.get(member) {
                            Ok(value.clone())
                        } else if *optional {
                            Ok(Value::Null)
                        } else {
                            Err(RuntimeError {
                                message: format!("Property not found '{}'", member),
                                span: *span,
                            })
                        }
                    }
                    other => Err(RuntimeError {
                        message: format!("Member access '{}' on {}", member, other),
                        span: *span,
                    }),
                }
            }
            Expr::Index {
                object,
                index,
                span,
            } => {
                let obj = self.eval_expr(object)?;
                let idx = self.eval_expr(index)?;
                match (obj, idx) {
                    (Value::Array(items), Value::Int(i)) => {
                        let b = items.borrow();
                        if i >= 0 && (i as usize) < b.len() {
                            Ok(b[i as usize].clone())
                        } else {
                            Err(RuntimeError {
                                message: format!("Array index out of bounds: {}", i),
                                span: *span,
                            })
                        }
                    }
                    (Value::Map(entries), k) => {
                        let key = k.to_string();
                        let b = entries.borrow();
                        Ok(b.get(&key).cloned().unwrap_or(Value::Null))
                    }
                    (Value::Str(s), Value::Int(i)) => {
                        if let Some(ch) = usize::try_from(i).ok().and_then(|index| s.chars().nth(index)) {
                            Ok(Value::Str(ch.to_string()))
                        } else {
                            Err(RuntimeError {
                                message: format!("String index out of bounds: {}", i),
                                span: *span,
                            })
                        }
                    }
                    _ => Err(RuntimeError {
                        message: "Indexing not supported for these types".into(),
                        span: *span,
                    }),
                }
            }
            Expr::StructInit { name, fields, span: _ } => {
                let mut field_values = HashMap::new();
                for (fname, fexpr) in fields {
                    let fval = self.eval_expr(fexpr)?;
                    field_values.insert(fname.clone(), fval);
                }
                Ok(Value::Struct {
                    name: name.clone(),
                    fields: field_values,
                })
            }
            Expr::Range {
                start,
                end,
                inclusive,
                span,
            } => {
                let s_val = self.eval_expr(start)?;
                let e_val = self.eval_expr(end)?;
                match (s_val, e_val) {
                    (Value::Int(s), Value::Int(e)) => {
                        let count = if *inclusive {
                            (i128::from(e) - i128::from(s) + 1).max(0)
                        } else {
                            (i128::from(e) - i128::from(s)).max(0)
                        };
                        if count > MAX_MATERIALIZED_RANGE_ITEMS {
                            return Err(RuntimeError {
                                message: format!(
                                    "Materialized range exceeds the {}-item limit; use it directly in a for loop",
                                    MAX_MATERIALIZED_RANGE_ITEMS
                                ),
                                span: *span,
                            });
                        }
                        let mut range = Vec::with_capacity(count as usize);
                        let mut current = s;
                        for index in 0..count {
                            range.push(Value::Int(current));
                            if index + 1 < count {
                                current = current.checked_add(1).ok_or_else(|| RuntimeError {
                                    message: "Range overflowed the integer limit".into(),
                                    span: *span,
                                })?;
                            }
                        }
                        Ok(Value::Array(Rc::new(RefCell::new(range))))
                    }
                    _ => Err(RuntimeError {
                        message: "Range bounds must be integers".into(),
                        span: *span,
                    }),
                }
            }
            Expr::Pipeline { left, call, span } => {
                let left_val = self.eval_expr(left)?;
                match &**call {
                    Expr::Call { callee, args, span: c_span } => {
                        let mut eval_args = vec![left_val];
                        for a in args {
                            eval_args.push(self.eval_expr(a)?);
                        }
                        if let Expr::Ident(name, _) = &**callee {
                            if let Some(func_decl) = self.functions.get(name).cloned() {
                                return match self.call_function(&func_decl, eval_args) {
                                    Ok(v) => Ok(v),
                                    Err(ControlFlow::Return(v)) => Ok(v),
                                    Err(ControlFlow::Error(e)) => Err(e),
                                };
                            } else if name == "print" {
                                let text = eval_args.iter().map(|v| v.to_string()).collect::<Vec<_>>().join(" ");
                                self.output_buffer.push(text.clone());
                                println!("{}", text);
                                return Ok(Value::Void);
                            } else if name == "kiwi_obfuscate" {
                                let code = match eval_args.get(0) { Some(Value::Str(s)) => s, _ => "" };
                                let preset_str = match eval_args.get(1) { Some(Value::Str(s)) => s.as_str(), _ => "balanced" };
                                let preset = match preset_str {
                                    "fast" => kiwi_obf::Preset::Fast,
                                    "advanced" => kiwi_obf::Preset::Advanced,
                                    _ => kiwi_obf::Preset::Balanced,
                                };
                                let engine = kiwi_obf::Engine::new("luau");
                                let cfg = kiwi_obf::ObfuscationConfig {
                                    preset,
                                    rename_locals: true,
                                    encode_strings: preset != kiwi_obf::Preset::Fast,
                                    minify: true,
                                    preserve_public_api: true,
                                    seed: 987654321,
                                };
                                return match engine.obfuscate(code, cfg) {
                                    Ok(res) => Ok(Value::Str(res.code)),
                                    Err(e) => Err(RuntimeError { message: e, span: *c_span }),
                                };
                            }
                        }
                        Err(RuntimeError {
                            message: "Unresolved pipeline function call".into(),
                            span: *c_span,
                        })
                    }
                    _ => Err(RuntimeError {
                        message: "Operator '|>' requires a function call".into(),
                        span: *span,
                    }),
                }
            }
            Expr::ErrorPropagate { expr, span } => {
                let val = self.eval_expr(expr)?;
                match val {
                    Value::Result(res) => match res {
                        Ok(v) => Ok(*v),
                        Err(err_val) => {
                            self.pending_propagated_return = Some(Value::Result(Err(err_val)));
                            Err(RuntimeError {
                                message: ERROR_PROPAGATION_MARKER.into(),
                                span: *span,
                            })
                        }
                    },
                    _ => Err(RuntimeError {
                        message: "Error propagation '?' requires a Result value at runtime".into(),
                        span: *span,
                    }),
                }
            }
            Expr::NullCoalesce { left, right, .. } => {
                let lval = self.eval_expr(left)?;
                if lval == Value::Null {
                    self.eval_expr(right)
                } else {
                    Ok(lval)
                }
            }
            Expr::InterpolatedStr { segments, .. } => {
                let mut full_str = String::new();
                for seg in segments {
                    match seg {
                        InterpolatedSegment::Str(s) => full_str.push_str(s),
                        InterpolatedSegment::Expr(e) => {
                            let val = self.eval_expr(e)?;
                            full_str.push_str(&val.to_string());
                        }
                    }
                }
                Ok(Value::Str(full_str))
            }
            Expr::ArrayLiteral { elements, .. } => {
                let mut items = Vec::new();
                for e in elements {
                    items.push(self.eval_expr(e)?);
                }
                Ok(Value::Array(Rc::new(RefCell::new(items))))
            }
            Expr::MapLiteral { entries, .. } => {
                let mut map = HashMap::new();
                for (k_expr, v_expr) in entries {
                    let k_val = self.eval_expr(k_expr)?;
                    let v_val = self.eval_expr(v_expr)?;
                    map.insert(k_val.to_string(), v_val);
                }
                Ok(Value::Map(Rc::new(RefCell::new(map))))
            }
            Expr::Match { expr, arms, span } => {
                let val = self.eval_expr(expr)?;
                for arm in arms {
                    if let Some(bindings) = self.match_pattern(&arm.pattern, &val) {
                        let arm_result = self.with_scope(|evaluator| -> Result<Option<Value>, RuntimeError> {
                            for (name, value) in bindings {
                                evaluator.env.declare(name, value);
                            }
                            if let Some(guard) = &arm.guard {
                                let guard_value = evaluator.eval_expr(guard)?;
                                if guard_value != Value::Bool(true) {
                                    return Ok(None);
                                }
                            }

                            let value = match &arm.body {
                                MatchArmBody::Block(statements) => {
                                    let mut last = Value::Void;
                                    for statement in statements {
                                        match evaluator.eval_stmt(statement) {
                                            Ok(()) => {
                                                if let Some(value) = evaluator.last_statement_value.take() {
                                                    last = value;
                                                }
                                            }
                                            Err(ControlFlow::Return(value)) => {
                                                evaluator.pending_propagated_return = Some(value);
                                                return Err(RuntimeError {
                                                    message: ERROR_PROPAGATION_MARKER.into(),
                                                    span: *span,
                                                });
                                            }
                                            Err(ControlFlow::Error(error)) => return Err(error),
                                        }
                                    }
                                    last
                                }
                                MatchArmBody::Expr(expr) => evaluator.eval_expr(expr)?,
                            };
                            Ok(Some(value))
                        }, |evaluator, flow| match flow {
                            ControlFlow::Error(error) => error,
                            ControlFlow::Return(value) => {
                                evaluator.pending_propagated_return = Some(value);
                                RuntimeError {
                                    message: ERROR_PROPAGATION_MARKER.into(),
                                    span: *span,
                                }
                            }
                        })?;
                        if let Some(value) = arm_result {
                            return Ok(value);
                        }
                    }
                }
                Err(RuntimeError {
                    message: "No match arm matched value".into(),
                    span: *span,
                })
            }
            Expr::Path { segments, span } => {
                if segments.len() == 2 {
                    let enum_name = segments[0].clone();
                    let variant = segments[1].clone();
                    return Ok(Value::EnumVariant {
                        enum_name,
                        variant,
                        data: Vec::new(),
                    });
                }
                Err(RuntimeError {
                    message: format!("Unsupported path: {:?}", segments),
                    span: *span,
                })
            }
        }
    }

    fn eval_integer_binary_op(left: i64, op: BinaryOp, right: i64, span: Span) -> Result<Value, RuntimeError> {
        let overflow = |operator: &str| RuntimeError {
            message: format!("Integer overflow during '{}'", operator),
            span,
        };
        let division_by_zero = || RuntimeError {
            message: "Division by zero".into(),
            span,
        };

        match op {
            BinaryOp::Add => left.checked_add(right).map(Value::Int).ok_or_else(|| overflow("+")),
            BinaryOp::Sub => left.checked_sub(right).map(Value::Int).ok_or_else(|| overflow("-")),
            BinaryOp::Mul => left.checked_mul(right).map(Value::Int).ok_or_else(|| overflow("*")),
            BinaryOp::Div => {
                if right == 0 {
                    Err(division_by_zero())
                } else {
                    left.checked_div(right).map(Value::Int).ok_or_else(|| overflow("/"))
                }
            }
            BinaryOp::Mod => {
                if right == 0 {
                    Err(division_by_zero())
                } else {
                    left.checked_rem(right).map(Value::Int).ok_or_else(|| overflow("%"))
                }
            }
            BinaryOp::BitAnd => Ok(Value::Int(left & right)),
            BinaryOp::BitOr => Ok(Value::Int(left | right)),
            BinaryOp::BitXor => Ok(Value::Int(left ^ right)),
            BinaryOp::Shl => Ok(Value::Int(left << (right & 63))),
            BinaryOp::Shr => Ok(Value::Int(left >> (right & 63))),
            BinaryOp::Eq => Ok(Value::Bool(left == right)),
            BinaryOp::NotEq => Ok(Value::Bool(left != right)),
            BinaryOp::Less => Ok(Value::Bool(left < right)),
            BinaryOp::LessEq => Ok(Value::Bool(left <= right)),
            BinaryOp::Greater => Ok(Value::Bool(left > right)),
            BinaryOp::GreaterEq => Ok(Value::Bool(left >= right)),
            _ => Err(RuntimeError {
                message: "Invalid binary operation on integers".into(),
                span,
            }),
        }
    }

    fn eval_float_binary_op(&self, left: f64, op: BinaryOp, right: f64, span: Span) -> Result<Value, RuntimeError> {
        match op {
            BinaryOp::Add => Ok(Value::Float(left + right)),
            BinaryOp::Sub => Ok(Value::Float(left - right)),
            BinaryOp::Mul => Ok(Value::Float(left * right)),
            BinaryOp::Div => Ok(Value::Float(left / right)),
            BinaryOp::Mod => Ok(Value::Float(left % right)),
            BinaryOp::Eq => Ok(Value::Bool(left == right)),
            BinaryOp::NotEq => Ok(Value::Bool(left != right)),
            BinaryOp::Less => Ok(Value::Bool(left < right)),
            BinaryOp::LessEq => Ok(Value::Bool(left <= right)),
            BinaryOp::Greater => Ok(Value::Bool(left > right)),
            BinaryOp::GreaterEq => Ok(Value::Bool(left >= right)),
            _ => Err(RuntimeError {
                message: "Invalid binary operation on floating-point values".into(),
                span,
            }),
        }
    }

    fn eval_binary_op(&self, left: &Value, op: BinaryOp, right: &Value, span: Span) -> Result<Value, RuntimeError> {
        match (left, right) {
            (Value::Int(a), Value::Int(b)) => Self::eval_integer_binary_op(*a, op, *b, span),
            (Value::Float(a), Value::Float(b)) => self.eval_float_binary_op(*a, op, *b, span),
            (Value::Float(a), Value::Int(b)) => self.eval_float_binary_op(*a, op, *b as f64, span),
            (Value::Int(a), Value::Float(b)) => self.eval_float_binary_op(*a as f64, op, *b, span),
            (Value::Str(a), Value::Str(b)) => match op {
                BinaryOp::Add => Ok(Value::Str(format!("{}{}", a, b))),
                BinaryOp::Eq => Ok(Value::Bool(a == b)),
                BinaryOp::NotEq => Ok(Value::Bool(a != b)),
                _ => Err(RuntimeError {
                    message: "Unsupported operation on strings".into(),
                    span,
                }),
            },
            (Value::Bool(a), Value::Bool(b)) => match op {
                BinaryOp::Eq => Ok(Value::Bool(a == b)),
                BinaryOp::NotEq => Ok(Value::Bool(a != b)),
                BinaryOp::And => Ok(Value::Bool(*a && *b)),
                BinaryOp::Or => Ok(Value::Bool(*a || *b)),
                _ => Err(RuntimeError {
                    message: "Unsupported operation on booleans".into(),
                    span,
                }),
            },
            _ => match op {
                BinaryOp::Eq => Ok(Value::Bool(left == right)),
                BinaryOp::NotEq => Ok(Value::Bool(left != right)),
                _ => Err(RuntimeError {
                    message: format!("Unsupported binary operation between {} and {}", left, right),
                    span,
                }),
            },
        }
    }

    fn call_function(&mut self, func: &FnDecl, args: Vec<Value>) -> Result<Value, ControlFlow> {
        if args.len() != func.params.len() {
            return Err(ControlFlow::Error(RuntimeError {
                message: format!(
                    "Function '{}' expects {} arguments, received {}",
                    func.name,
                    func.params.len(),
                    args.len()
                ),
                span: func.span,
            }));
        }
        self.with_scope(
            |evaluator| {
                for (param, arg_val) in func.params.iter().zip(args) {
                    evaluator.env.declare(param.name.clone(), arg_val);
                }

                match &func.body {
                    FnBody::Block(stmts) => {
                        let mut last = Value::Void;
                        for statement in stmts {
                            match evaluator.eval_stmt(statement) {
                                Ok(()) => {
                                    if let Some(value) = evaluator.last_statement_value.take() {
                                        last = value;
                                    }
                                }
                                Err(ControlFlow::Return(value)) => {
                                    last = value;
                                    break;
                                }
                                Err(ControlFlow::Error(error)) => {
                                    return Err(ControlFlow::Error(error));
                                }
                            }
                        }
                        Ok(last)
                    }
                    FnBody::Expr(expr) => evaluator
                        .eval_expr(expr)
                        .map_err(|error| evaluator.runtime_error_to_control_flow(error)),
                }
            },
            |_, flow| flow,
        )
    }

    pub fn get_function(&self, name: &str) -> Option<&FnDecl> {
        self.functions.get(name)
    }

    pub fn call_function_external(&mut self, func: &FnDecl, args: Vec<Value>) -> Result<Value, RuntimeError> {
        match self.call_function(func, args) {
            Ok(v) => Ok(v),
            Err(ControlFlow::Return(v)) => Ok(v),
            Err(ControlFlow::Error(e)) => Err(e),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use kiwi_parser::Parser;

    #[test]
    fn test_eval_prototype_execution() {
        let src = r#"
        using "std/io" by using print

        struct User {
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

        let program = Parser::from_source(src).expect("Parser failed");
        let mut eval = Evaluator::new();
        let res = eval.run_program(&program);
        assert!(res.is_ok(), "Evaluation failed: {:?}", res.err());

        let out = eval.get_output();
        assert_eq!(out.len(), 6);
        assert_eq!(out[0], "Hello, KiwiDev!");
        assert_eq!(out[1], "Iteration: 0");
        assert_eq!(out[2], "Iteration: 1");
        assert_eq!(out[3], "Iteration: 2");
        assert_eq!(out[4], "Iteration: 3");
        assert_eq!(out[5], "Iteration: 4");
    }

    #[test]
    fn test_pipeline_execution() {
        let src = r#"
        fn double(x: i32) => x * 2
        fn inc(x: i32) => x + 1

        fn main() {
            res := 5 |> double() |> inc()
            print("Result: {res}")
        }
        "#;

        let program = Parser::from_source(src).expect("Parser failed");
        let mut eval = Evaluator::new();
        let res = eval.run_program(&program);
        assert!(res.is_ok());
        let out = eval.get_output();
        assert_eq!(out[0], "Result: 11");
    }

    #[test]
    fn test_map_and_bitwise_execution() {
        let src = r#"
        fn main() {
            var m = map { "a": 10, "b": 20 }
            m["c"] = 30
            xor_val := 42 ^ 15
            print("Map C: {m[\"c\"]}")
            print("XOR: {xor_val}")
        }
        "#;

        let program = Parser::from_source(src).expect("Parser failed");
        let mut eval = Evaluator::new();
        let res = eval.run_program(&program);
        assert!(res.is_ok(), "Failed: {:?}", res.err());
        let out = eval.get_output();
        assert_eq!(out[0], "Map C: 30");
        assert_eq!(out[1], "XOR: 37");
    }

    #[test]
    fn test_enum_match_bytes_collections_arena() {
        let src = r#"
        enum IrOp {
            LoadConst(str, i32),
            Add(str, str, str),
            Halt,
        }

        fn disassemble(op: IrOp) -> str {
            match op {
                IrOp::LoadConst(r, val) => "LOAD {r} = {val}",
                IrOp::Add(dst, s1, s2) => "ADD {dst} = {s1} + {s2}",
                IrOp::Halt => "HALT",
                _ => "UNKNOWN",
            }
        }

        fn main() {
            // 1. Enum & Pattern matching
            op1 := IrOp::LoadConst("r0", 42)
            op2 := IrOp::Halt
            print(disassemble(op1))
            print(disassemble(op2))

            // 2. ByteBuffer & Varint & Rotations
            buf := bytes_new()
            bytes_write_u32_le(buf, 305419896) // 0x12345678
            bytes_write_varint(buf, 624485)
            r_u32 := bytes_read_u32_le(buf, 0)
            r_varint := bytes_read_varint(buf, 4)
            rot := rotl(1, 4) // 1 << 4 = 16
            print("Read U32: {r_u32}")
            print("Read Varint: {r_varint[0]}")
            print("ROTL: {rot}")

            // 3. Set & BitSet
            s := set_new()
            set_add(s, "rax")
            set_add(s, "rbx")
            has_rax := set_has(s, "rax")
            print("Set has rax: {has_rax}")

            bs := bitset_new(64)
            bitset_set(bs, 5, true)
            bitset_set(bs, 42, true)
            count := bitset_count(bs)
            print("BitSet count: {count}")

            // 4. Memory Arena
            arena := arena_new()
            id0 := arena_alloc(arena, "NodeA")
            id1 := arena_alloc(arena, "NodeB")
            node0 := arena_get(arena, id0)
            print("Arena node 0: {node0}")
        }
        "#;

        let program = Parser::from_source(src).expect("Parser failed");
        let mut eval = Evaluator::new();
        let res = eval.run_program(&program);
        assert!(res.is_ok(), "Failed: {:?}", res.err());
        let out = eval.get_output();
        assert_eq!(out[0], "LOAD r0 = 42");
        assert_eq!(out[1], "HALT");
        assert_eq!(out[2], "Read U32: 305419896");
        assert_eq!(out[3], "Read Varint: 624485");
        assert_eq!(out[4], "ROTL: 16");
        assert_eq!(out[5], "Set has rax: true");
        assert_eq!(out[6], "BitSet count: 2");
        assert_eq!(out[7], "Arena node 0: NodeA");
    }

    #[test]
    #[cfg(windows)]
    fn test_ffi_execution() {
        let src = r#"
        fn main() {
            h := ffi_load("kernel32.dll")
            pid := ffi_call(h, "GetCurrentProcessId", [], "i32")
            print("PID: {pid}")
        }
        "#;

        let program = Parser::from_source(src).expect("Parser failed");
        let mut eval = Evaluator::new();
        let res = eval.run_program(&program);
        assert!(res.is_ok(), "FFI call failed: {:?}", res.err());
        let out = eval.get_output();
        assert!(out[0].starts_with("PID: "));
        let pid_str = out[0].trim_start_matches("PID: ");
        let pid: i64 = pid_str.parse().unwrap();
        assert!(pid > 0);
    }

    #[test]
    fn test_distro_parsers_and_linux_tooling() {
        let src = r#"
        fn main() {
            // 1. INI Parser (Systemd unit / desktop file)
            ini_raw := "[Unit]\nDescription=Kiwi Init Daemon\nAfter=network.target\n\n[Service]\nExecStart=/usr/bin/kiwid\nRestart=always"
            parsed_ini := ini_parse(ini_raw)
            unit_sec := parsed_ini["Unit"]
            service_sec := parsed_ini["Service"]
            print("INI Unit Description: {unit_sec[\"Description\"]}")
            print("INI Service Exec: {service_sec[\"ExecStart\"]}")

            // 2. Key-Value Parser (/etc/os-release)
            os_rel := "NAME=\"Kiwi Linux\"\nVERSION_ID=1.0\nID=kiwi\nPRETTY_NAME=\"Kiwi Linux Rolling\""
            parsed_kv := kv_parse(os_rel, "=")
            print("Distro ID: {parsed_kv[\"ID\"]}")
            print("Distro Name: {parsed_kv[\"NAME\"]}")

            // 3. TOML Parser (Distro build recipes)
            toml_raw := "[package]\nname = \"coreutils\"\nversion = \"9.4\"\n\n[build]\njobs = 4\nstrip = true"
            parsed_toml := toml_parse(toml_raw)
            pkg_table := parsed_toml["package"]
            print("TOML Pkg: {pkg_table[\"name\"]} v{pkg_table[\"version\"]}")

            // 4. Regex Parsing & Matching
            pkg_filename := "linux-6.8.9.tar.xz"
            is_tar := regex_match("^linux-[0-9]+\\.[0-9]+\\.[0-9]+\\.tar\\.[a-z]+$", pkg_filename)
            print("Is Linux Tarball: {is_tar}")

            caps := regex_captures("([a-z]+)-([0-9.]+)\\.tar\\.(.+)", pkg_filename)
            print("Captured Name: {caps[0]}, Version: {caps[1]}, Ext: {caps[2]}")

            rewritten := regex_replace("[0-9]+\\.[0-9]+\\.[0-9]+", "7.0.0", pkg_filename)
            print("Rewritten: {rewritten}")

            // 5. Checksum SHA-256 for tarballs
            h := hash_sha256("rootfs-payload-content")
            print("Hash len: {len(h)}")

            // 6. String scanning utilities
            starts := str_starts_with("/usr/bin/kiwid", "/usr")
            contains := str_contains("/usr/bin/kiwid", "bin")
            print("Path check: starts={starts}, contains={contains}")
        }
        "#;

        let program = Parser::from_source(src).expect("Parser failed");
        let mut eval = Evaluator::new();
        let res = eval.run_program(&program);
        assert!(res.is_ok(), "Evaluation failed: {:?}", res.err());
        let out = eval.get_output();
        assert_eq!(out[0], "INI Unit Description: Kiwi Init Daemon");
        assert_eq!(out[1], "INI Service Exec: /usr/bin/kiwid");
        assert_eq!(out[2], "Distro ID: kiwi");
        assert_eq!(out[3], "Distro Name: Kiwi Linux");
        assert_eq!(out[4], "TOML Pkg: coreutils v9.4");
        assert_eq!(out[5], "Is Linux Tarball: true");
        assert_eq!(out[6], "Captured Name: linux, Version: 6.8.9, Ext: xz");
        assert_eq!(out[7], "Rewritten: linux-7.0.0.tar.xz");
        assert_eq!(out[8], "Hash len: 64");
        assert_eq!(out[9], "Path check: starts=true, contains=true");
    }

    #[test]
    fn test_universal_std_libraries() {
        let src = r#"
        fn main() {
            // 1. Sys & Time
            os_name := sys_os()
            arch_name := sys_arch()
            cpus := sys_cpu_count()
            t_ms := time_now_ms()
            t_sec := time_now_unix()
            time_sleep(5)
            print("Sys: {os_name}/{arch_name}, CPUs={cpus}, T_ms_valid={t_ms > 0}")

            // 2. Base64
            encoded := base64_encode("Kiwi Universal Engine 2026")
            decoded := base64_decode(encoded)
            print("B64 Decoded: {decoded}")

            // 3. String utilities
            low := str_to_lower("HELLO KIWI")
            up := str_to_upper("hello kiwi")
            pad := str_pad_left("42", 5, "0")
            rep := str_repeat("AB", 3)
            print("Str: low={low}, up={up}, pad={pad}, rep={rep}")

            // 4. Enhanced Collections
            m := { "a": 10, "b": 20, "c": 30 }
            m_removed := map_remove(m, "b")
            m_has_b := has(m, "b")
            print("Map removed: {m_removed}, has_b={m_has_b}")

            arr := [10, 20, 30]
            array_insert(arr, 1, 15)
            popped := array_pop(arr)
            has_15 := array_contains(arr, 15)
            rev := array_reverse(arr)
            print("Array: popped={popped}, has_15={has_15}, rev_len={len(rev)}")

            // 5. Math utilities
            mn := math_min(10, 5)
            mx := math_max(10, 25)
            cl := math_clamp(150, 0, 100)
            rd := math_round(4.6)
            print("Math: min={mn}, max={mx}, clamp={cl}, round={rd}")
        }
        "#;

        let program = Parser::from_source(src).expect("Parser failed");
        let mut eval = Evaluator::new();
        let res = eval.run_program(&program);
        assert!(res.is_ok(), "Evaluation failed: {:?}", res.err());
        let out = eval.get_output();
        assert!(out[0].starts_with("Sys: "));
        assert_eq!(out[1], "B64 Decoded: Kiwi Universal Engine 2026");
        assert_eq!(out[2], "Str: low=hello kiwi, up=HELLO KIWI, pad=00042, rep=ABABAB");
        assert_eq!(out[3], "Map removed: true, has_b=false");
        assert_eq!(out[4], "Array: popped=30, has_15=true, rev_len=3");
        assert_eq!(out[5], "Math: min=5, max=25, clamp=100, round=5");
    }

    #[test]
    fn test_network_and_binary_io() {
        let src = r#"
        fn main() {
            // 1. Binary file I/O & appending
            file := "test_stream.bin"
            buf := bytes_new()
            bytes_write_string(buf, "KIWI_RAW_STREAM")
            bytes_write_u32_le(buf, 4242)
            fs_write_bytes(file, buf)

            read_buf := fs_read_bytes(file)
            b_len := bytes_len(read_buf)
            fs_append("test_append.txt", "line 1\n")
            fs_append("test_append.txt", "line 2\n")
            appended_content := fs_read("test_append.txt")

            fs_remove(file)
            fs_remove("test_append.txt")

            print("Binary len: {b_len}")
            print("Appended lines: {len(str_lines(appended_content))}")

            // 2. Random primitives
            rb := rand_bytes(8)
            print("Rand bytes len: {bytes_len(rb)}")
        }
        "#;

        let program = Parser::from_source(src).expect("Parser failed");
        let mut eval = Evaluator::new();
        let res = eval.run_program(&program);
        assert!(res.is_ok(), "Evaluation failed: {:?}", res.err());
        let out = eval.get_output();
        assert_eq!(out[0], "Binary len: 19");
        assert_eq!(out[1], "Appended lines: 2");
        assert_eq!(out[2], "Rand bytes len: 8");
    }

    #[test]
    fn test_python_interop_and_game_math() {
        let src = r#"
        fn main() {
            // 1. Python Interop (eval, call, exec)
            py_res := py_eval("[x * 2 for x in [1, 2, 3]]")
            print("Py Eval: {py_res[0]}, {py_res[1]}, {py_res[2]}")

            py_pow := py_call("math", "pow", [2, 8])
            print("Py Call math.pow: {py_pow}")

            // 2. UnityPy version query
            unity_ver := py_eval("__import__('UnityPy').__version__")
            print("UnityPy Version: {unity_ver}")

            // 3. Game Vector Math & Physics
            v1 := vec3(1.0, 2.0, 3.0)
            v2 := vec3(4.0, 5.0, 6.0)
            v_sum := vec_add(v1, v2)
            dot := vec_dot(v1, v2)
            dist := vec_dist(vec2(0.0, 0.0), vec2(3.0, 4.0))

            print("Vec Sum: {v_sum[0]}, {v_sum[1]}, {v_sum[2]}")
            print("Vec Dot: {dot}")
            print("Vec Dist: {dist}")

            // 4. Collision Detection (AABB & Sphere)
            hit_aabb := aabb_intersect(vec3(0.0, 0.0, 0.0), vec3(2.0, 2.0, 2.0), vec3(1.0, 1.0, 1.0), vec3(3.0, 3.0, 3.0))
            hit_sphere := sphere_intersect(vec3(0.0, 0.0, 0.0), 2.0, vec3(3.0, 0.0, 0.0), 1.5)
            miss_sphere := sphere_intersect(vec3(0.0, 0.0, 0.0), 1.0, vec3(10.0, 0.0, 0.0), 1.0)

            print("AABB Hit: {hit_aabb}")
            print("Sphere Hit: {hit_sphere}, Miss: {miss_sphere}")
        }
        "#;

        let program = Parser::from_source(src).expect("Parser failed");
        let mut eval = Evaluator::new();
        let res = eval.run_program(&program);
        assert!(res.is_ok(), "Evaluation failed: {:?}", res.err());
        let out = eval.get_output();
        assert_eq!(out[0], "Py Eval: 2, 4, 6");
        assert_eq!(out[1], "Py Call math.pow: 256");
        assert!(out[2].starts_with("UnityPy Version: "));
        assert_eq!(out[3], "Vec Sum: 5, 7, 9");
        assert_eq!(out[4], "Vec Dot: 32");
        assert_eq!(out[5], "Vec Dist: 5");
        assert_eq!(out[6], "AABB Hit: true");
        assert_eq!(out[7], "Sphere Hit: true, Miss: false");
    }
}
