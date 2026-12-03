use kiwi_ast::*;
use kiwi_lexer::Span;
use std::collections::HashMap;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Type {
    I32,
    I64,
    U8,
    U64,
    F64,
    Bool,
    Str,
    Bytes,
    Void,
    Any,
    Struct(String),
    Enum(String),
    Array(Box<Type>),
    Map(Box<Type>, Box<Type>),
    Result { ok: Box<Type>, err: Box<Type> },
    Unknown,
}

impl std::fmt::Display for Type {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Type::I32 => write!(f, "i32"),
            Type::I64 => write!(f, "i64"),
            Type::U8 => write!(f, "u8"),
            Type::U64 => write!(f, "u64"),
            Type::F64 => write!(f, "f64"),
            Type::Bool => write!(f, "bool"),
            Type::Str => write!(f, "str"),
            Type::Bytes => write!(f, "bytes"),
            Type::Void => write!(f, "void"),
            Type::Any => write!(f, "any"),
            Type::Struct(name) => write!(f, "{}", name),
            Type::Enum(name) => write!(f, "enum {}", name),
            Type::Array(inner) => write!(f, "[{}]", inner),
            Type::Map(k, v) => write!(f, "map[{}]{}", k, v),
            Type::Result { ok, err } => write!(f, "Result<{}, {}>", ok, err),
            Type::Unknown => write!(f, "<unknown>"),
        }
    }
}

impl Type {
    pub fn is_assignable_to(&self, target: &Type) -> bool {
        if target == &Type::Any
            || self == &Type::Any
            || target == &Type::Unknown
            || self == &Type::Unknown
        {
            return true;
        }
        match (self, target) {
            (Type::Array(a), Type::Array(b)) => a.is_assignable_to(b),
            (Type::Map(k1, v1), Type::Map(k2, v2)) => k1.is_assignable_to(k2) && v1.is_assignable_to(v2),
            (Type::Result { ok: ok1, err: err1 }, Type::Result { ok: ok2, err: err2 }) => {
                ok1.is_assignable_to(ok2) && err1.is_assignable_to(err2)
            }
            _ => self == target || numeric_common_type(self, target).as_ref() == Some(target),
        }
    }

    fn is_integer(&self) -> bool {
        matches!(self, Type::I32 | Type::I64 | Type::U8 | Type::U64)
    }

    fn is_numeric(&self) -> bool {
        self.is_integer() || *self == Type::F64
    }
}

fn numeric_common_type(left: &Type, right: &Type) -> Option<Type> {
    use Type::*;

    if left == right && left.is_numeric() {
        return Some(left.clone());
    }

    match (left, right) {
        (U8, I32) | (I32, U8) => Some(I32),
        (U8, I64) | (I64, U8) | (I32, I64) | (I64, I32) => Some(I64),
        (U8, U64) | (U64, U8) => Some(U64),
        (U8, F64) | (F64, U8) | (I32, F64) | (F64, I32) => Some(F64),
        _ => None,
    }
}

fn common_type(left: &Type, right: &Type) -> Option<Type> {
    if left == right {
        Some(left.clone())
    } else if *left == Type::Unknown {
        Some(right.clone())
    } else if *right == Type::Unknown {
        Some(left.clone())
    } else if *left == Type::Any || *right == Type::Any {
        Some(Type::Any)
    } else if let Some(numeric) = numeric_common_type(left, right) {
        Some(numeric)
    } else if left.is_assignable_to(right) {
        Some(right.clone())
    } else if right.is_assignable_to(left) {
        Some(left.clone())
    } else {
        None
    }
}

fn integer_constant_value(expr: &Expr) -> Option<i64> {
    match expr {
        Expr::Literal(Literal::Int(value), _) => Some(*value),
        Expr::Unary { op: UnaryOp::Pos, expr, .. } => integer_constant_value(expr),
        Expr::Unary { op: UnaryOp::Neg, expr, .. } => integer_constant_value(expr)?.checked_neg(),
        _ => None,
    }
}

fn integer_constant_assignable_to(value: i64, expected: &Type) -> bool {
    match expected {
        Type::I32 => i32::try_from(value).is_ok(),
        Type::I64 => true,
        Type::U8 => u8::try_from(value).is_ok(),
        Type::U64 => value >= 0,
        Type::F64 => (-9_007_199_254_740_992i64..=9_007_199_254_740_992i64).contains(&value),
        _ => false,
    }
}

fn expression_assignable_to(expr: &Expr, actual: &Type, expected: &Type) -> bool {
    if actual.is_assignable_to(expected) {
        return true;
    }

    let Some(value) = integer_constant_value(expr) else {
        return false;
    };
    integer_constant_assignable_to(value, expected)
}

#[derive(Debug, Clone)]
pub struct StructInfo {
    pub name: String,
    pub fields: HashMap<String, Type>,
    pub field_order: Vec<String>,
}

#[derive(Debug, Clone)]
pub struct EnumInfo {
    pub name: String,
    pub variants: HashMap<String, Option<Vec<Type>>>,
}

#[derive(Debug, Clone)]
pub struct FnSig {
    pub name: String,
    pub params: Vec<(String, Type)>,
    pub return_type: Type,
}

#[derive(Debug, Clone)]
pub struct VarSymbol {
    pub name: String,
    pub ty: Type,
    pub is_mutable: bool,
}

#[derive(Debug, Clone)]
pub struct SemaError {
    pub message: String,
    pub span: Span,
}

pub struct Scope {
    variables: HashMap<String, VarSymbol>,
}

pub struct TypeChecker {
    structs: HashMap<String, StructInfo>,
    enums: HashMap<String, EnumInfo>,
    functions: HashMap<String, FnSig>,
    builtin_function_names: std::collections::HashSet<String>,
    scopes: Vec<Scope>,
    current_return_type: Option<Type>,
    defer_depth: usize,
    errors: Vec<SemaError>,
}

impl TypeChecker {
    pub fn new() -> Self {
        let mut tc = Self {
            structs: HashMap::new(),
            enums: HashMap::new(),
            functions: HashMap::new(),
            builtin_function_names: std::collections::HashSet::new(),
            scopes: vec![Scope {
                variables: HashMap::new(),
            }],
            current_return_type: None,
            defer_depth: 0,
            errors: Vec::new(),
        };

        // Register default global functions (print, read, write, etc.)
        tc.functions.insert(
            "print".into(),
            FnSig {
                name: "print".into(),
                params: vec![("msg".into(), Type::Any)],
                return_type: Type::Void,
            },
        );
        tc.functions.insert(
            "println".into(),
            FnSig {
                name: "println".into(),
                params: vec![("msg".into(), Type::Any)],
                return_type: Type::Void,
            },
        );
        tc.functions.insert(
            "assert".into(),
            FnSig {
                name: "assert".into(),
                params: vec![("condition".into(), Type::Bool)],
                return_type: Type::Void,
            },
        );
        tc.functions.insert(
            "assert_eq".into(),
            FnSig {
                name: "assert_eq".into(),
                params: vec![("actual".into(), Type::Any), ("expected".into(), Type::Any)],
                return_type: Type::Void,
            },
        );
        tc.functions.insert(
            "assert_ne".into(),
            FnSig {
                name: "assert_ne".into(),
                params: vec![("left".into(), Type::Any), ("right".into(), Type::Any)],
                return_type: Type::Void,
            },
        );
        tc.functions.insert(
            "to_string".into(),
            FnSig {
                name: "to_string".into(),
                params: vec![("val".into(), Type::Any)],
                return_type: Type::Str,
            },
        );
        tc.functions.insert(
            "read".into(),
            FnSig {
                name: "read".into(),
                params: vec![("path".into(), Type::Str)],
                return_type: Type::Result {
                    ok: Box::new(Type::Str),
                    err: Box::new(Type::Struct("Error".into())),
                },
            },
        );
        tc.functions.insert(
            "write".into(),
            FnSig {
                name: "write".into(),
                params: vec![("path".into(), Type::Str), ("content".into(), Type::Str)],
                return_type: Type::Result {
                    ok: Box::new(Type::Void),
                    err: Box::new(Type::Struct("Error".into())),
                },
            },
        );
        tc.functions.insert(
            "len".into(),
            FnSig {
                name: "len".into(),
                params: vec![("val".into(), Type::Any)],
                return_type: Type::I32,
            },
        );
        tc.functions.insert(
            "replace".into(),
            FnSig {
                name: "replace".into(),
                params: vec![("src".into(), Type::Str), ("from".into(), Type::Str), ("to".into(), Type::Str)],
                return_type: Type::Str,
            },
        );
        tc.functions.insert(
            "trim".into(),
            FnSig {
                name: "trim".into(),
                params: vec![("src".into(), Type::Str)],
                return_type: Type::Str,
            },
        );
        tc.functions.insert(
            "kiwi_obfuscate".into(),
            FnSig {
                name: "kiwi_obfuscate".into(),
                params: vec![("code".into(), Type::Str), ("preset".into(), Type::Str)],
                return_type: Type::Str,
            },
        );
        tc.functions.insert(
            "split".into(),
            FnSig {
                name: "split".into(),
                params: vec![("src".into(), Type::Str), ("sep".into(), Type::Str)],
                return_type: Type::Array(Box::new(Type::Str)),
            },
        );
        tc.functions.insert(
            "join".into(),
            FnSig {
                name: "join".into(),
                params: vec![("arr".into(), Type::Any), ("sep".into(), Type::Str)],
                return_type: Type::Str,
            },
        );
        tc.functions.insert(
            "push".into(),
            FnSig {
                name: "push".into(),
                params: vec![("arr".into(), Type::Any), ("item".into(), Type::Any)],
                return_type: Type::Void,
            },
        );
        tc.functions.insert(
            "slice".into(),
            FnSig {
                name: "slice".into(),
                params: vec![("val".into(), Type::Any), ("start".into(), Type::I32), ("end".into(), Type::I32)],
                return_type: Type::Any,
            },
        );
        tc.functions.insert(
            "chars".into(),
            FnSig {
                name: "chars".into(),
                params: vec![("src".into(), Type::Str)],
                return_type: Type::Array(Box::new(Type::Str)),
            },
        );
        tc.functions.insert(
            "ord".into(),
            FnSig {
                name: "ord".into(),
                params: vec![("ch".into(), Type::Str)],
                return_type: Type::I32,
            },
        );
        tc.functions.insert(
            "chr".into(),
            FnSig {
                name: "chr".into(),
                params: vec![("code".into(), Type::I32)],
                return_type: Type::Str,
            },
        );
        tc.functions.insert(
            "hex".into(),
            FnSig {
                name: "hex".into(),
                params: vec![("code".into(), Type::I32)],
                return_type: Type::Str,
            },
        );
        tc.functions.insert(
            "rand".into(),
            FnSig {
                name: "rand".into(),
                params: vec![("min".into(), Type::I32), ("max".into(), Type::I32)],
                return_type: Type::I32,
            },
        );
        tc.functions.insert(
            "keys".into(),
            FnSig {
                name: "keys".into(),
                params: vec![("m".into(), Type::Any)],
                return_type: Type::Array(Box::new(Type::Str)),
            },
        );
        tc.functions.insert(
            "has".into(),
            FnSig {
                name: "has".into(),
                params: vec![("m".into(), Type::Any), ("k".into(), Type::Any)],
                return_type: Type::Bool,
            },
        );
        tc.functions.insert(
            "Ok".into(),
            FnSig {
                name: "Ok".into(),
                params: vec![],
                return_type: Type::Result {
                    ok: Box::new(Type::Void),
                    err: Box::new(Type::Any),
                },
            },
        );
        tc.functions.insert(
            "Err".into(),
            FnSig {
                name: "Err".into(),
                params: vec![("error".into(), Type::Any)],
                return_type: Type::Result {
                    ok: Box::new(Type::Any),
                    err: Box::new(Type::Any),
                },
            },
        );
        tc.functions.insert(
            "Error".into(),
            FnSig {
                name: "Error".into(),
                params: vec![("error".into(), Type::Any)],
                return_type: Type::Result {
                    ok: Box::new(Type::Any),
                    err: Box::new(Type::Any),
                },
            },
        );

        // --- std/bytes ---
        tc.functions.insert("bytes_new".into(), FnSig { name: "bytes_new".into(), params: vec![], return_type: Type::Bytes });
        tc.functions.insert("bytes_with_capacity".into(), FnSig { name: "bytes_with_capacity".into(), params: vec![("cap".into(), Type::I32)], return_type: Type::Bytes });
        tc.functions.insert("bytes_from_array".into(), FnSig { name: "bytes_from_array".into(), params: vec![("arr".into(), Type::Any)], return_type: Type::Bytes });
        tc.functions.insert("bytes_to_array".into(), FnSig { name: "bytes_to_array".into(), params: vec![("buf".into(), Type::Any)], return_type: Type::Array(Box::new(Type::I32)) });
        tc.functions.insert("bytes_write_u8".into(), FnSig { name: "bytes_write_u8".into(), params: vec![("buf".into(), Type::Any), ("val".into(), Type::I32)], return_type: Type::Void });
        tc.functions.insert("bytes_write_u16_le".into(), FnSig { name: "bytes_write_u16_le".into(), params: vec![("buf".into(), Type::Any), ("val".into(), Type::I32)], return_type: Type::Void });
        tc.functions.insert("bytes_write_u32_le".into(), FnSig { name: "bytes_write_u32_le".into(), params: vec![("buf".into(), Type::Any), ("val".into(), Type::Any)], return_type: Type::Void });
        tc.functions.insert("bytes_write_u64_le".into(), FnSig { name: "bytes_write_u64_le".into(), params: vec![("buf".into(), Type::Any), ("val".into(), Type::Any)], return_type: Type::Void });
        tc.functions.insert("bytes_write_u32_be".into(), FnSig { name: "bytes_write_u32_be".into(), params: vec![("buf".into(), Type::Any), ("val".into(), Type::Any)], return_type: Type::Void });
        tc.functions.insert("bytes_write_varint".into(), FnSig { name: "bytes_write_varint".into(), params: vec![("buf".into(), Type::Any), ("val".into(), Type::Any)], return_type: Type::Void });
        tc.functions.insert("bytes_write_string".into(), FnSig { name: "bytes_write_string".into(), params: vec![("buf".into(), Type::Any), ("str".into(), Type::Str)], return_type: Type::Void });
        tc.functions.insert("bytes_read_u8".into(), FnSig { name: "bytes_read_u8".into(), params: vec![("buf".into(), Type::Any), ("offset".into(), Type::I32)], return_type: Type::I32 });
        tc.functions.insert("bytes_read_u16_le".into(), FnSig { name: "bytes_read_u16_le".into(), params: vec![("buf".into(), Type::Any), ("offset".into(), Type::I32)], return_type: Type::I32 });
        tc.functions.insert("bytes_read_u32_le".into(), FnSig { name: "bytes_read_u32_le".into(), params: vec![("buf".into(), Type::Any), ("offset".into(), Type::I32)], return_type: Type::I64 });
        tc.functions.insert("bytes_read_varint".into(), FnSig { name: "bytes_read_varint".into(), params: vec![("buf".into(), Type::Any), ("offset".into(), Type::I32)], return_type: Type::Array(Box::new(Type::I64)) });
        tc.functions.insert("bytes_len".into(), FnSig { name: "bytes_len".into(), params: vec![("buf".into(), Type::Any)], return_type: Type::I32 });
        tc.functions.insert("bytes_to_hex".into(), FnSig { name: "bytes_to_hex".into(), params: vec![("buf".into(), Type::Any)], return_type: Type::Str });
        tc.functions.insert("bytes_from_hex".into(), FnSig { name: "bytes_from_hex".into(), params: vec![("s".into(), Type::Str)], return_type: Type::Bytes });
        tc.functions.insert("rotl".into(), FnSig { name: "rotl".into(), params: vec![("val".into(), Type::Any), ("n".into(), Type::I32)], return_type: Type::I64 });
        tc.functions.insert("rotr".into(), FnSig { name: "rotr".into(), params: vec![("val".into(), Type::Any), ("n".into(), Type::I32)], return_type: Type::I64 });

        // --- std/collections (Set, BitSet & Enhanced collection helpers) ---
        tc.functions.insert("map_keys".into(), FnSig { name: "map_keys".into(), params: vec![("m".into(), Type::Any)], return_type: Type::Array(Box::new(Type::Str)) });
        tc.functions.insert("map_values".into(), FnSig { name: "map_values".into(), params: vec![("m".into(), Type::Any)], return_type: Type::Array(Box::new(Type::Any)) });
        tc.functions.insert("map_remove".into(), FnSig { name: "map_remove".into(), params: vec![("m".into(), Type::Any), ("k".into(), Type::Any)], return_type: Type::Bool });
        tc.functions.insert("map_clear".into(), FnSig { name: "map_clear".into(), params: vec![("m".into(), Type::Any)], return_type: Type::Void });
        tc.functions.insert("array_pop".into(), FnSig { name: "array_pop".into(), params: vec![("arr".into(), Type::Any)], return_type: Type::Any });
        tc.functions.insert("array_insert".into(), FnSig { name: "array_insert".into(), params: vec![("arr".into(), Type::Any), ("idx".into(), Type::I32), ("item".into(), Type::Any)], return_type: Type::Void });
        tc.functions.insert("array_remove".into(), FnSig { name: "array_remove".into(), params: vec![("arr".into(), Type::Any), ("idx".into(), Type::I32)], return_type: Type::Any });
        tc.functions.insert("array_reverse".into(), FnSig { name: "array_reverse".into(), params: vec![("arr".into(), Type::Any)], return_type: Type::Array(Box::new(Type::Any)) });
        tc.functions.insert("array_contains".into(), FnSig { name: "array_contains".into(), params: vec![("arr".into(), Type::Any), ("item".into(), Type::Any)], return_type: Type::Bool });
        tc.functions.insert("set_new".into(), FnSig { name: "set_new".into(), params: vec![], return_type: Type::Any });
        tc.functions.insert("set_add".into(), FnSig { name: "set_add".into(), params: vec![("s".into(), Type::Any), ("item".into(), Type::Any)], return_type: Type::Void });
        tc.functions.insert("set_has".into(), FnSig { name: "set_has".into(), params: vec![("s".into(), Type::Any), ("item".into(), Type::Any)], return_type: Type::Bool });
        tc.functions.insert("set_remove".into(), FnSig { name: "set_remove".into(), params: vec![("s".into(), Type::Any), ("item".into(), Type::Any)], return_type: Type::Void });
        tc.functions.insert("set_len".into(), FnSig { name: "set_len".into(), params: vec![("s".into(), Type::Any)], return_type: Type::I32 });
        tc.functions.insert("set_to_array".into(), FnSig { name: "set_to_array".into(), params: vec![("s".into(), Type::Any)], return_type: Type::Array(Box::new(Type::Any)) });

        tc.functions.insert("bitset_new".into(), FnSig { name: "bitset_new".into(), params: vec![("size".into(), Type::I32)], return_type: Type::Any });
        tc.functions.insert("bitset_set".into(), FnSig { name: "bitset_set".into(), params: vec![("bs".into(), Type::Any), ("idx".into(), Type::I32), ("val".into(), Type::Bool)], return_type: Type::Void });
        tc.functions.insert("bitset_get".into(), FnSig { name: "bitset_get".into(), params: vec![("bs".into(), Type::Any), ("idx".into(), Type::I32)], return_type: Type::Bool });
        tc.functions.insert("bitset_union".into(), FnSig { name: "bitset_union".into(), params: vec![("bs1".into(), Type::Any), ("bs2".into(), Type::Any)], return_type: Type::Any });
        tc.functions.insert("bitset_intersect".into(), FnSig { name: "bitset_intersect".into(), params: vec![("bs1".into(), Type::Any), ("bs2".into(), Type::Any)], return_type: Type::Any });
        tc.functions.insert("bitset_count".into(), FnSig { name: "bitset_count".into(), params: vec![("bs".into(), Type::Any)], return_type: Type::I32 });
        tc.functions.insert("bitset_to_array".into(), FnSig { name: "bitset_to_array".into(), params: vec![("bs".into(), Type::Any)], return_type: Type::Array(Box::new(Type::I32)) });

        // --- std/arena ---
        tc.functions.insert("arena_new".into(), FnSig { name: "arena_new".into(), params: vec![], return_type: Type::Any });
        tc.functions.insert("arena_alloc".into(), FnSig { name: "arena_alloc".into(), params: vec![("arena".into(), Type::Any), ("item".into(), Type::Any)], return_type: Type::I32 });
        tc.functions.insert("arena_get".into(), FnSig { name: "arena_get".into(), params: vec![("arena".into(), Type::Any), ("id".into(), Type::I32)], return_type: Type::Any });
        tc.functions.insert("arena_set".into(), FnSig { name: "arena_set".into(), params: vec![("arena".into(), Type::Any), ("id".into(), Type::I32), ("item".into(), Type::Any)], return_type: Type::Void });
        tc.functions.insert("arena_len".into(), FnSig { name: "arena_len".into(), params: vec![("arena".into(), Type::Any)], return_type: Type::I32 });
        tc.functions.insert("arena_clear".into(), FnSig { name: "arena_clear".into(), params: vec![("arena".into(), Type::Any)], return_type: Type::Void });

        // --- std/ffi ---
        tc.functions.insert("ffi_load".into(), FnSig { name: "ffi_load".into(), params: vec![("lib".into(), Type::Str)], return_type: Type::I64 });
        tc.functions.insert("ffi_unload".into(), FnSig { name: "ffi_unload".into(), params: vec![("handle".into(), Type::I64)], return_type: Type::Bool });
        tc.functions.insert("ffi_call".into(), FnSig { name: "ffi_call".into(), params: vec![("lib".into(), Type::I64), ("sym".into(), Type::Str), ("args".into(), Type::Any), ("ret_ty".into(), Type::Str)], return_type: Type::Any });

        // --- std/fs & rootfs ---
        tc.functions.insert("fs_exists".into(), FnSig { name: "fs_exists".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("fs_is_dir".into(), FnSig { name: "fs_is_dir".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("fs_list_dir".into(), FnSig { name: "fs_list_dir".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Array(Box::new(Type::Str)) });
        tc.functions.insert("fs_create_dir".into(), FnSig { name: "fs_create_dir".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("fs_remove".into(), FnSig { name: "fs_remove".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("fs_remove_dir_all".into(), FnSig { name: "fs_remove_dir_all".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("fs_write".into(), FnSig { name: "fs_write".into(), params: vec![("path".into(), Type::Str), ("content".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("fs_read".into(), FnSig { name: "fs_read".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("fs_append".into(), FnSig { name: "fs_append".into(), params: vec![("path".into(), Type::Str), ("content".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("fs_read_bytes".into(), FnSig { name: "fs_read_bytes".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Bytes });
        tc.functions.insert("fs_write_bytes".into(), FnSig { name: "fs_write_bytes".into(), params: vec![("path".into(), Type::Str), ("buf".into(), Type::Any)], return_type: Type::Bool });
        tc.functions.insert("fs_copy".into(), FnSig { name: "fs_copy".into(), params: vec![("src".into(), Type::Str), ("dst".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("fs_symlink".into(), FnSig { name: "fs_symlink".into(), params: vec![("target".into(), Type::Str), ("link_path".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("fs_read_link".into(), FnSig { name: "fs_read_link".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("fs_chmod".into(), FnSig { name: "fs_chmod".into(), params: vec![("path".into(), Type::Str), ("mode".into(), Type::I32)], return_type: Type::Bool });
        tc.functions.insert("fs_walk_dir".into(), FnSig { name: "fs_walk_dir".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Array(Box::new(Type::Str)) });
        tc.functions.insert("fs_metadata".into(), FnSig { name: "fs_metadata".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Map(Box::new(Type::Str), Box::new(Type::Any)) });

        // --- std/env & process ---
        tc.functions.insert("env_get".into(), FnSig { name: "env_get".into(), params: vec![("key".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("env_set".into(), FnSig { name: "env_set".into(), params: vec![("key".into(), Type::Str), ("val".into(), Type::Str)], return_type: Type::Void });
        tc.functions.insert("env_remove".into(), FnSig { name: "env_remove".into(), params: vec![("key".into(), Type::Str)], return_type: Type::Void });
        tc.functions.insert("env_all".into(), FnSig { name: "env_all".into(), params: vec![], return_type: Type::Map(Box::new(Type::Str), Box::new(Type::Str)) });
        tc.functions.insert("env_args".into(), FnSig { name: "env_args".into(), params: vec![], return_type: Type::Array(Box::new(Type::Str)) });
        tc.functions.insert("sys_os".into(), FnSig { name: "sys_os".into(), params: vec![], return_type: Type::Str });
        tc.functions.insert("sys_arch".into(), FnSig { name: "sys_arch".into(), params: vec![], return_type: Type::Str });
        tc.functions.insert("sys_cpu_count".into(), FnSig { name: "sys_cpu_count".into(), params: vec![], return_type: Type::I32 });
        tc.functions.insert("process_exec".into(), FnSig { name: "process_exec".into(), params: vec![("cmd".into(), Type::Str), ("args".into(), Type::Any)], return_type: Type::Map(Box::new(Type::Str), Box::new(Type::Any)) });
        tc.functions.insert("process_exec_piped".into(), FnSig { name: "process_exec_piped".into(), params: vec![("cmd".into(), Type::Str), ("args".into(), Type::Any), ("stdin_str".into(), Type::Str)], return_type: Type::Map(Box::new(Type::Str), Box::new(Type::Any)) });

        // --- std/time ---
        tc.functions.insert("time_now_ms".into(), FnSig { name: "time_now_ms".into(), params: vec![], return_type: Type::I64 });
        tc.functions.insert("time_now_unix".into(), FnSig { name: "time_now_unix".into(), params: vec![], return_type: Type::I64 });
        tc.functions.insert("time_sleep".into(), FnSig { name: "time_sleep".into(), params: vec![("ms".into(), Type::I32)], return_type: Type::Void });
        tc.functions.insert("sleep".into(), FnSig { name: "sleep".into(), params: vec![("ms".into(), Type::I32)], return_type: Type::Void });

        // --- std/parse (INI, KV, TOML, JSON) ---
        tc.functions.insert("json_parse".into(), FnSig { name: "json_parse".into(), params: vec![("src".into(), Type::Str)], return_type: Type::Any });
        tc.functions.insert("json_stringify".into(), FnSig { name: "json_stringify".into(), params: vec![("val".into(), Type::Any)], return_type: Type::Str });
        tc.functions.insert("ini_parse".into(), FnSig { name: "ini_parse".into(), params: vec![("text".into(), Type::Str)], return_type: Type::Map(Box::new(Type::Str), Box::new(Type::Any)) });
        tc.functions.insert("ini_stringify".into(), FnSig { name: "ini_stringify".into(), params: vec![("data".into(), Type::Any)], return_type: Type::Str });
        tc.functions.insert("kv_parse".into(), FnSig { name: "kv_parse".into(), params: vec![("text".into(), Type::Str), ("sep".into(), Type::Str)], return_type: Type::Map(Box::new(Type::Str), Box::new(Type::Str)) });
        tc.functions.insert("kv_stringify".into(), FnSig { name: "kv_stringify".into(), params: vec![("data".into(), Type::Any), ("sep".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("toml_parse".into(), FnSig { name: "toml_parse".into(), params: vec![("text".into(), Type::Str)], return_type: Type::Any });
        tc.functions.insert("toml_stringify".into(), FnSig { name: "toml_stringify".into(), params: vec![("data".into(), Type::Any)], return_type: Type::Str });

        // --- std/regex ---
        tc.functions.insert("regex_match".into(), FnSig { name: "regex_match".into(), params: vec![("pattern".into(), Type::Str), ("text".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("regex_find".into(), FnSig { name: "regex_find".into(), params: vec![("pattern".into(), Type::Str), ("text".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("regex_find_all".into(), FnSig { name: "regex_find_all".into(), params: vec![("pattern".into(), Type::Str), ("text".into(), Type::Str)], return_type: Type::Array(Box::new(Type::Str)) });
        tc.functions.insert("regex_captures".into(), FnSig { name: "regex_captures".into(), params: vec![("pattern".into(), Type::Str), ("text".into(), Type::Str)], return_type: Type::Array(Box::new(Type::Str)) });
        tc.functions.insert("regex_replace".into(), FnSig { name: "regex_replace".into(), params: vec![("pattern".into(), Type::Str), ("replacement".into(), Type::Str), ("text".into(), Type::Str)], return_type: Type::Str });

        // --- std/str string utilities ---
        tc.functions.insert("str_starts_with".into(), FnSig { name: "str_starts_with".into(), params: vec![("s".into(), Type::Str), ("prefix".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("str_ends_with".into(), FnSig { name: "str_ends_with".into(), params: vec![("s".into(), Type::Str), ("suffix".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("str_contains".into(), FnSig { name: "str_contains".into(), params: vec![("s".into(), Type::Str), ("needle".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("str_index_of".into(), FnSig { name: "str_index_of".into(), params: vec![("s".into(), Type::Str), ("needle".into(), Type::Str)], return_type: Type::I32 });
        tc.functions.insert("str_lines".into(), FnSig { name: "str_lines".into(), params: vec![("s".into(), Type::Str)], return_type: Type::Array(Box::new(Type::Str)) });
        tc.functions.insert("str_to_lower".into(), FnSig { name: "str_to_lower".into(), params: vec![("s".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("str_to_upper".into(), FnSig { name: "str_to_upper".into(), params: vec![("s".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("str_pad_left".into(), FnSig { name: "str_pad_left".into(), params: vec![("s".into(), Type::Str), ("width".into(), Type::I32), ("pad".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("str_pad_right".into(), FnSig { name: "str_pad_right".into(), params: vec![("s".into(), Type::Str), ("width".into(), Type::I32), ("pad".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("str_repeat".into(), FnSig { name: "str_repeat".into(), params: vec![("s".into(), Type::Str), ("count".into(), Type::I32)], return_type: Type::Str });

        // --- std/crypto & encoding ---
        tc.functions.insert("hash_sha256".into(), FnSig { name: "hash_sha256".into(), params: vec![("data".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("hash_sha256_file".into(), FnSig { name: "hash_sha256_file".into(), params: vec![("path".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("base64_encode".into(), FnSig { name: "base64_encode".into(), params: vec![("data".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("base64_encode_bytes".into(), FnSig { name: "base64_encode_bytes".into(), params: vec![("data".into(), Type::Bytes)], return_type: Type::Str });
        tc.functions.insert("base64_decode".into(), FnSig { name: "base64_decode".into(), params: vec![("data".into(), Type::Str)], return_type: Type::Str });
        tc.functions.insert("base64_decode_bytes".into(), FnSig { name: "base64_decode_bytes".into(), params: vec![("data".into(), Type::Str)], return_type: Type::Bytes });

        // --- std/math ---
        tc.functions.insert("math_min".into(), FnSig { name: "math_min".into(), params: vec![("a".into(), Type::Any), ("b".into(), Type::Any)], return_type: Type::Any });
        tc.functions.insert("math_max".into(), FnSig { name: "math_max".into(), params: vec![("a".into(), Type::Any), ("b".into(), Type::Any)], return_type: Type::Any });
        tc.functions.insert("math_clamp".into(), FnSig { name: "math_clamp".into(), params: vec![("val".into(), Type::Any), ("min".into(), Type::Any), ("max".into(), Type::Any)], return_type: Type::Any });
        tc.functions.insert("math_round".into(), FnSig { name: "math_round".into(), params: vec![("val".into(), Type::Any)], return_type: Type::I64 });
        tc.functions.insert("math_sqrt".into(), FnSig { name: "math_sqrt".into(), params: vec![("val".into(), Type::Any)], return_type: Type::F64 });
        tc.functions.insert("math_pow".into(), FnSig { name: "math_pow".into(), params: vec![("base".into(), Type::Any), ("exp".into(), Type::Any)], return_type: Type::F64 });
        tc.functions.insert("math_floor".into(), FnSig { name: "math_floor".into(), params: vec![("val".into(), Type::Any)], return_type: Type::I64 });
        tc.functions.insert("math_ceil".into(), FnSig { name: "math_ceil".into(), params: vec![("val".into(), Type::Any)], return_type: Type::I64 });
        tc.functions.insert("math_abs".into(), FnSig { name: "math_abs".into(), params: vec![("val".into(), Type::Any)], return_type: Type::Any });
        tc.functions.insert("math_sin".into(), FnSig { name: "math_sin".into(), params: vec![("val".into(), Type::Any)], return_type: Type::F64 });
        tc.functions.insert("math_cos".into(), FnSig { name: "math_cos".into(), params: vec![("val".into(), Type::Any)], return_type: Type::F64 });
        tc.functions.insert("math_pi".into(), FnSig { name: "math_pi".into(), params: vec![], return_type: Type::F64 });
        tc.functions.insert("rand_float".into(), FnSig { name: "rand_float".into(), params: vec![], return_type: Type::F64 });
        tc.functions.insert("rand_bytes".into(), FnSig { name: "rand_bytes".into(), params: vec![("count".into(), Type::I32)], return_type: Type::Bytes });

        // --- std/net & http ---
        tc.functions.insert("http_get".into(), FnSig { name: "http_get".into(), params: vec![("url".into(), Type::Str)], return_type: Type::Map(Box::new(Type::Str), Box::new(Type::Any)) });
        tc.functions.insert("http_post".into(), FnSig { name: "http_post".into(), params: vec![("url".into(), Type::Str), ("body".into(), Type::Str), ("content_type".into(), Type::Str)], return_type: Type::Map(Box::new(Type::Str), Box::new(Type::Any)) });
        tc.functions.insert("tcp_listen".into(), FnSig { name: "tcp_listen".into(), params: vec![("addr".into(), Type::Str)], return_type: Type::I64 });
        tc.functions.insert("tcp_accept_string".into(), FnSig { name: "tcp_accept_string".into(), params: vec![("listener".into(), Type::I64)], return_type: Type::Map(Box::new(Type::Str), Box::new(Type::Any)) });
        tc.functions.insert("tcp_respond".into(), FnSig { name: "tcp_respond".into(), params: vec![("stream_id".into(), Type::I64), ("resp".into(), Type::Str)], return_type: Type::Void });
        tc.functions.insert("tcp_connect".into(), FnSig { name: "tcp_connect".into(), params: vec![("addr".into(), Type::Str)], return_type: Type::I64 });
        tc.functions.insert("tcp_send".into(), FnSig { name: "tcp_send".into(), params: vec![("stream_id".into(), Type::I64), ("data".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("tcp_recv".into(), FnSig { name: "tcp_recv".into(), params: vec![("stream_id".into(), Type::I64), ("max_bytes".into(), Type::I32)], return_type: Type::Str });
        tc.functions.insert("tcp_close".into(), FnSig { name: "tcp_close".into(), params: vec![("stream_id".into(), Type::I64)], return_type: Type::Bool });

        // --- std/python (Python Interop & UnityPy bridge) ---
        tc.functions.insert("py_eval".into(), FnSig { name: "py_eval".into(), params: vec![("expr".into(), Type::Str)], return_type: Type::Any });
        tc.functions.insert("py_exec".into(), FnSig { name: "py_exec".into(), params: vec![("code".into(), Type::Str)], return_type: Type::Map(Box::new(Type::Str), Box::new(Type::Any)) });
        tc.functions.insert("py_call".into(), FnSig { name: "py_call".into(), params: vec![("module".into(), Type::Str), ("function".into(), Type::Str), ("args".into(), Type::Any)], return_type: Type::Any });
        tc.functions.insert("py_install".into(), FnSig { name: "py_install".into(), params: vec![("package".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("unity_load_bundle".into(), FnSig { name: "unity_load_bundle".into(), params: vec![("bundle_path".into(), Type::Str)], return_type: Type::Map(Box::new(Type::Str), Box::new(Type::Any)) });
        tc.functions.insert("unity_extract_assets".into(), FnSig { name: "unity_extract_assets".into(), params: vec![("bundle_path".into(), Type::Str), ("output_dir".into(), Type::Str)], return_type: Type::Array(Box::new(Type::Str)) });

        // --- std/game & vector math ---
        tc.functions.insert("game_window".into(), FnSig { name: "game_window".into(), params: vec![("title".into(), Type::Str), ("width".into(), Type::I32), ("height".into(), Type::I32)], return_type: Type::I64 });
        tc.functions.insert("game_window_width".into(), FnSig { name: "game_window_width".into(), params: vec![("window".into(), Type::I64)], return_type: Type::I32 });
        tc.functions.insert("game_window_height".into(), FnSig { name: "game_window_height".into(), params: vec![("window".into(), Type::I64)], return_type: Type::I32 });
        tc.functions.insert("game_set_target_fps".into(), FnSig { name: "game_set_target_fps".into(), params: vec![("window".into(), Type::I64), ("fps".into(), Type::I32)], return_type: Type::Void });
        tc.functions.insert("game_set_title".into(), FnSig { name: "game_set_title".into(), params: vec![("window".into(), Type::I64), ("title".into(), Type::Str)], return_type: Type::Void });
        tc.functions.insert("game_draw_text".into(), FnSig { name: "game_draw_text".into(), params: vec![("window".into(), Type::I64), ("text".into(), Type::Str), ("x".into(), Type::F64), ("y".into(), Type::F64), ("color".into(), Type::I32), ("scale".into(), Type::I32)], return_type: Type::Void });
        tc.functions.insert("game_load_texture".into(), FnSig { name: "game_load_texture".into(), params: vec![("path".into(), Type::Str)], return_type: Type::I64 });
        tc.functions.insert("game_texture_width".into(), FnSig { name: "game_texture_width".into(), params: vec![("texture".into(), Type::I64)], return_type: Type::I32 });
        tc.functions.insert("game_texture_height".into(), FnSig { name: "game_texture_height".into(), params: vec![("texture".into(), Type::I64)], return_type: Type::I32 });
        tc.functions.insert("game_texture_free".into(), FnSig { name: "game_texture_free".into(), params: vec![("texture".into(), Type::I64)], return_type: Type::Bool });
        tc.functions.insert("game_draw_texture".into(), FnSig { name: "game_draw_texture".into(), params: vec![("window".into(), Type::I64), ("texture".into(), Type::I64), ("x".into(), Type::F64), ("y".into(), Type::F64)], return_type: Type::Void });
        tc.functions.insert("game_draw_texture_scaled".into(), FnSig { name: "game_draw_texture_scaled".into(), params: vec![("window".into(), Type::I64), ("texture".into(), Type::I64), ("x".into(), Type::F64), ("y".into(), Type::F64), ("width".into(), Type::F64), ("height".into(), Type::F64)], return_type: Type::Void });
        tc.functions.insert("game_draw_texture_region".into(), FnSig { name: "game_draw_texture_region".into(), params: vec![("window".into(), Type::I64), ("texture".into(), Type::I64), ("source_x".into(), Type::I32), ("source_y".into(), Type::I32), ("source_width".into(), Type::I32), ("source_height".into(), Type::I32), ("x".into(), Type::F64), ("y".into(), Type::F64), ("width".into(), Type::F64), ("height".into(), Type::F64)], return_type: Type::Void });
        tc.functions.insert("game_clear".into(), FnSig { name: "game_clear".into(), params: vec![("window".into(), Type::I64), ("color".into(), Type::I32)], return_type: Type::Void });
        tc.functions.insert("game_draw_rect".into(), FnSig { name: "game_draw_rect".into(), params: vec![("window".into(), Type::I64), ("x".into(), Type::F64), ("y".into(), Type::F64), ("width".into(), Type::F64), ("height".into(), Type::F64), ("color".into(), Type::I32)], return_type: Type::Void });
        tc.functions.insert("game_draw_line".into(), FnSig { name: "game_draw_line".into(), params: vec![("window".into(), Type::I64), ("x1".into(), Type::F64), ("y1".into(), Type::F64), ("x2".into(), Type::F64), ("y2".into(), Type::F64), ("color".into(), Type::I32)], return_type: Type::Void });
        tc.functions.insert("game_draw_circle".into(), FnSig { name: "game_draw_circle".into(), params: vec![("window".into(), Type::I64), ("x".into(), Type::F64), ("y".into(), Type::F64), ("radius".into(), Type::F64), ("color".into(), Type::I32)], return_type: Type::Void });
        tc.functions.insert("game_present".into(), FnSig { name: "game_present".into(), params: vec![("window".into(), Type::I64)], return_type: Type::F64 });
        tc.functions.insert("game_is_open".into(), FnSig { name: "game_is_open".into(), params: vec![("window".into(), Type::I64)], return_type: Type::Bool });
        tc.functions.insert("game_key_down".into(), FnSig { name: "game_key_down".into(), params: vec![("window".into(), Type::I64), ("key".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("game_key_pressed".into(), FnSig { name: "game_key_pressed".into(), params: vec![("window".into(), Type::I64), ("key".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("game_mouse_x".into(), FnSig { name: "game_mouse_x".into(), params: vec![("window".into(), Type::I64)], return_type: Type::F64 });
        tc.functions.insert("game_mouse_y".into(), FnSig { name: "game_mouse_y".into(), params: vec![("window".into(), Type::I64)], return_type: Type::F64 });
        tc.functions.insert("game_mouse_down".into(), FnSig { name: "game_mouse_down".into(), params: vec![("window".into(), Type::I64), ("button".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("game_mouse_pressed".into(), FnSig { name: "game_mouse_pressed".into(), params: vec![("window".into(), Type::I64), ("button".into(), Type::Str)], return_type: Type::Bool });
        tc.functions.insert("game_fps".into(), FnSig { name: "game_fps".into(), params: vec![("window".into(), Type::I64)], return_type: Type::I32 });
        tc.functions.insert("game_close".into(), FnSig { name: "game_close".into(), params: vec![("window".into(), Type::I64)], return_type: Type::Bool });
        tc.functions.insert("vec2".into(), FnSig { name: "vec2".into(), params: vec![("x".into(), Type::Any), ("y".into(), Type::Any)], return_type: Type::Array(Box::new(Type::F64)) });
        tc.functions.insert("vec3".into(), FnSig { name: "vec3".into(), params: vec![("x".into(), Type::Any), ("y".into(), Type::Any), ("z".into(), Type::Any)], return_type: Type::Array(Box::new(Type::F64)) });
        tc.functions.insert("vec4".into(), FnSig { name: "vec4".into(), params: vec![("x".into(), Type::Any), ("y".into(), Type::Any), ("z".into(), Type::Any), ("w".into(), Type::Any)], return_type: Type::Array(Box::new(Type::F64)) });
        tc.functions.insert("vec_add".into(), FnSig { name: "vec_add".into(), params: vec![("a".into(), Type::Any), ("b".into(), Type::Any)], return_type: Type::Array(Box::new(Type::F64)) });
        tc.functions.insert("vec_sub".into(), FnSig { name: "vec_sub".into(), params: vec![("a".into(), Type::Any), ("b".into(), Type::Any)], return_type: Type::Array(Box::new(Type::F64)) });
        tc.functions.insert("vec_mul".into(), FnSig { name: "vec_mul".into(), params: vec![("a".into(), Type::Any), ("scalar".into(), Type::Any)], return_type: Type::Array(Box::new(Type::F64)) });
        tc.functions.insert("vec_dot".into(), FnSig { name: "vec_dot".into(), params: vec![("a".into(), Type::Any), ("b".into(), Type::Any)], return_type: Type::F64 });
        tc.functions.insert("vec_cross".into(), FnSig { name: "vec_cross".into(), params: vec![("a".into(), Type::Any), ("b".into(), Type::Any)], return_type: Type::Array(Box::new(Type::F64)) });
        tc.functions.insert("vec_len".into(), FnSig { name: "vec_len".into(), params: vec![("v".into(), Type::Any)], return_type: Type::F64 });
        tc.functions.insert("vec_dist".into(), FnSig { name: "vec_dist".into(), params: vec![("a".into(), Type::Any), ("b".into(), Type::Any)], return_type: Type::F64 });
        tc.functions.insert("vec_normalize".into(), FnSig { name: "vec_normalize".into(), params: vec![("v".into(), Type::Any)], return_type: Type::Array(Box::new(Type::F64)) });
        tc.functions.insert("vec_lerp".into(), FnSig { name: "vec_lerp".into(), params: vec![("a".into(), Type::Any), ("b".into(), Type::Any), ("t".into(), Type::Any)], return_type: Type::Array(Box::new(Type::F64)) });
        tc.functions.insert("aabb_intersect".into(), FnSig { name: "aabb_intersect".into(), params: vec![("min_a".into(), Type::Any), ("max_a".into(), Type::Any), ("min_b".into(), Type::Any), ("max_b".into(), Type::Any)], return_type: Type::Bool });
        tc.functions.insert("sphere_intersect".into(), FnSig { name: "sphere_intersect".into(), params: vec![("pos_a".into(), Type::Any), ("rad_a".into(), Type::Any), ("pos_b".into(), Type::Any), ("rad_b".into(), Type::Any)], return_type: Type::Bool });
        tc.functions.insert("circle_intersect".into(), FnSig { name: "circle_intersect".into(), params: vec![("x1".into(), Type::F64), ("y1".into(), Type::F64), ("radius1".into(), Type::F64), ("x2".into(), Type::F64), ("y2".into(), Type::F64), ("radius2".into(), Type::F64)], return_type: Type::Bool });
        tc.functions.insert("rect_intersect".into(), FnSig { name: "rect_intersect".into(), params: vec![("x1".into(), Type::F64), ("y1".into(), Type::F64), ("width1".into(), Type::F64), ("height1".into(), Type::F64), ("x2".into(), Type::F64), ("y2".into(), Type::F64), ("width2".into(), Type::F64), ("height2".into(), Type::F64)], return_type: Type::Bool });
        tc.functions.insert("point_in_rect".into(), FnSig { name: "point_in_rect".into(), params: vec![("point_x".into(), Type::F64), ("point_y".into(), Type::F64), ("x".into(), Type::F64), ("y".into(), Type::F64), ("width".into(), Type::F64), ("height".into(), Type::F64)], return_type: Type::Bool });
        tc.functions.insert("ray_plane_intersect".into(), FnSig { name: "ray_plane_intersect".into(), params: vec![("ray_origin".into(), Type::Any), ("ray_dir".into(), Type::Any), ("plane_normal".into(), Type::Any), ("plane_d".into(), Type::Any)], return_type: Type::F64 });

        let builtin_function_names: std::collections::HashSet<String> = tc.functions.keys().cloned().collect();
        tc.builtin_function_names = builtin_function_names;

        tc
    }

    fn enter_scope(&mut self) {
        self.scopes.push(Scope {
            variables: HashMap::new(),
        });
    }

    fn leave_scope(&mut self) {
        self.scopes.pop();
    }

    fn declare_var(&mut self, name: String, ty: Type, is_mutable: bool, span: Span) {
        if let Some(scope) = self.scopes.last_mut() {
            if scope.variables.contains_key(&name) {
                self.errors.push(SemaError {
                    message: format!("Variable '{}' is already declared in this scope", name),
                    span,
                });
            } else {
                scope.variables.insert(
                    name.clone(),
                    VarSymbol {
                        name,
                        ty,
                        is_mutable,
                    },
                );
            }
        }
    }

    fn lookup_var(&self, name: &str) -> Option<VarSymbol> {
        for scope in self.scopes.iter().rev() {
            if let Some(sym) = scope.variables.get(name) {
                return Some(sym.clone());
            }
        }
        None
    }

    pub fn resolve_type(&self, type_expr: &TypeExpr) -> Type {
        match type_expr {
            TypeExpr::Named(name, _) => match name.as_str() {
                "i32" => Type::I32,
                "i64" => Type::I64,
                "u8" => Type::U8,
                "u64" => Type::U64,
                "f64" => Type::F64,
                "bool" => Type::Bool,
                "str" => Type::Str,
                "bytes" => Type::Bytes,
                "void" => Type::Void,
                "any" => Type::Any,
                custom => {
                    if self.enums.contains_key(custom) {
                        Type::Enum(custom.into())
                    } else if self.structs.contains_key(custom) || custom == "Error" {
                        Type::Struct(custom.into())
                    } else {
                        Type::Unknown
                    }
                }
            },
            TypeExpr::Array(inner, _) => Type::Array(Box::new(self.resolve_type(inner))),
            TypeExpr::Map { key, val, .. } => Type::Map(
                Box::new(self.resolve_type(key)),
                Box::new(self.resolve_type(val)),
            ),
            TypeExpr::Result { ok, err, .. } => Type::Result {
                ok: Box::new(self.resolve_type(ok)),
                err: Box::new(self.resolve_type(err)),
            },
        }
    }

    fn validate_type_expr(&mut self, type_expr: &TypeExpr) {
        match type_expr {
            TypeExpr::Named(name, span) => {
                let primitive = matches!(
                    name.as_str(),
                    "i32" | "i64" | "u8" | "u64" | "f64" | "bool" | "str" | "bytes" | "void" | "any"
                );
                if !primitive
                    && name != "Error"
                    && !self.structs.contains_key(name)
                    && !self.enums.contains_key(name)
                {
                    self.errors.push(SemaError {
                        message: format!("Unknown type '{}'", name),
                        span: *span,
                    });
                }
            }
            TypeExpr::Array(inner, _) => self.validate_type_expr(inner),
            TypeExpr::Map { key, val, .. } => {
                self.validate_type_expr(key);
                self.validate_type_expr(val);
            }
            TypeExpr::Result { ok, err, .. } => {
                self.validate_type_expr(ok);
                self.validate_type_expr(err);
            }
        }
    }

    pub fn check_program(&mut self, program: &Program) -> Result<(), Vec<SemaError>> {
        // Register all type names before resolving fields so forward references work.
        let mut declared_type_names = std::collections::HashSet::new();
        for decl in &program.declarations {
            match decl {
                TopLevelDecl::Struct(s) => {
                    if !declared_type_names.insert(s.name.as_str()) {
                        self.errors.push(SemaError {
                            message: format!("Type '{}' is declared more than once", s.name),
                            span: s.span,
                        });
                    }
                    self.structs.insert(
                        s.name.clone(),
                        StructInfo {
                            name: s.name.clone(),
                            fields: HashMap::new(),
                            field_order: Vec::new(),
                        },
                    );
                }
                TopLevelDecl::Enum(e) => {
                    if !declared_type_names.insert(e.name.as_str()) {
                        self.errors.push(SemaError {
                            message: format!("Type '{}' is declared more than once", e.name),
                            span: e.span,
                        });
                    }
                    self.enums.insert(
                        e.name.clone(),
                        EnumInfo {
                            name: e.name.clone(),
                            variants: HashMap::new(),
                        },
                    );
                }
                TopLevelDecl::Trait(trait_decl) => {
                    self.errors.push(SemaError {
                        message: format!(
                            "Trait '{}' is not implemented yet; use functions and structs for now",
                            trait_decl.name
                        ),
                        span: trait_decl.span,
                    });
                }
                _ => {}
            }
        }

        // Resolve type definitions after all struct and enum names are known.
        for decl in &program.declarations {
            if let TopLevelDecl::Struct(s) = decl {
                let mut fields: HashMap<String, Type> = HashMap::new();
                let mut field_order = Vec::new();
                for f in &s.fields {
                    self.validate_type_expr(&f.type_expr);
                    if fields.contains_key(&f.name) {
                        self.errors.push(SemaError {
                            message: format!("Field '{}.{}' is declared more than once", s.name, f.name),
                            span: f.span,
                        });
                    }
                    let fty = self.resolve_type(&f.type_expr);
                    fields.insert(f.name.clone(), fty);
                    field_order.push(f.name.clone());
                }
                if let Some(info) = self.structs.get_mut(&s.name) {
                    info.fields = fields;
                    info.field_order = field_order;
                }
            } else if let TopLevelDecl::Enum(e) = decl {
                let mut variants: HashMap<String, Option<Vec<Type>>> = HashMap::new();
                for v in &e.variants {
                    if variants.contains_key(&v.name) {
                        self.errors.push(SemaError {
                            message: format!("Variant '{}::{}' is declared more than once", e.name, v.name),
                            span: v.span,
                        });
                    }
                    let opt_types = v.data.as_ref().map(|types| {
                        types
                            .iter()
                            .map(|t| {
                                self.validate_type_expr(t);
                                self.resolve_type(t)
                            })
                            .collect()
                    });
                    variants.insert(v.name.clone(), opt_types);
                }
                if let Some(info) = self.enums.get_mut(&e.name) {
                    info.variants = variants;
                }
            }
        }

        // Second pass: collect function and extern function signatures
        let mut declared_function_names = std::collections::HashSet::new();
        for decl in &program.declarations {
            if let TopLevelDecl::Fn(f) = decl {
                if self.builtin_function_names.contains(&f.name) {
                    self.errors.push(SemaError {
                        message: format!("Function name '{}' is reserved by a built-in", f.name),
                        span: f.span,
                    });
                }
                if !declared_function_names.insert(f.name.as_str()) {
                    self.errors.push(SemaError {
                        message: format!("Function '{}' is declared more than once", f.name),
                        span: f.span,
                    });
                }
                for param in &f.params {
                    self.validate_type_expr(&param.type_expr);
                }
                if let Some(return_type) = &f.return_type {
                    self.validate_type_expr(return_type);
                }
                let ret_ty = f
                    .return_type
                    .as_ref()
                    .map(|te| self.resolve_type(te))
                    .unwrap_or_else(|| match &f.body {
                        FnBody::Expr(_) => Type::Unknown,
                        FnBody::Block(_) => Type::Void,
                    });
                let params = f
                    .params
                    .iter()
                    .map(|p| (p.name.clone(), self.resolve_type(&p.type_expr)))
                    .collect();
                self.functions.insert(
                    f.name.clone(),
                    FnSig {
                        name: f.name.clone(),
                        params,
                        return_type: ret_ty,
                    },
                );
            } else if let TopLevelDecl::ExternFn(ef) = decl {
                self.errors.push(SemaError {
                    message: format!(
                        "Extern function '{}' cannot be called by the interpreter yet; use ffi_load() and ffi_call()",
                        ef.name
                    ),
                    span: ef.span,
                });
                if self.builtin_function_names.contains(&ef.name) {
                    self.errors.push(SemaError {
                        message: format!("Function name '{}' is reserved by a built-in", ef.name),
                        span: ef.span,
                    });
                }
                if !declared_function_names.insert(ef.name.as_str()) {
                    self.errors.push(SemaError {
                        message: format!("Function '{}' is declared more than once", ef.name),
                        span: ef.span,
                    });
                }
                for param in &ef.params {
                    self.validate_type_expr(&param.type_expr);
                }
                if let Some(return_type) = &ef.return_type {
                    self.validate_type_expr(return_type);
                }
                let ret_ty = ef
                    .return_type
                    .as_ref()
                    .map(|te| self.resolve_type(te))
                    .unwrap_or(Type::Void);
                let params = ef
                    .params
                    .iter()
                    .map(|p| (p.name.clone(), self.resolve_type(&p.type_expr)))
                    .collect();
                self.functions.insert(
                    ef.name.clone(),
                    FnSig {
                        name: ef.name.clone(),
                        params,
                        return_type: ret_ty,
                    },
                );
            }
        }

        self.infer_expression_function_returns(program);

        // Check top-level initialization first so function bodies can refer to
        // globals declared anywhere before main is called.
        for decl in &program.declarations {
            match decl {
                TopLevelDecl::Stmt(s) => self.check_statement(s),
                TopLevelDecl::Const(c) => {
                    let init_ty = self.check_expr(&c.init);
                    let final_ty = if let Some(te) = &c.type_expr {
                        self.validate_type_expr(te);
                        let expected = self.resolve_type(te);
                        if !expression_assignable_to(&c.init, &init_ty, &expected) {
                            self.errors.push(SemaError {
                                message: format!(
                                    "Type mismatch for const '{}': expected {}, found {}",
                                    c.name, expected, init_ty
                                ),
                                span: c.span,
                            });
                        }
                        expected
                    } else {
                        init_ty
                    };
                    self.declare_var(c.name.clone(), final_ty, false, c.span);
                }
                _ => {}
            }
        }

        // Function signatures are available from the earlier pass, so bodies
        // can be checked after all top-level values have been declared.
        for decl in &program.declarations {
            if let TopLevelDecl::Fn(f) = decl {
                self.check_fn_decl(f);
            }
        }

        if self.errors.is_empty() {
            Ok(())
        } else {
            Err(self.errors.clone())
        }
    }

    fn infer_expression_function_returns(&mut self, program: &Program) {
        let error_count = self.errors.len();
        self.enter_scope();
        let constants: Vec<&ConstDecl> = program
            .declarations
            .iter()
            .filter_map(|decl| match decl {
                TopLevelDecl::Const(constant) => Some(constant),
                _ => None,
            })
            .collect();

        for constant in &constants {
            let ty = constant
                .type_expr
                .as_ref()
                .map(|type_expr| self.resolve_type(type_expr))
                .unwrap_or(Type::Unknown);
            self.declare_var(constant.name.clone(), ty, false, constant.span);
        }
        for constant in &constants {
            let init_ty = self.check_expr(&constant.init);
            let ty = constant
                .type_expr
                .as_ref()
                .map(|type_expr| self.resolve_type(type_expr))
                .unwrap_or(init_ty);
            if let Some(scope) = self.scopes.last_mut() {
                if let Some(symbol) = scope.variables.get_mut(&constant.name) {
                    symbol.ty = ty;
                }
            }
        }
        self.errors.truncate(error_count);

        let inferable_count = program
            .declarations
            .iter()
            .filter(|decl| matches!(decl, TopLevelDecl::Fn(f) if f.return_type.is_none() && matches!(&f.body, FnBody::Expr(_))))
            .count();

        // A short fixed-point pass allows inferred functions to call one another,
        // including forward declarations, without reporting temporary unknowns.
        for _ in 0..=inferable_count {
            let mut inferred = Vec::new();

            for decl in &program.declarations {
                let TopLevelDecl::Fn(f) = decl else { continue };
                if f.return_type.is_some() {
                    continue;
                }
                let FnBody::Expr(expr) = &f.body else { continue };
                if self.functions.get(&f.name).map(|sig| &sig.return_type) != Some(&Type::Unknown) {
                    continue;
                }

                self.enter_scope();
                let function_error_count = self.errors.len();
                for param in &f.params {
                    let param_type = self.resolve_type(&param.type_expr);
                    self.declare_var(
                        param.name.clone(),
                        param_type,
                        false,
                        param.span,
                    );
                }
                let return_type = self.check_expr(expr);
                self.errors.truncate(function_error_count);
                self.leave_scope();

                if return_type != Type::Unknown {
                    inferred.push((f.name.clone(), return_type));
                }
            }

            if inferred.is_empty() {
                break;
            }

            for (name, return_type) in inferred {
                if let Some(sig) = self.functions.get_mut(&name) {
                    sig.return_type = return_type;
                }
            }
        }
        self.leave_scope();
    }

    fn check_fn_decl(&mut self, f: &FnDecl) {
        let Some(sig) = self.functions.get(&f.name).cloned() else {
            self.errors.push(SemaError {
                message: format!("Missing signature for function '{}'", f.name),
                span: f.span,
            });
            return;
        };
        self.enter_scope();
        self.current_return_type = Some(sig.return_type.clone());

        for (name, ty) in sig.params {
            self.declare_var(name, ty, false, f.span);
        }

        match &f.body {
            FnBody::Block(stmts) => {
                for s in stmts {
                    self.check_statement(s);
                }
            }
            FnBody::Expr(expr) => {
                let expr_ty = self.check_expr(expr);
                if sig.return_type == Type::Unknown {
                    if f.return_type.is_none() {
                        self.errors.push(SemaError {
                            message: format!(
                                "Could not infer the return type of function '{}'; add an explicit '-> Type' annotation",
                                f.name
                            ),
                            span: expr.span(),
                        });
                    }
                } else if !expression_assignable_to(expr, &expr_ty, &sig.return_type) {
                    self.errors.push(SemaError {
                        message: format!(
                            "Invalid return type for function '{}': expected {}, found {}",
                            f.name, sig.return_type, expr_ty
                        ),
                        span: expr.span(),
                    });
                }
            }
        }

        self.current_return_type = None;
        self.leave_scope();
    }

    fn check_lvalue_type(&mut self, target: &LValue, span: Span) -> Type {
        match target {
            LValue::Ident(name) => self.lookup_var(name).map(|var| var.ty).unwrap_or_else(|| {
                self.errors.push(SemaError {
                    message: format!("Undeclared variable '{}'", name),
                    span,
                });
                Type::Unknown
            }),
            LValue::MemberAccess { object, member } => {
                let object_ty = self.check_lvalue_type(object, span);
                match object_ty {
                    Type::Struct(name) => {
                        if let Some(struct_info) = self.structs.get(&name) {
                            if let Some(field_ty) = struct_info.fields.get(member) {
                                field_ty.clone()
                            } else {
                                self.errors.push(SemaError {
                                    message: format!("Field '{}' does not exist on struct '{}'", member, name),
                                    span,
                                });
                                Type::Unknown
                            }
                        } else {
                            Type::Any
                        }
                    }
                    Type::Any => Type::Any,
                    Type::Unknown => Type::Unknown,
                    other => {
                        self.errors.push(SemaError {
                            message: format!("Cannot assign a field on a value of type {}", other),
                            span,
                        });
                        Type::Unknown
                    }
                }
            }
            LValue::Index { object, index } => {
                let object_ty = self.check_lvalue_type(object, span);
                let index_ty = self.check_expr(index);
                match object_ty {
                    Type::Array(inner) => {
                        if !index_ty.is_integer() && !matches!(&index_ty, Type::Any | Type::Unknown) {
                            self.errors.push(SemaError {
                                message: format!("Array index must be an integer, found {}", index_ty),
                                span: index.span(),
                            });
                        }
                        *inner
                    }
                    Type::Map(key, value) => {
                        if !expression_assignable_to(index, &index_ty, &key) {
                            self.errors.push(SemaError {
                                message: format!("Map key has type {}, expected {}", index_ty, key),
                                span: index.span(),
                            });
                        }
                        *value
                    }
                    any @ (Type::Any | Type::Unknown) => any,
                    Type::Str => {
                        self.errors.push(SemaError {
                            message: "Strings do not support indexed assignment".into(),
                            span,
                        });
                        Type::Unknown
                    }
                    other => {
                        self.errors.push(SemaError {
                            message: format!("Cannot assign through an index on type {}", other),
                            span,
                        });
                        Type::Unknown
                    }
                }
            }
        }
    }

    fn check_statement(&mut self, stmt: &Stmt) {
        match stmt {
            Stmt::VarDecl {
                name,
                is_mutable,
                type_annotation,
                init,
                span,
            } => {
                let init_ty = self.check_expr(init);
                let final_ty = if let Some(te) = type_annotation {
                    self.validate_type_expr(te);
                    let expected = self.resolve_type(te);
                    if !expression_assignable_to(init, &init_ty, &expected) {
                        self.errors.push(SemaError {
                            message: format!(
                                "Type mismatch for '{}': expected {}, found {}",
                                name, expected, init_ty
                            ),
                            span: *span,
                        });
                    }
                    expected
                } else {
                    init_ty
                };
                self.declare_var(name.clone(), final_ty, *is_mutable, *span);
            }
            Stmt::Assign {
                target,
                op,
                value,
                span,
            } => {
                let val_ty = self.check_expr(value);
                if let LValue::Ident(id) = target {
                    if let Some(var) = self.lookup_var(id) {
                        if !var.is_mutable {
                            self.errors.push(SemaError {
                                message: format!("Cannot reassign immutable variable '{}'", id),
                                span: *span,
                            });
                        }
                    }
                }

                let target_ty = self.check_lvalue_type(target, *span);
                let result_ty = match op {
                    AssignOp::Assign => Some(val_ty.clone()),
                    AssignOp::PlusAssign if target_ty == Type::Str && val_ty == Type::Str => Some(Type::Str),
                    AssignOp::PlusAssign | AssignOp::MinusAssign | AssignOp::StarAssign
                    | AssignOp::SlashAssign | AssignOp::PercentAssign => {
                        numeric_common_type(&target_ty, &val_ty)
                    }
                    AssignOp::BitAndAssign | AssignOp::BitOrAssign | AssignOp::BitXorAssign
                        if target_ty.is_integer() && val_ty.is_integer() =>
                    {
                        numeric_common_type(&target_ty, &val_ty)
                    }
                    AssignOp::ShlAssign | AssignOp::ShrAssign
                        if target_ty.is_integer() && val_ty.is_integer() =>
                    {
                        Some(target_ty.clone())
                    }
                    _ if target_ty == Type::Any || val_ty == Type::Any => Some(Type::Any),
                    _ if target_ty == Type::Unknown || val_ty == Type::Unknown => Some(Type::Unknown),
                    _ => None,
                };

                if let Some(result_ty) = result_ty {
                    let compatible = if *op == AssignOp::Assign {
                        expression_assignable_to(value, &val_ty, &target_ty)
                    } else {
                        result_ty == Type::Unknown || result_ty.is_assignable_to(&target_ty)
                    };
                    if !compatible {
                        self.errors.push(SemaError {
                            message: format!(
                                "Assignment produces {}, but the target has type {}",
                                result_ty, target_ty
                            ),
                            span: *span,
                        });
                    }
                } else {
                    self.errors.push(SemaError {
                        message: format!(
                            "Operator '{:?}' cannot be applied to {} and {}",
                            op, target_ty, val_ty
                        ),
                        span: *span,
                    });
                }
            }
            Stmt::If {
                condition,
                then_branch,
                else_branch,
                span: _,
            } => {
                let cond_ty = self.check_expr(condition);
                if cond_ty != Type::Bool && cond_ty != Type::Any && cond_ty != Type::Unknown {
                    self.errors.push(SemaError {
                        message: format!("'if' condition must be of type bool, found {}", cond_ty),
                        span: condition.span(),
                    });
                }
                self.enter_scope();
                for s in then_branch {
                    self.check_statement(s);
                }
                self.leave_scope();

                if let Some(eb) = else_branch {
                    self.enter_scope();
                    for s in eb {
                        self.check_statement(s);
                    }
                    self.leave_scope();
                }
            }
            Stmt::While {
                condition,
                body,
                span: _,
            } => {
                let cond_ty = self.check_expr(condition);
                if cond_ty != Type::Bool && cond_ty != Type::Any && cond_ty != Type::Unknown {
                    self.errors.push(SemaError {
                        message: format!("'while' condition must be of type bool, found {}", cond_ty),
                        span: condition.span(),
                    });
                }
                self.enter_scope();
                for s in body {
                    self.check_statement(s);
                }
                self.leave_scope();
            }
            Stmt::For {
                var,
                iter,
                body,
                span,
            } => {
                let iter_ty = self.check_expr(iter);
                self.enter_scope();
                let item_ty = match iter_ty {
                    Type::Array(inner) => *inner,
                    Type::Any => Type::Any,
                    Type::Unknown => Type::Unknown,
                    other => {
                        self.errors.push(SemaError {
                            message: format!("For loop requires an array or range, found {}", other),
                            span: iter.span(),
                        });
                        Type::Unknown
                    }
                };
                self.declare_var(var.clone(), item_ty, false, *span);
                for s in body {
                    self.check_statement(s);
                }
                self.leave_scope();
            }
            Stmt::Repeat {
                count,
                body,
                span: _,
            } => {
                let c_ty = self.check_expr(count);
                if c_ty != Type::I32 && c_ty != Type::I64 && c_ty != Type::Any && c_ty != Type::Unknown {
                    self.errors.push(SemaError {
                        message: format!("Repeat count must be an integer, found {}", c_ty),
                        span: count.span(),
                    });
                }
                self.enter_scope();
                for s in body {
                    self.check_statement(s);
                }
                self.leave_scope();
            }
            Stmt::Defer { stmt, span } => {
                if self.current_return_type.is_none() {
                    self.errors.push(SemaError {
                        message: "'defer' is only valid inside a function".into(),
                        span: *span,
                    });
                }
                if self.defer_depth > 0 {
                    self.errors.push(SemaError {
                        message: "Nested 'defer' statements are not supported".into(),
                        span: *span,
                    });
                }
                self.defer_depth += 1;
                self.check_statement(stmt);
                self.defer_depth -= 1;
            }
            Stmt::Return { value, span } => {
                if self.defer_depth > 0 {
                    self.errors.push(SemaError {
                        message: "'return' is not allowed inside a deferred statement".into(),
                        span: *span,
                    });
                }
                let ret_ty = value
                    .as_ref()
                    .map(|v| self.check_expr(v))
                    .unwrap_or(Type::Void);
                if let Some(expected) = &self.current_return_type {
                    let compatible = value
                        .as_ref()
                        .map(|expr| expression_assignable_to(expr, &ret_ty, expected))
                        .unwrap_or_else(|| ret_ty.is_assignable_to(expected));
                    if !compatible {
                        self.errors.push(SemaError {
                            message: format!(
                                "Incompatible return value: expected {}, found {}",
                                expected, ret_ty
                            ),
                            span: *span,
                        });
                    }
                }
            }
            Stmt::Match { expr, arms, span: _ } => {
                let target_ty = self.check_expr(expr);
                for arm in arms {
                    self.enter_scope();
                    self.bind_pattern(&arm.pattern, &target_ty);
                    if let Some(guard) = &arm.guard {
                        let gty = self.check_expr(guard);
                        if gty != Type::Bool && gty != Type::Any && gty != Type::Unknown {
                            self.errors.push(SemaError {
                                message: format!("Match guard must be a boolean, found {}", gty),
                                span: guard.span(),
                            });
                        }
                    }
                    match &arm.body {
                        MatchArmBody::Block(stmts) => {
                            for s in stmts {
                                self.check_statement(s);
                            }
                        }
                        MatchArmBody::Expr(e) => {
                            self.check_expr(e);
                        }
                    }
                    self.leave_scope();
                }
            }
            Stmt::Expr { expr, span: _ } => {
                self.check_expr(expr);
            }
        }
    }

    fn bind_pattern(&mut self, pattern: &Pattern, expected_ty: &Type) {
        match pattern {
            Pattern::Wildcard(_) => {}
            Pattern::Literal(literal, span) => {
                let literal_ty = match literal {
                    Literal::Int(value) if i32::try_from(*value).is_ok() => Type::I32,
                    Literal::Int(_) => Type::I64,
                    Literal::Float(_) => Type::F64,
                    Literal::Bool(_) => Type::Bool,
                    Literal::Str(_) => Type::Str,
                    Literal::Null => Type::Any,
                };
                let compatible = if let Literal::Int(value) = literal {
                    literal_ty.is_assignable_to(expected_ty)
                        || integer_constant_assignable_to(*value, expected_ty)
                } else {
                    literal_ty.is_assignable_to(expected_ty)
                };
                if !compatible {
                    self.errors.push(SemaError {
                        message: format!(
                            "Pattern value has type {}, but the matched value has type {}",
                            literal_ty, expected_ty
                        ),
                        span: *span,
                    });
                }
            }
            Pattern::Ident(name, span) => {
                self.declare_var(name.clone(), expected_ty.clone(), false, *span);
            }
            Pattern::EnumVariant { enum_name, variant, sub_patterns, span } => {
                let e_name = enum_name.clone().or_else(|| match expected_ty {
                    Type::Enum(name) => Some(name.clone()),
                    _ => None,
                });
                let Some(en) = e_name else {
                    self.errors.push(SemaError {
                        message: format!("Enum variant pattern '{}' requires an enum value", variant),
                        span: *span,
                    });
                    for sub_pat in sub_patterns {
                        self.bind_pattern(sub_pat, &Type::Any);
                    }
                    return;
                };

                match expected_ty {
                    Type::Enum(expected_enum) if expected_enum != &en => {
                        self.errors.push(SemaError {
                            message: format!(
                                "Pattern belongs to enum '{}', but the matched value has type enum {}",
                                en, expected_enum
                            ),
                            span: *span,
                        });
                    }
                    Type::Enum(_) | Type::Any | Type::Unknown => {}
                    other => {
                        self.errors.push(SemaError {
                            message: format!("Enum pattern cannot match a value of type {}", other),
                            span: *span,
                        });
                    }
                }

                let Some(enum_info) = self.enums.get(&en).cloned() else {
                    self.errors.push(SemaError {
                        message: format!("Unknown enum '{}' in pattern", en),
                        span: *span,
                    });
                    for sub_pat in sub_patterns {
                        self.bind_pattern(sub_pat, &Type::Any);
                    }
                    return;
                };

                let Some(payload) = enum_info.variants.get(variant).cloned() else {
                    self.errors.push(SemaError {
                        message: format!("Enum '{}' has no variant '{}'", en, variant),
                        span: *span,
                    });
                    for sub_pat in sub_patterns {
                        self.bind_pattern(sub_pat, &Type::Any);
                    }
                    return;
                };
                let payload_types = payload.unwrap_or_default();
                if payload_types.len() != sub_patterns.len() {
                    self.errors.push(SemaError {
                        message: format!(
                            "Pattern '{}::{}' expects {} bindings, received {}",
                            en,
                            variant,
                            payload_types.len(),
                            sub_patterns.len()
                        ),
                        span: *span,
                    });
                }
                for (sub_pat, sub_ty) in sub_patterns.iter().zip(payload_types.iter()) {
                    self.bind_pattern(sub_pat, sub_ty);
                }
            }
        }
    }

    fn check_enum_variant_call(
        &mut self,
        enum_name: &str,
        variant_name: &str,
        args: &[Expr],
        arg_types: &[Type],
        span: Span,
    ) -> Type {
        let Some(enum_info) = self.enums.get(enum_name) else {
            return Type::Unknown;
        };
        let Some(payload) = enum_info.variants.get(variant_name).cloned() else {
            self.errors.push(SemaError {
                message: format!("Enum '{}' has no variant '{}'", enum_name, variant_name),
                span,
            });
            return Type::Enum(enum_name.to_string());
        };
        let expected = payload.unwrap_or_default();

        if expected.len() != arg_types.len() {
            self.errors.push(SemaError {
                message: format!(
                    "Enum variant '{}::{}' expects {} values, received {}",
                    enum_name,
                    variant_name,
                    expected.len(),
                    arg_types.len()
                ),
                span,
            });
        }

        for (index, ((found, expected), arg)) in arg_types
            .iter()
            .zip(expected.iter())
            .zip(args.iter())
            .enumerate()
        {
            if !expression_assignable_to(arg, found, expected) {
                self.errors.push(SemaError {
                    message: format!(
                        "Value {} for '{}::{}' has type {}, expected {}",
                        index + 1,
                        enum_name,
                        variant_name,
                        found,
                        expected
                    ),
                    span,
                });
            }
        }

        Type::Enum(enum_name.to_string())
    }

    pub fn check_expr(&mut self, expr: &Expr) -> Type {
        match expr {
            Expr::Literal(lit, _) => match lit {
                Literal::Int(value) if i32::try_from(*value).is_ok() => Type::I32,
                Literal::Int(_) => Type::I64,
                Literal::Float(_) => Type::F64,
                Literal::Bool(_) => Type::Bool,
                Literal::Str(_) => Type::Str,
                Literal::Null => Type::Any,
            },
            Expr::Ident(name, span) => {
                if let Some(var) = self.lookup_var(name) {
                    var.ty
                } else if self.functions.contains_key(name) {
                    Type::Any
                } else {
                    self.errors.push(SemaError {
                        message: format!("Undefined identifier '{}'", name),
                        span: *span,
                    });
                    Type::Unknown
                }
            }
            Expr::Binary {
                left,
                op,
                right,
                span,
            } => {
                let l_ty = self.check_expr(left);
                let r_ty = self.check_expr(right);
                match op {
                    BinaryOp::Add | BinaryOp::Sub | BinaryOp::Mul | BinaryOp::Div | BinaryOp::Mod => {
                        if *op == BinaryOp::Add && l_ty == Type::Str && r_ty == Type::Str {
                            Type::Str
                        } else if l_ty == Type::Any || r_ty == Type::Any {
                            Type::Any
                        } else if l_ty == Type::Unknown || r_ty == Type::Unknown {
                            Type::Unknown
                        } else if let Some(result_ty) = numeric_common_type(&l_ty, &r_ty) {
                            result_ty
                        } else {
                            self.errors.push(SemaError {
                                message: format!(
                                    "Operator '{}' cannot be applied to {} and {}",
                                    match op {
                                        BinaryOp::Add => "+",
                                        BinaryOp::Sub => "-",
                                        BinaryOp::Mul => "*",
                                        BinaryOp::Div => "/",
                                        BinaryOp::Mod => "%",
                                        _ => unreachable!(),
                                    },
                                    l_ty,
                                    r_ty
                                ),
                                span: *span,
                            });
                            Type::Unknown
                        }
                    }
                    BinaryOp::Eq | BinaryOp::NotEq | BinaryOp::Less | BinaryOp::LessEq | BinaryOp::Greater | BinaryOp::GreaterEq => {
                        let equality = matches!(op, BinaryOp::Eq | BinaryOp::NotEq);
                        let compatible = l_ty == Type::Any
                            || r_ty == Type::Any
                            || l_ty == Type::Unknown
                            || r_ty == Type::Unknown
                            || numeric_common_type(&l_ty, &r_ty).is_some()
                            || (equality && l_ty == r_ty);
                        if !compatible {
                            self.errors.push(SemaError {
                                message: format!(
                                    "Cannot compare values of type {} and {}",
                                    l_ty, r_ty
                                ),
                                span: *span,
                            });
                        }
                        Type::Bool
                    }
                    BinaryOp::And | BinaryOp::Or => {
                        for operand_ty in [&l_ty, &r_ty] {
                            if !matches!(operand_ty, Type::Bool | Type::Any | Type::Unknown) {
                                self.errors.push(SemaError {
                                    message: format!(
                                        "Logical operator requires bool operands, found {}",
                                        operand_ty
                                    ),
                                    span: *span,
                                });
                            }
                        }
                        Type::Bool
                    }
                    BinaryOp::BitAnd | BinaryOp::BitOr | BinaryOp::BitXor => {
                        if l_ty == Type::Unknown || r_ty == Type::Unknown {
                            Type::Unknown
                        } else if l_ty == Type::Any || r_ty == Type::Any {
                            Type::Any
                        } else if l_ty.is_integer() && r_ty.is_integer() {
                            if let Some(result_ty) = numeric_common_type(&l_ty, &r_ty) {
                                result_ty
                            } else {
                                self.errors.push(SemaError {
                                    message: format!(
                                        "Bitwise operands have incompatible integer types {} and {}",
                                        l_ty, r_ty
                                    ),
                                    span: *span,
                                });
                                Type::Unknown
                            }
                        } else {
                            self.errors.push(SemaError {
                                message: format!(
                                    "Bitwise operator requires integer operands, found {} and {}",
                                    l_ty, r_ty
                                ),
                                span: *span,
                            });
                            Type::Unknown
                        }
                    }
                    BinaryOp::Shl | BinaryOp::Shr => {
                        if l_ty == Type::Unknown || r_ty == Type::Unknown {
                            Type::Unknown
                        } else if l_ty == Type::Any || r_ty == Type::Any {
                            Type::Any
                        } else if l_ty.is_integer() && r_ty.is_integer() {
                            l_ty
                        } else {
                            self.errors.push(SemaError {
                                message: format!(
                                    "Shift operator requires integer operands, found {} and {}",
                                    l_ty, r_ty
                                ),
                                span: *span,
                            });
                            Type::Unknown
                        }
                    }
                }
            }
            Expr::Unary { op, expr, span } => {
                let inner = self.check_expr(expr);
                match op {
                    UnaryOp::Pos if inner.is_numeric() || matches!(&inner, Type::Any | Type::Unknown) => inner,
                    UnaryOp::Pos => {
                        self.errors.push(SemaError {
                            message: format!("Unary '+' requires a numeric value, found {}", inner),
                            span: *span,
                        });
                        Type::Unknown
                    }
                    UnaryOp::Neg if matches!(&inner, Type::I32 | Type::I64 | Type::F64) => inner,
                    UnaryOp::Neg if inner == Type::U8 => Type::I32,
                    UnaryOp::Neg if matches!(&inner, Type::Any | Type::Unknown) => inner,
                    UnaryOp::Neg => {
                        self.errors.push(SemaError {
                            message: format!("Unary '-' requires a numeric value, found {}", inner),
                            span: *span,
                        });
                        Type::Unknown
                    }
                    UnaryOp::Not if matches!(&inner, Type::Bool | Type::Any | Type::Unknown) => Type::Bool,
                    UnaryOp::Not => {
                        self.errors.push(SemaError {
                            message: format!("Unary '!' requires a bool value, found {}", inner),
                            span: *span,
                        });
                        Type::Unknown
                    }
                    UnaryOp::BitNot if inner.is_integer() || matches!(&inner, Type::Any | Type::Unknown) => inner,
                    UnaryOp::BitNot => {
                        self.errors.push(SemaError {
                            message: format!("Unary '~' requires an integer value, found {}", inner),
                            span: *span,
                        });
                        Type::Unknown
                    }
                }
            }
            Expr::Call { callee, args, span } => {
                let arg_types: Vec<Type> = args.iter().map(|arg| self.check_expr(arg)).collect();

                if let Expr::Ident(fname, _) = &**callee {
                    if let Some(sig) = self.functions.get(fname).cloned() {
                        if fname == "print" || fname == "println" {
                            return Type::Void;
                        }
                        if fname == "Ok" && args.len() == 1 {
                            return Type::Result {
                                ok: Box::new(arg_types[0].clone()),
                                err: Box::new(Type::Any),
                            };
                        }
                        if (fname == "Err" || fname == "Error") && args.len() == 1 {
                            return Type::Result {
                                ok: Box::new(Type::Any),
                                err: Box::new(arg_types[0].clone()),
                            };
                        }
                        if sig.params.len() != args.len() {
                            self.errors.push(SemaError {
                                message: format!(
                                    "Function '{}' expects {} arguments, received {}",
                                    fname,
                                    sig.params.len(),
                                    args.len()
                                ),
                                span: *span,
                            });
                        }
                        for (index, (((param_name, expected), found), arg)) in sig
                            .params
                            .iter()
                            .zip(arg_types.iter())
                            .zip(args.iter())
                            .enumerate()
                        {
                            if !expression_assignable_to(arg, found, expected) {
                                self.errors.push(SemaError {
                                    message: format!(
                                        "Argument {} ('{}') to '{}' has type {}, expected {}",
                                        index + 1,
                                        param_name,
                                        fname,
                                        found,
                                        expected
                                    ),
                                    span: arg.span(),
                                });
                            }
                        }
                        return sig.return_type;
                    }
                } else if let Expr::Path { segments, .. } = &**callee {
                    if segments.len() == 2 {
                        let enum_name = &segments[0];
                        if self.enums.contains_key(enum_name) {
                            return self.check_enum_variant_call(
                                enum_name,
                                &segments[1],
                                args,
                                &arg_types,
                                *span,
                            );
                        }
                    }
                }
                let callee_ty = self.check_expr(callee);
                match callee_ty {
                    Type::Any => Type::Any,
                    Type::Unknown => Type::Unknown,
                    other => {
                        self.errors.push(SemaError {
                            message: format!("Value of type {} is not callable", other),
                            span: *span,
                        });
                        Type::Unknown
                    }
                }
            }
            Expr::MemberAccess {
                object,
                member,
                optional,
                span,
            } => {
                let obj_ty = self.check_expr(object);
                match obj_ty {
                    Type::Struct(sname) => {
                        if let Some(sinfo) = self.structs.get(&sname) {
                            if let Some(fty) = sinfo.fields.get(member) {
                                if *optional { Type::Any } else { fty.clone() }
                            } else {
                                self.errors.push(SemaError {
                                    message: format!("Field '{}' does not exist on struct '{}'", member, sname),
                                    span: *span,
                                });
                                Type::Unknown
                            }
                        } else {
                            Type::Any
                        }
                    }
                    Type::Any => Type::Any,
                    Type::Unknown => Type::Unknown,
                    _ => {
                        self.errors.push(SemaError {
                            message: format!("Property access '{}' on non-struct type {}", member, obj_ty),
                            span: *span,
                        });
                        Type::Unknown
                    }
                }
            }
            Expr::Index { object, index, span } => {
                let obj_ty = self.check_expr(object);
                let index_ty = self.check_expr(index);
                match obj_ty {
                    Type::Array(inner) => {
                        if !index_ty.is_integer() && index_ty != Type::Any && index_ty != Type::Unknown {
                            self.errors.push(SemaError {
                                message: format!("Array index must be an integer, found {}", index_ty),
                                span: *span,
                            });
                        }
                        *inner
                    }
                    Type::Map(key, val) => {
                        if !expression_assignable_to(index, &index_ty, &key) {
                            self.errors.push(SemaError {
                                message: format!("Map key has type {}, expected {}", index_ty, key),
                                span: *span,
                            });
                        }
                        *val
                    }
                    Type::Str => {
                        if !index_ty.is_integer() && index_ty != Type::Any && index_ty != Type::Unknown {
                            self.errors.push(SemaError {
                                message: format!("String index must be an integer, found {}", index_ty),
                                span: *span,
                            });
                        }
                        Type::Str
                    }
                    Type::Any => Type::Any,
                    Type::Unknown => Type::Unknown,
                    other => {
                        self.errors.push(SemaError {
                            message: format!("Cannot index a value of type {}", other),
                            span: *span,
                        });
                        Type::Unknown
                    }
                }
            }
            Expr::StructInit { name, fields, span } => {
                if let Some(sinfo) = self.structs.get(name).cloned() {
                    let mut initialized = std::collections::HashSet::new();
                    for (fname, fexpr) in fields {
                        if !initialized.insert(fname.as_str()) {
                            self.errors.push(SemaError {
                                message: format!("Field '{}.{}' is initialized more than once", name, fname),
                                span: fexpr.span(),
                            });
                        }
                        let fval_ty = self.check_expr(fexpr);
                        if let Some(expected_ty) = sinfo.fields.get(fname) {
                            if !expression_assignable_to(fexpr, &fval_ty, expected_ty) {
                                self.errors.push(SemaError {
                                    message: format!(
                                        "Invalid type for field '{}.{}': expected {}, found {}",
                                        name, fname, expected_ty, fval_ty
                                    ),
                                    span: fexpr.span(),
                                });
                            }
                        } else {
                            self.errors.push(SemaError {
                                message: format!("Unknown field '{}' for struct '{}'", fname, name),
                                span: *span,
                            });
                        }
                    }
                    for field_name in sinfo.fields.keys() {
                        if !initialized.contains(field_name.as_str()) {
                            self.errors.push(SemaError {
                                message: format!("Missing field '{}.{}' in struct initializer", name, field_name),
                                span: *span,
                            });
                        }
                    }
                    Type::Struct(name.clone())
                } else {
                    self.errors.push(SemaError {
                        message: format!("Unknown struct '{}'", name),
                        span: *span,
                    });
                    Type::Unknown
                }
            }
            Expr::Range { start, end, inclusive: _, span } => {
                let start_ty = self.check_expr(start);
                let end_ty = self.check_expr(end);
                if let Some(range_ty) = numeric_common_type(&start_ty, &end_ty) {
                    if range_ty.is_integer() {
                        Type::Array(Box::new(range_ty))
                    } else {
                        self.errors.push(SemaError {
                            message: "Range bounds must be integers".into(),
                            span: *span,
                        });
                        Type::Unknown
                    }
                } else if start_ty == Type::Unknown || end_ty == Type::Unknown {
                    Type::Unknown
                } else {
                    self.errors.push(SemaError {
                        message: format!("Range bounds must have compatible integer types, found {} and {}", start_ty, end_ty),
                        span: *span,
                    });
                    Type::Unknown
                }
            }
            Expr::Pipeline { left, call, span } => {
                match &**call {
                    Expr::Call { callee, args, span: c_span } => {
                        let mut new_args = vec![*left.clone()];
                        new_args.extend(args.clone());
                        let synthetic_call = Expr::Call {
                            callee: callee.clone(),
                            args: new_args,
                            span: *c_span,
                        };
                        self.check_expr(&synthetic_call)
                    }
                    _ => {
                        self.check_expr(left);
                        self.errors.push(SemaError {
                            message: "Right hand side of '|>' must be a function call".into(),
                            span: *span,
                        });
                        Type::Unknown
                    }
                }
            }
            Expr::ErrorPropagate { expr, span } => {
                let inner = self.check_expr(expr);
                match inner {
                    Type::Result { ok, err } => {
                        let error_type_is_compatible = match self.current_return_type.as_ref() {
                            Some(Type::Result { err: expected_err, .. }) => err.is_assignable_to(expected_err),
                            Some(Type::Any | Type::Unknown) => true,
                            Some(expected) => {
                                self.errors.push(SemaError {
                                    message: format!(
                                        "Error propagation requires the enclosing function to return Result<_, {}>, found {}",
                                        err, expected
                                    ),
                                    span: *span,
                                });
                                false
                            }
                            None => {
                                self.errors.push(SemaError {
                                    message: "Error propagation '?' can only be used inside a function returning Result".into(),
                                    span: *span,
                                });
                                false
                            }
                        };
                        if error_type_is_compatible { *ok } else { Type::Unknown }
                    }
                    Type::Any => match self.current_return_type.as_ref() {
                        Some(Type::Result { .. } | Type::Any | Type::Unknown) => Type::Any,
                        Some(expected) => {
                            self.errors.push(SemaError {
                                message: format!(
                                    "Error propagation requires the enclosing function to return Result, found {}",
                                    expected
                                ),
                                span: *span,
                            });
                            Type::Unknown
                        }
                        None => {
                            self.errors.push(SemaError {
                                message: "Error propagation '?' can only be used inside a function returning Result".into(),
                                span: *span,
                            });
                            Type::Unknown
                        }
                    },
                    Type::Unknown => Type::Unknown,
                    other => {
                        self.errors.push(SemaError {
                            message: format!("Error propagation '?' requires a Result value, found {}", other),
                            span: *span,
                        });
                        Type::Unknown
                    }
                }
            }
            Expr::NullCoalesce { left, right, span } => {
                let l = self.check_expr(left);
                let r = self.check_expr(right);
                if matches!(left.as_ref(), Expr::Literal(Literal::Null, _)) {
                    r
                } else if l == Type::Any || r == Type::Any {
                    Type::Any
                } else if l == Type::Unknown || r == Type::Unknown {
                    Type::Unknown
                } else if let Some(merged) = common_type(&l, &r) {
                    merged
                } else {
                    self.errors.push(SemaError {
                        message: format!("Null-coalescing operands have incompatible types {} and {}", l, r),
                        span: *span,
                    });
                    Type::Unknown
                }
            }
            Expr::InterpolatedStr { segments, span: _ } => {
                for seg in segments {
                    if let InterpolatedSegment::Expr(e) = seg {
                        self.check_expr(e);
                    }
                }
                Type::Str
            }
            Expr::ArrayLiteral { elements, span: _ } => {
                if let Some(first) = elements.first() {
                    let mut element_ty = self.check_expr(first);
                    for element in elements.iter().skip(1) {
                        let found = self.check_expr(element);
                        if let Some(merged) = common_type(&element_ty, &found) {
                            element_ty = merged;
                        } else {
                            // Mixed-value arrays are useful for dynamic payloads (for example,
                            // FFI argument lists); their element type becomes explicit `any`.
                            element_ty = Type::Any;
                        }
                    }
                    Type::Array(Box::new(element_ty))
                } else {
                    Type::Array(Box::new(Type::Any))
                }
            }
            Expr::MapLiteral { entries, span: _ } => {
                if let Some((first_k, first_v)) = entries.first() {
                    let mut key_ty = self.check_expr(first_k);
                    let mut value_ty = self.check_expr(first_v);
                    for (key, value) in entries.iter().skip(1) {
                        let found_key = self.check_expr(key);
                        let found_value = self.check_expr(value);
                        if let Some(merged) = common_type(&key_ty, &found_key) {
                            key_ty = merged;
                        } else {
                            key_ty = Type::Any;
                        }
                        if let Some(merged) = common_type(&value_ty, &found_value) {
                            value_ty = merged;
                        } else {
                            value_ty = Type::Any;
                        }
                    }
                    Type::Map(Box::new(key_ty), Box::new(value_ty))
                } else {
                    Type::Map(Box::new(Type::Any), Box::new(Type::Any))
                }
            }
            Expr::Match { expr, arms, span: _ } => {
                let target_ty = self.check_expr(expr);
                let mut result_ty = Type::Unknown;
                for arm in arms {
                    self.enter_scope();
                    self.bind_pattern(&arm.pattern, &target_ty);
                    if let Some(guard) = &arm.guard {
                        let gty = self.check_expr(guard);
                        if gty != Type::Bool && gty != Type::Any && gty != Type::Unknown {
                            self.errors.push(SemaError {
                                message: format!("Match guard must be a boolean, found {}", gty),
                                span: guard.span(),
                            });
                        }
                    }
                    let arm_ty = match &arm.body {
                        MatchArmBody::Block(stmts) => {
                            for s in stmts {
                                self.check_statement(s);
                            }
                            Type::Void
                        }
                        MatchArmBody::Expr(e) => self.check_expr(e),
                    };
                    if result_ty == Type::Unknown {
                        result_ty = arm_ty;
                    } else if let Some(merged) = common_type(&result_ty, &arm_ty) {
                        result_ty = merged;
                    } else {
                        self.errors.push(SemaError {
                            message: format!(
                                "Match arms return incompatible types {} and {}",
                                result_ty, arm_ty
                            ),
                            span: arm.span,
                        });
                    }
                    self.leave_scope();
                }
                if result_ty == Type::Unknown {
                    Type::Void
                } else {
                    result_ty
                }
            }
            Expr::Path { segments, span } => {
                if segments.len() == 2 {
                    let enum_name = &segments[0];
                    if self.enums.contains_key(enum_name) {
                        return self.check_enum_variant_call(
                            enum_name,
                            &segments[1],
                            &[],
                            &[],
                            *span,
                        );
                    }
                }
                self.errors.push(SemaError {
                    message: format!("Unresolved path '{}'", segments.join("::")),
                    span: *span,
                });
                Type::Unknown
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use kiwi_parser::Parser;

    #[test]
    fn test_sema_prototype() {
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
        let mut tc = TypeChecker::new();
        let res = tc.check_program(&program);
        assert!(res.is_ok(), "Semantic check failed: {:?}", res.err());
    }

    #[test]
    fn test_sema_enum_and_match() {
        let src = r#"
        extern "C" "kernel32.dll" fn Beep(freq: i32, dur: i32) -> i32;

        enum IrOp {
            LoadConst(str, i32),
            Halt,
        }

        fn run_op(op: IrOp) {
            match op {
                IrOp::LoadConst(r, v) => {
                    print("Val: {v}")
                }
                IrOp::Halt => {
                    print("Done")
                }
                _ => {}
            }
        }

        fn main() {
            op := IrOp::LoadConst("r0", 42)
            run_op(op)
            buf := bytes_new()
            bytes_write_u8(buf, 255)
            set := set_new()
            set_add(set, "hello")
            bs := bitset_new(64)
            bitset_set(bs, 10, true)
            arena := arena_new()
            id := arena_alloc(arena, 123)
        }
        "#;

        let program = Parser::from_source(src).expect("Parser failed");
        let mut tc = TypeChecker::new();
        let res = tc.check_program(&program);
        assert!(res.is_ok(), "Semantic check failed on enum/match: {:?}", res.err());
    }
}
