use kiwi_ast::{FnDecl, TypeExpr};
use kiwi_eval::{Evaluator, Value};
use kiwi_parser::Parser;
use kiwi_sema::TypeChecker;
use std::ffi::{CStr, CString};
use std::os::raw::c_char;
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::sync::Mutex;

const TRAILER_MAGIC: &[u8; 8] = b"KIWI_DLL";
const MAX_ARGUMENTS: usize = 64;
const MAX_BYTES: usize = 256 * 1024 * 1024;
static MODULE_ANCHOR: u8 = 0xA7;

// Evaluator values use Rc<RefCell<_>> and are not Send. Every access to this
// wrapper is serialized by RUNTIME, so the evaluator can move between calling
// threads but can never be accessed by two threads at once.
struct ThreadSafeEvaluator {
    generation: u64,
    evaluator: Evaluator,
}
unsafe impl Send for ThreadSafeEvaluator {}

static RUNTIME: Mutex<Option<ThreadSafeEvaluator>> = Mutex::new(None);
static SCRIPT_CACHE: Mutex<(u64, Option<String>)> = Mutex::new((0, None));

#[cfg(windows)]
#[link(name = "kernel32")]
extern "system" {
    fn GetModuleHandleExW(
        flags: u32,
        module_name_or_address: *const u16,
        module: *mut *mut std::ffi::c_void,
    ) -> i32;
    fn GetModuleFileNameW(module: *mut std::ffi::c_void, filename: *mut u16, size: u32) -> u32;
}

#[cfg(unix)]
#[repr(C)]
struct DlInfo {
    filename: *const c_char,
    _base_address: *mut std::ffi::c_void,
    _symbol_name: *const c_char,
    _symbol_address: *mut std::ffi::c_void,
}

#[cfg(unix)]
#[cfg_attr(any(target_os = "linux", target_os = "android"), link(name = "dl"))]
extern "C" {
    fn dladdr(address: *const std::ffi::c_void, info: *mut DlInfo) -> i32;
}

thread_local! {
    // Error pointers remain valid until the next Kiwi ABI call on this thread.
    static LAST_ERROR: std::cell::RefCell<Option<CString>> = const { std::cell::RefCell::new(None) };
    static IN_RUNTIME_CALL: std::cell::Cell<bool> = const { std::cell::Cell::new(false) };
}

struct RuntimeCallGuard;

impl RuntimeCallGuard {
    fn enter() -> Result<Self, String> {
        let already_active = IN_RUNTIME_CALL.with(|active| {
            let was_active = active.get();
            if !was_active {
                active.set(true);
            }
            was_active
        });
        if already_active {
            Err("reentrant calls into the same Kiwi library are not supported".into())
        } else {
            Ok(Self)
        }
    }
}

impl Drop for RuntimeCallGuard {
    fn drop(&mut self) {
        IN_RUNTIME_CALL.with(|active| active.set(false));
    }
}

fn reject_reentrant_runtime_call() -> Result<(), String> {
    if IN_RUNTIME_CALL.with(std::cell::Cell::get) {
        Err("reentrant calls into the same Kiwi library are not supported".into())
    } else {
        Ok(())
    }
}

#[repr(C)]
#[derive(Clone, Copy)]
pub struct KiwiByteSlice {
    pub data: *mut u8,
    pub length: usize,
}

#[repr(C)]
#[derive(Clone, Copy)]
pub union KiwiValuePayload {
    pub boolean: u32,
    pub i64_value: i64,
    pub f64_value: f64,
    pub str_value: *mut c_char,
    pub bytes: KiwiByteSlice,
}

/// A tagged value used by `kiwi_call`.
///
/// Tags are 0=void, 1=bool, 2=i64, 3=f64, 4=UTF-8 string, 5=null, and 6=bytes.
#[repr(C)]
#[derive(Clone, Copy)]
pub struct KiwiValue {
    pub tag: u32,
    pub payload: KiwiValuePayload,
}

impl KiwiValue {
    fn void() -> Self {
        Self { tag: 0, payload: KiwiValuePayload { i64_value: 0 } }
    }
}

fn set_last_error(message: impl AsRef<str>) {
    let safe_message = message.as_ref().replace('\0', "\\0");
    LAST_ERROR.with(|slot| {
        if let Ok(mut slot) = slot.try_borrow_mut() {
            *slot = CString::new(safe_message).ok();
        }
    });
}

fn clear_last_error() {
    LAST_ERROR.with(|slot| {
        if let Ok(mut slot) = slot.try_borrow_mut() {
            *slot = None;
        }
    });
}

fn ffi_boundary<T: Copy>(fallback: T, operation: impl FnOnce() -> Result<T, String>) -> T {
    match catch_unwind(AssertUnwindSafe(operation)) {
        Ok(Ok(value)) => {
            clear_last_error();
            value
        }
        Ok(Err(message)) => {
            set_last_error(message);
            fallback
        }
        Err(_) => {
            set_last_error("Kiwi runtime panicked while handling a C-ABI call");
            fallback
        }
    }
}

#[cfg(windows)]
fn runtime_module_path() -> Result<std::path::PathBuf, String> {
    use std::os::windows::ffi::OsStringExt;

    const GET_MODULE_HANDLE_EX_FLAG_FROM_ADDRESS: u32 = 0x0000_0004;
    const GET_MODULE_HANDLE_EX_FLAG_UNCHANGED_REFCOUNT: u32 = 0x0000_0002;

    let address = std::ptr::addr_of!(MODULE_ANCHOR) as *const u16;
    let mut module = std::ptr::null_mut();
    let found = unsafe {
        GetModuleHandleExW(
            GET_MODULE_HANDLE_EX_FLAG_FROM_ADDRESS | GET_MODULE_HANDLE_EX_FLAG_UNCHANGED_REFCOUNT,
            address,
            &mut module,
        )
    };
    if found == 0 {
        return Err("could not locate the Kiwi library module".into());
    }

    let mut capacity = 512usize;
    loop {
        let mut buffer = vec![0u16; capacity];
        let length = unsafe { GetModuleFileNameW(module, buffer.as_mut_ptr(), capacity as u32) } as usize;
        if length == 0 {
            return Err("could not read the Kiwi library path".into());
        }
        if length < capacity {
            buffer.truncate(length);
            return Ok(std::path::PathBuf::from(std::ffi::OsString::from_wide(&buffer)));
        }
        if capacity >= 32768 {
            return Err("Kiwi library path exceeds the Windows path limit".into());
        }
        capacity = (capacity * 2).min(32768);
    }
}

#[cfg(unix)]
fn runtime_module_path() -> Result<std::path::PathBuf, String> {
    use std::os::unix::ffi::OsStrExt;

    let mut info = DlInfo {
        filename: std::ptr::null(),
        _base_address: std::ptr::null_mut(),
        _symbol_name: std::ptr::null(),
        _symbol_address: std::ptr::null_mut(),
    };
    let address = std::ptr::addr_of!(MODULE_ANCHOR) as *const std::ffi::c_void;
    if unsafe { dladdr(address, &mut info) } == 0 || info.filename.is_null() {
        return Err("could not locate the Kiwi library module".into());
    }
    let path_bytes = unsafe { CStr::from_ptr(info.filename) }.to_bytes();
    Ok(std::path::PathBuf::from(std::ffi::OsStr::from_bytes(path_bytes)))
}

#[cfg(not(any(windows, unix)))]
fn runtime_module_path() -> Result<std::path::PathBuf, String> {
    Err("embedded Kiwi libraries are unsupported on this platform".into())
}

fn load_embedded_script() -> Result<String, String> {
    let module_path = runtime_module_path()?;
    let bytes = std::fs::read(&module_path)
        .map_err(|error| format!("could not read {}: {error}", module_path.display()))?;
    let trailer_start = bytes
        .len()
        .checked_sub(12)
        .ok_or_else(|| "Kiwi library has no embedded source trailer".to_string())?;
    if &bytes[bytes.len() - 8..] != TRAILER_MAGIC {
        return Err("Kiwi library is missing its embedded source trailer".into());
    }
    let source_len = u32::from_le_bytes(
        bytes[trailer_start..trailer_start + 4]
            .try_into()
            .map_err(|_| "Kiwi library source trailer is malformed".to_string())?,
    ) as usize;
    let source_start = trailer_start
        .checked_sub(source_len)
        .ok_or_else(|| "Kiwi library source length is invalid".to_string())?;
    std::str::from_utf8(&bytes[source_start..trailer_start])
        .map(str::to_owned)
        .map_err(|error| format!("embedded Kiwi source is not UTF-8: {error}"))
}

fn with_evaluator<T>(operation: impl FnOnce(&mut Evaluator) -> Result<T, String>) -> Result<T, String> {
    let _active_call = RuntimeCallGuard::enter()?;
    let mut runtime = RUNTIME
        .lock()
        .map_err(|_| "Kiwi runtime lock was poisoned by an earlier panic".to_string())?;
    let (generation, source) = {
        let cache = SCRIPT_CACHE
            .lock()
            .map_err(|_| "Kiwi source lock was poisoned by an earlier panic".to_string())?;
        (cache.0, cache.1.clone())
    };

    let is_current = runtime
        .as_ref()
        .is_some_and(|instance| instance.generation == generation);
    if !is_current {
        let source = match source {
            Some(source) => source,
            None => load_embedded_script()?,
        };
        let program = Parser::from_source(&source).map_err(|errors| {
            format_errors(
                "parse",
                errors.into_iter().map(|error| format!("{}:{}: {}", error.span.line, error.span.col, error.message)),
            )
        })?;
        let mut checker = TypeChecker::new();
        checker.check_program(&program).map_err(|errors| {
            format_errors(
                "type-check",
                errors.into_iter().map(|error| format!("{}:{}: {}", error.span.line, error.span.col, error.message)),
            )
        })?;

        let mut evaluator = Evaluator::new();
        evaluator
            .load_program(&program)
            .map_err(|error| format!("runtime initialization failed: {error}"))?;
        *runtime = Some(ThreadSafeEvaluator { generation, evaluator });
    }

    let instance = runtime
        .as_mut()
        .ok_or_else(|| "Kiwi runtime did not initialize".to_string())?;
    operation(&mut instance.evaluator)
}

fn format_errors(kind: &str, errors: impl Iterator<Item = String>) -> String {
    let details = errors.collect::<Vec<_>>().join("; ");
    format!("Kiwi {kind} failed: {details}")
}

unsafe fn read_c_string(pointer: *const c_char, label: &str) -> Result<String, String> {
    if pointer.is_null() {
        return Err(format!("{label} must not be null"));
    }
    CStr::from_ptr(pointer)
        .to_str()
        .map(str::to_owned)
        .map_err(|error| format!("{label} must be UTF-8: {error}"))
}

unsafe fn decode_value(value: &KiwiValue) -> Result<Value, String> {
    match value.tag {
        1 => match value.payload.boolean {
            0 => Ok(Value::Bool(false)),
            1 => Ok(Value::Bool(true)),
            _ => Err("boolean argument payload must be 0 or 1".into()),
        },
        2 => Ok(Value::Int(value.payload.i64_value)),
        3 => Ok(Value::Float(value.payload.f64_value)),
        4 => {
            let pointer = value.payload.str_value;
            if pointer.is_null() {
                return Err("string argument pointer must not be null".into());
            }
            CStr::from_ptr(pointer)
                .to_str()
                .map(|text| Value::Str(text.to_owned()))
                .map_err(|error| format!("string argument must be UTF-8: {error}"))
        }
        5 => Ok(Value::Null),
        6 => {
            let bytes = value.payload.bytes;
            if bytes.length > MAX_BYTES {
                return Err(format!("byte argument exceeds the {MAX_BYTES}-byte limit"));
            }
            if bytes.length == 0 {
                return Ok(Value::Bytes(std::rc::Rc::new(std::cell::RefCell::new(Vec::new()))));
            }
            if bytes.data.is_null() {
                return Err("byte argument pointer must not be null when length is nonzero".into());
            }
            let data = std::slice::from_raw_parts(bytes.data, bytes.length).to_vec();
            Ok(Value::Bytes(std::rc::Rc::new(std::cell::RefCell::new(data))))
        }
        0 => Err("void is not a valid argument value".into()),
        tag => Err(format!("unknown KiwiValue tag {tag}")),
    }
}

fn encode_value(value: Value) -> Result<KiwiValue, String> {
    match value {
        Value::Void => Ok(KiwiValue::void()),
        Value::Bool(boolean) => Ok(KiwiValue { tag: 1, payload: KiwiValuePayload { boolean: u32::from(boolean) } }),
        Value::Int(integer) => Ok(KiwiValue { tag: 2, payload: KiwiValuePayload { i64_value: integer } }),
        Value::Float(float) => Ok(KiwiValue { tag: 3, payload: KiwiValuePayload { f64_value: float } }),
        Value::Str(string) => {
            let string = CString::new(string)
                .map_err(|_| "Kiwi string return value contains a NUL byte".to_string())?;
            Ok(KiwiValue { tag: 4, payload: KiwiValuePayload { str_value: string.into_raw() } })
        }
        Value::Bytes(bytes) => {
            let borrowed = bytes.borrow();
            if borrowed.len() > MAX_BYTES {
                return Err(format!("byte result exceeds the {MAX_BYTES}-byte limit"));
            }
            let owned = borrowed.clone().into_boxed_slice();
            drop(borrowed);
            let length = owned.len();
            let data = Box::into_raw(owned) as *mut u8;
            Ok(KiwiValue { tag: 6, payload: KiwiValuePayload { bytes: KiwiByteSlice { data, length } } })
        }
        Value::Result(Ok(value)) => encode_value(*value),
        Value::Result(Err(error)) => Err(format!("exported Kiwi function returned Err({error})")),
        Value::Null => Ok(KiwiValue { tag: 5, payload: KiwiValuePayload { i64_value: 0 } }),
        other => Err(format!("C ABI cannot return Kiwi value of type {}", other)),
    }
}

fn exported_function(evaluator: &Evaluator, name: &str) -> Result<FnDecl, String> {
    let function = evaluator
        .get_function(name)
        .ok_or_else(|| format!("no Kiwi function named '{name}'"))?;
    if !function.is_export {
        return Err(format!("Kiwi function '{name}' is not declared with export fn"));
    }
    Ok(function.clone())
}

fn validate_abi_arguments(function: &FnDecl, arguments: &[Value]) -> Result<(), String> {
    if function.params.len() != arguments.len() {
        return Err(format!(
            "exported function '{}' expects {} arguments, received {}",
            function.name,
            function.params.len(),
            arguments.len()
        ));
    }

    for (parameter, value) in function.params.iter().zip(arguments) {
        let expected = match &parameter.type_expr {
            TypeExpr::Named(name, _) => name.as_str(),
            TypeExpr::Array(_, _) => return Err(format!("parameter '{}' uses arrays, which the C ABI does not support", parameter.name)),
            TypeExpr::Map { .. } => return Err(format!("parameter '{}' uses maps, which the C ABI does not support", parameter.name)),
            TypeExpr::Result { .. } => return Err(format!("parameter '{}' uses Result, which the C ABI does not support", parameter.name)),
        };
        let compatible = match expected {
            "i32" => matches!(value, Value::Int(integer) if i32::try_from(*integer).is_ok()),
            "i64" => matches!(value, Value::Int(_)),
            "u8" => matches!(value, Value::Int(integer) if u8::try_from(*integer).is_ok()),
            "u64" => matches!(value, Value::Int(integer) if *integer >= 0),
            "f64" => matches!(value, Value::Float(_)),
            "bool" => matches!(value, Value::Bool(_)),
            "str" => matches!(value, Value::Str(_)),
            "bytes" => matches!(value, Value::Bytes(_)),
            "any" => matches!(value, Value::Int(_) | Value::Float(_) | Value::Bool(_) | Value::Str(_) | Value::Bytes(_) | Value::Null),
            "void" => false,
            _ => return Err(format!("parameter '{}' uses unsupported C-ABI type '{expected}'", parameter.name)),
        };
        if !compatible {
            return Err(format!(
                "argument '{}' expects '{expected}', received {}",
                parameter.name, value
            ));
        }
    }
    Ok(())
}

/// Loads and type-checks source provided by the host, replacing embedded source.
/// Returns 0 on success and -1 on failure; inspect `kiwi_get_last_error`.
#[no_mangle]
pub extern "C" fn kiwi_init_source(source_ptr: *const c_char) -> i32 {
    ffi_boundary(-1, || {
        reject_reentrant_runtime_call()?;
        let source = unsafe { read_c_string(source_ptr, "source") }?;
        {
            let mut cache = SCRIPT_CACHE
                .lock()
                .map_err(|_| "Kiwi source lock was poisoned by an earlier panic".to_string())?;
            cache.0 = cache
                .0
                .checked_add(1)
                .ok_or_else(|| "Kiwi source generation limit reached".to_string())?;
            cache.1 = Some(source);
        }
        with_evaluator(|_| Ok(()))?;
        Ok(0)
    })
}

/// Calls an exported Kiwi function with tagged primitive or byte-buffer values.
/// Returns 0 on success and -1 on failure; inspect `kiwi_get_last_error`.
#[no_mangle]
pub extern "C" fn kiwi_call(
    function_name_ptr: *const c_char,
    arguments_ptr: *const KiwiValue,
    argument_count: usize,
    out_result: *mut KiwiValue,
) -> i32 {
    ffi_boundary(-1, || {
        if out_result.is_null() {
            return Err("result pointer must not be null".into());
        }
        unsafe { out_result.write(KiwiValue::void()) };
        let function_name = unsafe { read_c_string(function_name_ptr, "function name") }?;
        if argument_count > MAX_ARGUMENTS {
            return Err(format!("at most {MAX_ARGUMENTS} arguments are supported"));
        }
        if argument_count > 0 && arguments_ptr.is_null() {
            return Err("argument array must not be null when argument_count is nonzero".into());
        }

        let arguments = if argument_count == 0 {
            Vec::new()
        } else {
            let raw = unsafe { std::slice::from_raw_parts(arguments_ptr, argument_count) };
            raw.iter()
                .map(|argument| unsafe { decode_value(argument) })
                .collect::<Result<Vec<_>, _>>()?
        };

        with_evaluator(|evaluator| {
            let function = exported_function(evaluator, &function_name)?;
            validate_abi_arguments(&function, &arguments)?;
            let value = evaluator
                .call_function_external(&function, arguments)
                .map_err(|error| error.to_string())?;
            let encoded = encode_value(value)?;
            unsafe { out_result.write(encoded) };
            Ok(0)
        })
    })
}

/// Compatibility entry point for two integer arguments and an integer result.
#[no_mangle]
pub extern "C" fn kiwi_call_i64_2(function_name_ptr: *const c_char, a: i64, b: i64) -> i64 {
    ffi_boundary(0, || {
        let function_name = unsafe { read_c_string(function_name_ptr, "function name") }?;
        with_evaluator(|evaluator| {
            let function = exported_function(evaluator, &function_name)?;
            let arguments = vec![Value::Int(a), Value::Int(b)];
            validate_abi_arguments(&function, &arguments)?;
            match evaluator
                .call_function_external(&function, arguments)
                .map_err(|error| error.to_string())?
            {
                Value::Int(value) => Ok(value),
                Value::Bool(value) => Ok(i64::from(value)),
                other => Err(format!("expected integer or bool result, received {}", other)),
            }
        })
    })
}

/// Compatibility entry point for one string argument, returning an allocated UTF-8 string.
#[no_mangle]
pub extern "C" fn kiwi_call_str_1(
    function_name_ptr: *const c_char,
    argument_ptr: *const c_char,
) -> *mut c_char {
    ffi_boundary(std::ptr::null_mut(), || {
        let function_name = unsafe { read_c_string(function_name_ptr, "function name") }?;
        let argument = if argument_ptr.is_null() {
            String::new()
        } else {
            unsafe { read_c_string(argument_ptr, "string argument") }?
        };

        with_evaluator(|evaluator| {
            let function = exported_function(evaluator, &function_name)?;
            let arguments = vec![Value::Str(argument)];
            validate_abi_arguments(&function, &arguments)?;
            let value = evaluator
                .call_function_external(&function, arguments)
                .map_err(|error| error.to_string())?;
            let string = match value {
                Value::Str(string) => string,
                other => return Err(format!("expected string result, received {}", other)),
            };
            CString::new(string)
                .map(CString::into_raw)
                .map_err(|_| "Kiwi string return value contains a NUL byte".to_string())
        })
    })
}

/// Frees bytes returned through a `KiwiValue` with tag 6.
#[no_mangle]
pub extern "C" fn kiwi_free_bytes(pointer: *mut u8, length: usize) {
    ffi_boundary((), || {
        if length > MAX_BYTES {
            return Err(format!("byte buffer exceeds the {MAX_BYTES}-byte limit"));
        }
        if pointer.is_null() {
            return if length == 0 { Ok(()) } else { Err("byte pointer must not be null".into()) };
        }
        let slice = std::ptr::slice_from_raw_parts_mut(pointer, length);
        unsafe { drop(Box::from_raw(slice)) };
        Ok(())
    });
}

/// Frees a string returned by `kiwi_call` or `kiwi_call_str_1`.
#[no_mangle]
pub extern "C" fn kiwi_free_string(pointer: *mut c_char) {
    ffi_boundary((), || {
        if pointer.is_null() {
            return Ok(());
        }
        unsafe { drop(CString::from_raw(pointer)) };
        Ok(())
    });
}

/// Returns the calling thread's last error, valid until the next Kiwi ABI call on that thread.
#[no_mangle]
pub extern "C" fn kiwi_get_last_error() -> *const c_char {
    LAST_ERROR.with(|slot| {
        slot.try_borrow()
            .ok()
            .and_then(|error| error.as_ref().map(|message| message.as_ptr()))
            .unwrap_or(std::ptr::null())
    })
}

/// Returns the Kiwi toolchain version as a static C string.
#[no_mangle]
pub extern "C" fn kiwi_version() -> *const c_char {
    static VERSION: &str = concat!(env!("CARGO_PKG_VERSION"), "\0");
    VERSION.as_ptr() as *const c_char
}
