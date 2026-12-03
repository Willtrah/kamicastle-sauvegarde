use std::collections::{HashMap, HashSet};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Preset {
    Fast,
    Balanced,
    Advanced,
    Custom,
}

#[derive(Debug, Clone)]
pub struct ObfuscationConfig {
    pub preset: Preset,
    pub rename_locals: bool,
    pub encode_strings: bool,
    pub minify: bool,
    pub preserve_public_api: bool,
    pub seed: u64,
}

impl Default for ObfuscationConfig {
    fn default() -> Self {
        Self {
            preset: Preset::Balanced,
            rename_locals: true,
            encode_strings: true,
            minify: true,
            preserve_public_api: true,
            seed: 12345,
        }
    }
}

#[derive(Debug, Clone)]
pub struct ObfuscationResult {
    pub code: String,
    pub original_size: usize,
    pub obfuscated_size: usize,
    pub renamed_count: usize,
    pub encoded_strings_count: usize,
}

pub struct Engine {
    target: String,
}

impl Engine {
    pub fn new(target: &str) -> Self {
        Self {
            target: target.to_lowercase(),
        }
    }

    pub fn obfuscate(&self, source: &str, config: ObfuscationConfig) -> Result<ObfuscationResult, String> {
        let original_size = source.len();
        let mut code = source.to_string();
        let mut renamed_count = 0;
        let mut encoded_strings_count = 0;

        // 1. String encoding
        if config.encode_strings {
            let (new_code, count) = self.encode_strings(&code, config.seed);
            code = new_code;
            encoded_strings_count = count;
        }

        // 2. Renaming local variables
        if config.rename_locals {
            let (new_code, count) = self.rename_locals(&code, config.seed);
            code = new_code;
            renamed_count = count;
        }

        // 3. Minification
        if config.minify {
            code = self.minify(&code);
        }

        let header = format!(
            "-- [KIWI OBFUSCATOR v0.1 | Target: {} | Preset: {:?} | Seed: {}]\n",
            self.target,
            config.preset,
            config.seed
        );
        let final_code = format!("{}{}", header, code);
        let obfuscated_size = final_code.len();

        Ok(ObfuscationResult {
            code: final_code,
            original_size,
            obfuscated_size,
            renamed_count,
            encoded_strings_count,
        })
    }

    fn encode_strings(&self, source: &str, seed: u64) -> (String, usize) {
        let tokens = scan_lua(source);
        if self.target == "luau" && contains_luau_string_type_syntax(source, &tokens) {
            // String literal types are part of Luau's type grammar, where an
            // expression-based string decoder would produce invalid code.
            return (source.to_string(), 0);
        }
        let mut output = String::with_capacity(source.len());
        let mut cursor = 0;
        let mut count = 0;
        let key = (((seed ^ 0xA5) % 255) + 1) as u8;

        for token in tokens {
            let (content_start, content_end) = match token.kind {
                TokenKind::ShortString { content_start, content_end }
                | TokenKind::LongString { content_start, content_end } => (content_start, content_end),
                _ => continue,
            };
            output.push_str(&source[cursor..token.start]);
            if let Some(decoded) = decode_string(source, &token.kind, content_start, content_end) {
                if decoded.len() > 1 {
                    let encoded_bytes = decoded
                        .iter()
                        .map(|byte| ((u16::from(*byte) + u16::from(key)) % 256).to_string())
                        .collect::<Vec<_>>()
                        .join(",");
                    output.push_str(&format!(
                        "(function(t,k)local s={{}} for i=1,#t do s[i]=string.char((t[i]-k)%256) end return table.concat(s) end)({{{encoded_bytes}}},{key})"
                    ));
                    count += 1;
                } else {
                    output.push_str(&source[token.start..token.end]);
                }
            } else {
                // Preserve unfamiliar escape forms exactly instead of changing their meaning.
                output.push_str(&source[token.start..token.end]);
            }
            cursor = token.end;
        }
        output.push_str(&source[cursor..]);
        (output, count)
    }

    fn rename_locals(&self, source: &str, seed: u64) -> (String, usize) {
        let tokens = scan_lua(source);
        if self.target == "luau" && contains_luau_string_type_syntax(source, &tokens) {
            return (source.to_string(), 0);
        }
        // Luau interpolation embeds identifiers inside backtick strings. Keep
        // names intact for the whole file until interpolation expressions are parsed.
        if tokens.iter().any(|token| matches!(token.kind, TokenKind::TemplateString)) {
            return (source.to_string(), 0);
        }
        let mut reserved: HashSet<&str> = [
            "and", "break", "do", "else", "elseif", "end", "false", "for", "function",
            "if", "in", "local", "nil", "not", "or", "repeat", "return", "then",
            "true", "until", "while", "continue", "export", "type", "typeof", "self",
        ].iter().copied().collect();
        reserved.insert("goto");

        let mut mapping: HashMap<String, (String, usize)> = HashMap::new();
        let mut used_names: HashSet<String> = tokens
            .iter()
            .filter(|token| matches!(token.kind, TokenKind::Identifier))
            .map(|token| source[token.start..token.end].to_string())
            .collect();
        let mut depth = 0usize;
        let mut variable_index = 0usize;

        for index in 0..tokens.len() {
            let token = &tokens[index];
            if is_identifier(source, token, "local") && depth == 0 {
                let mut name_index = index + 1;
                if tokens.get(name_index).is_some_and(|next| is_identifier(source, next, "function")) {
                    name_index += 1;
                    if let Some(name) = tokens.get(name_index).filter(|next| matches!(next.kind, TokenKind::Identifier)) {
                        add_local_name(source, name, &mut mapping, &mut used_names, &reserved, seed, &mut variable_index);
                    }
                } else {
                    loop {
                        let Some(name) = tokens.get(name_index).filter(|next| matches!(next.kind, TokenKind::Identifier)) else {
                            break;
                        };
                        add_local_name(source, name, &mut mapping, &mut used_names, &reserved, seed, &mut variable_index);
                        name_index += 1;
                        if tokens.get(name_index).is_some_and(|next| token_text(source, next) == ",") {
                            name_index += 1;
                        } else {
                            break;
                        }
                    }
                }
            }

            if matches!(token.kind, TokenKind::Identifier) {
                match token_text(source, token) {
                    "function" | "if" | "do" | "repeat" => depth = depth.saturating_add(1),
                    "end" | "until" => depth = depth.saturating_sub(1),
                    _ => {}
                }
            }
        }

        if mapping.is_empty() {
            return (source.to_string(), 0);
        }

        let mut table_depth_before = Vec::with_capacity(tokens.len());
        let mut delimiter_stack = Vec::new();
        for token in &tokens {
            table_depth_before.push(delimiter_stack.last().copied());
            match token_text(source, token) {
                "(" => delimiter_stack.push('('),
                "[" => delimiter_stack.push('['),
                "{" => delimiter_stack.push('{'),
                ")" => pop_delimiter(&mut delimiter_stack, '('),
                "]" => pop_delimiter(&mut delimiter_stack, '['),
                "}" => pop_delimiter(&mut delimiter_stack, '{'),
                _ => {}
            }
        }

        let mut output = String::with_capacity(source.len());
        let mut cursor = 0;
        for (index, token) in tokens.iter().enumerate() {
            let replacement = if matches!(token.kind, TokenKind::Identifier) {
                let name = token_text(source, token);
                let previous = index.checked_sub(1).and_then(|previous| tokens.get(previous));
                let next = tokens.get(index + 1);
                let is_member_name = previous.is_some_and(|previous| matches!(token_text(source, previous), "." | ":"));
                let is_table_key = table_depth_before.get(index).copied().flatten() == Some('{')
                    && next.is_some_and(|next| matches!(token_text(source, next), "=" | ":"));
                match mapping.get(name) {
                    Some((replacement, declaration_start))
                        if token.start >= *declaration_start && !is_member_name && !is_table_key =>
                    {
                        Some(replacement.as_str())
                    }
                    _ => None,
                }
            } else {
                None
            };

            if let Some(replacement) = replacement {
                output.push_str(&source[cursor..token.start]);
                output.push_str(replacement);
                cursor = token.end;
            }
        }
        output.push_str(&source[cursor..]);
        (output, mapping.len())
    }

    fn minify(&self, source: &str) -> String {
        let tokens = scan_lua(source);
        let mut output = String::with_capacity(source.len());
        let mut cursor = 0;
        for token in tokens {
            append_minified_whitespace(&source[cursor..token.start], &mut output);
            output.push_str(&source[token.start..token.end]);
            cursor = token.end;
        }
        // Leading and trailing whitespace is deliberately discarded.
        output
    }
}

#[derive(Clone, Copy)]
enum TokenKind {
    Identifier,
    ShortString { content_start: usize, content_end: usize },
    LongString { content_start: usize, content_end: usize },
    TemplateString,
    Comment,
    Punctuation,
}

#[derive(Clone, Copy)]
struct Token {
    start: usize,
    end: usize,
    kind: TokenKind,
}

fn scan_lua(source: &str) -> Vec<Token> {
    let bytes = source.as_bytes();
    let mut tokens = Vec::new();
    let mut index = 0;

    while index < bytes.len() {
        let character = source[index..].chars().next().expect("index is a UTF-8 boundary");
        if character.is_whitespace() {
            index += character.len_utf8();
            continue;
        }

        let start = index;
        if bytes[index] == b'`' {
            index += 1;
            let mut closed = false;
            while index < bytes.len() {
                if bytes[index] == b'\\' {
                    index += 1;
                    if index < bytes.len() {
                        let escaped = source[index..].chars().next().expect("index is a UTF-8 boundary");
                        index += escaped.len_utf8();
                    }
                } else if bytes[index] == b'`' {
                    index += 1;
                    closed = true;
                    break;
                } else {
                    let character = source[index..].chars().next().expect("index is a UTF-8 boundary");
                    index += character.len_utf8();
                }
            }
            tokens.push(Token {
                start,
                end: index,
                kind: if closed { TokenKind::TemplateString } else { TokenKind::Punctuation },
            });
            continue;
        }

        if bytes[index] == b'-' && bytes.get(index + 1) == Some(&b'-') {
            let comment_content = index + 2;
            let end = if let Some((equals, content_start)) = long_bracket_open(bytes, comment_content) {
                find_long_bracket_end(bytes, content_start, equals)
                    .map(|(_, end)| end)
                    .unwrap_or(bytes.len())
            } else {
                bytes[comment_content..]
                    .iter()
                    .position(|byte| matches!(*byte, b'\n' | b'\r'))
                    .map(|offset| comment_content + offset)
                    .unwrap_or(bytes.len())
            };
            tokens.push(Token { start, end, kind: TokenKind::Comment });
            index = end;
            continue;
        }

        if bytes[index] == b'[' {
            if let Some((equals, content_start)) = long_bracket_open(bytes, index) {
                if let Some((content_end, end)) = find_long_bracket_end(bytes, content_start, equals) {
                    tokens.push(Token {
                        start,
                        end,
                        kind: TokenKind::LongString { content_start, content_end },
                    });
                    index = end;
                } else {
                    tokens.push(Token { start, end: bytes.len(), kind: TokenKind::Punctuation });
                    index = bytes.len();
                }
                continue;
            }
        }

        if bytes[index] == b'\'' || bytes[index] == b'"' {
            let quote = bytes[index];
            index += 1;
            let content_start = index;
            let mut closed = false;
            while index < bytes.len() {
                if bytes[index] == b'\\' {
                    index += 1;
                    if index < bytes.len() {
                        let escaped = source[index..].chars().next().expect("index is a UTF-8 boundary");
                        index += escaped.len_utf8();
                    }
                } else if bytes[index] == quote {
                    let content_end = index;
                    index += 1;
                    tokens.push(Token {
                        start,
                        end: index,
                        kind: TokenKind::ShortString { content_start, content_end },
                    });
                    closed = true;
                    break;
                } else {
                    let character = source[index..].chars().next().expect("index is a UTF-8 boundary");
                    index += character.len_utf8();
                }
            }
            if !closed {
                tokens.push(Token { start, end: bytes.len(), kind: TokenKind::Punctuation });
                index = bytes.len();
            }
            continue;
        }

        if bytes[index].is_ascii_alphabetic() || bytes[index] == b'_' {
            index += 1;
            while index < bytes.len() && (bytes[index].is_ascii_alphanumeric() || bytes[index] == b'_') {
                index += 1;
            }
            tokens.push(Token { start, end: index, kind: TokenKind::Identifier });
            continue;
        }

        index += character.len_utf8();
        tokens.push(Token { start, end: index, kind: TokenKind::Punctuation });
    }

    tokens
}

fn long_bracket_open(bytes: &[u8], start: usize) -> Option<(usize, usize)> {
    if bytes.get(start) != Some(&b'[') {
        return None;
    }
    let mut index = start + 1;
    while bytes.get(index) == Some(&b'=') {
        index += 1;
    }
    if bytes.get(index) != Some(&b'[') {
        return None;
    }
    Some((index - start - 1, index + 1))
}

fn find_long_bracket_end(bytes: &[u8], content_start: usize, equals: usize) -> Option<(usize, usize)> {
    let mut index = content_start;
    while index < bytes.len() {
        if bytes[index] == b']' {
            let closing_end = index.checked_add(equals)?.checked_add(1)?;
            if bytes.get(closing_end) == Some(&b']') {
                return Some((index, closing_end + 1));
            }
        }
        index += 1;
    }
    None
}

fn decode_string(source: &str, kind: &TokenKind, content_start: usize, content_end: usize) -> Option<Vec<u8>> {
    let source_bytes = source.as_bytes();
    let mut start = content_start;
    match kind {
        TokenKind::LongString { .. } => {
            if source_bytes.get(start..start + 2) == Some(&b"\r\n"[..]) {
                start += 2;
            } else if source_bytes.get(start).is_some_and(|byte| matches!(*byte, b'\n' | b'\r')) {
                start += 1;
            }
            return Some(source_bytes[start..content_end].to_vec());
        }
        TokenKind::ShortString { .. } => {}
        _ => return None,
    }

    let literal = &source[start..content_end];
    let bytes = literal.as_bytes();
    let mut output = Vec::with_capacity(bytes.len());
    let mut index = 0;
    while index < bytes.len() {
        if bytes[index] != b'\\' {
            let character = literal[index..].chars().next()?;
            let end = index + character.len_utf8();
            output.extend_from_slice(&bytes[index..end]);
            index = end;
            continue;
        }

        index += 1;
        let escape = *bytes.get(index)?;
        index += 1;
        match escape {
            b'a' => output.push(0x07),
            b'b' => output.push(0x08),
            b'f' => output.push(0x0c),
            b'n' => output.push(b'\n'),
            b'r' => output.push(b'\r'),
            b't' => output.push(b'\t'),
            b'v' => output.push(0x0b),
            b'\\' => output.push(b'\\'),
            b'\'' => output.push(b'\''),
            b'"' => output.push(b'"'),
            b'\n' => output.push(b'\n'),
            b'\r' => {
                if bytes.get(index) == Some(&b'\n') {
                    index += 1;
                }
                output.push(b'\n');
            }
            b'z' => {
                while bytes.get(index).is_some_and(|byte| matches!(*byte, b' ' | b'\t' | b'\n' | b'\r' | 0x0b | 0x0c)) {
                    index += 1;
                }
            }
            b'x' => {
                let high = hex_digit(*bytes.get(index)?)?;
                let low = hex_digit(*bytes.get(index + 1)?)?;
                output.push(high * 16 + low);
                index += 2;
            }
            b'u' if bytes.get(index) == Some(&b'{') => {
                index += 1;
                let digits_start = index;
                let mut codepoint = 0u32;
                while let Some(byte) = bytes.get(index).copied() {
                    if byte == b'}' {
                        break;
                    }
                    codepoint = codepoint.checked_mul(16)?.checked_add(u32::from(hex_digit(byte)?))?;
                    index += 1;
                }
                if index == digits_start || bytes.get(index) != Some(&b'}') {
                    return None;
                }
                index += 1;
                let character = char::from_u32(codepoint)?;
                let mut encoded = [0; 4];
                output.extend_from_slice(character.encode_utf8(&mut encoded).as_bytes());
            }
            digit if digit.is_ascii_digit() => {
                let mut value = u16::from(digit - b'0');
                let mut count = 1;
                while count < 3 && bytes.get(index).is_some_and(|byte| byte.is_ascii_digit()) {
                    value = value * 10 + u16::from(bytes[index] - b'0');
                    index += 1;
                    count += 1;
                }
                if value > 255 {
                    return None;
                }
                output.push(value as u8);
            }
            _ => return None,
        }
    }
    Some(output)
}

fn hex_digit(byte: u8) -> Option<u8> {
    match byte {
        b'0'..=b'9' => Some(byte - b'0'),
        b'a'..=b'f' => Some(byte - b'a' + 10),
        b'A'..=b'F' => Some(byte - b'A' + 10),
        _ => None,
    }
}

fn add_local_name(
    source: &str,
    token: &Token,
    mapping: &mut HashMap<String, (String, usize)>,
    used_names: &mut HashSet<String>,
    reserved: &HashSet<&str>,
    seed: u64,
    variable_index: &mut usize,
) {
    let name = &source[token.start..token.end];
    if reserved.contains(name) || mapping.contains_key(name) {
        return;
    }
    loop {
        let value = seed.wrapping_add((*variable_index as u64 + 1).wrapping_mul(0x9E37_79B9));
        let candidate = format!("_0x{:X}_{}", value & 0xFFFF, *variable_index);
        *variable_index += 1;
        if used_names.insert(candidate.clone()) {
            mapping.insert(name.to_string(), (candidate, token.start));
            return;
        }
    }
}

fn is_identifier(source: &str, token: &Token, expected: &str) -> bool {
    matches!(token.kind, TokenKind::Identifier) && &source[token.start..token.end] == expected
}

fn contains_luau_string_type_syntax(source: &str, tokens: &[Token]) -> bool {
    tokens.iter().any(|token| is_identifier(source, token, "type"))
        || tokens.windows(2).any(|pair| {
            token_text(source, &pair[0]) == ":"
                && matches!(pair[1].kind, TokenKind::ShortString { .. } | TokenKind::LongString { .. })
        })
}

fn token_text<'a>(source: &'a str, token: &Token) -> &'a str {
    &source[token.start..token.end]
}

fn pop_delimiter(stack: &mut Vec<char>, expected: char) {
    if stack.last() == Some(&expected) {
        stack.pop();
    }
}

fn append_minified_whitespace(gap: &str, output: &mut String) {
    if output.is_empty() || gap.is_empty() {
        return;
    }
    if gap.contains('\n') || gap.contains('\r') {
        output.push('\n');
    } else {
        output.push(' ');
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_obfuscate_luau() {
        let src = r#"
        local secretMessage = "Hello Luau"
        local counter = 42
        print(secretMessage)
        "#;

        let engine = Engine::new("luau");
        let result = engine.obfuscate(src, ObfuscationConfig::default()).expect("Obfuscation failed");
        assert!(!result.code.contains("secretMessage"));
        assert!(result.renamed_count > 0);
        assert!(result.encoded_strings_count > 0);
    }
}
