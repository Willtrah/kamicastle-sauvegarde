use std::fmt;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct Span {
    pub start: usize,
    pub end: usize,
    pub line: usize,
    pub col: usize,
}

impl Span {
    pub fn new(start: usize, end: usize, line: usize, col: usize) -> Self {
        Self { start, end, line, col }
    }
}

#[derive(Debug, Clone, PartialEq)]
pub enum TokenKind {
    // Keywords
    Using,
    By,
    As,
    Fn,
    Struct,
    Enum,
    Trait,
    Let,
    Var,
    Const,
    If,
    Else,
    While,
    For,
    In,
    Repeat,
    Return,
    Match,
    Defer,
    Async,
    Await,
    Map,
    True,
    False,
    Null,
    Void,
    Extern,
    Export,

    // Identifiers & Literals
    Ident(String),
    Int(i64),
    Float(f64),
    Str(String),
    Annotation(String),

    // Symbols & Operators
    Walrus,          // :=
    FatArrow,        // =>
    Arrow,           // ->
    Pipe,            // |>
    DoubleQuestion,  // ??
    QuestionDot,     // ?.
    Question,        // ?
    DotDotEq,        // ..=
    DotDot,          // ..
    EqEq,            // ==
    NotEq,           // !=
    LessEq,          // <=
    GreaterEq,       // >=
    AndAnd,          // &&
    OrOr,            // ||
    PlusEq,          // +=
    MinusEq,         // -=
    StarEq,          // *=
    SlashEq,         // /=
    PercentEq,       // %=
    AmpersandEq,     // &=
    PipeEq,          // |=
    CaretEq,         // ^=
    ShlEq,           // <<=
    ShrEq,           // >>=

    Eq,              // =
    Plus,            // +
    Minus,           // -
    Star,            // *
    Slash,           // /
    Percent,         // %
    Bang,            // !
    Less,            // <
    Greater,         // >
    Ampersand,       // &
    PipeSingle,      // |
    Caret,           // ^
    Tilde,           // ~
    Shl,             // <<
    Shr,             // >>

    ColonColon,      // ::
    Colon,           // :
    Semicolon,       // ;
    Comma,           // ,
    Dot,             // .
    LParen,          // (
    RParen,          // )
    LBrace,          // {
    RBrace,          // }
    LBracket,        // [
    RBracket,        // ]

    // EOF and Error
    Eof,
    Error(String),
}

impl fmt::Display for TokenKind {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            TokenKind::Using => write!(f, "using"),
            TokenKind::By => write!(f, "by"),
            TokenKind::As => write!(f, "as"),
            TokenKind::Fn => write!(f, "fn"),
            TokenKind::Struct => write!(f, "struct"),
            TokenKind::Enum => write!(f, "enum"),
            TokenKind::Trait => write!(f, "trait"),
            TokenKind::Let => write!(f, "let"),
            TokenKind::Var => write!(f, "var"),
            TokenKind::Const => write!(f, "const"),
            TokenKind::If => write!(f, "if"),
            TokenKind::Else => write!(f, "else"),
            TokenKind::While => write!(f, "while"),
            TokenKind::For => write!(f, "for"),
            TokenKind::In => write!(f, "in"),
            TokenKind::Repeat => write!(f, "repeat"),
            TokenKind::Return => write!(f, "return"),
            TokenKind::Match => write!(f, "match"),
            TokenKind::Defer => write!(f, "defer"),
            TokenKind::Async => write!(f, "async"),
            TokenKind::Await => write!(f, "await"),
            TokenKind::Map => write!(f, "map"),
            TokenKind::True => write!(f, "true"),
            TokenKind::False => write!(f, "false"),
            TokenKind::Null => write!(f, "null"),
            TokenKind::Void => write!(f, "void"),
            TokenKind::Extern => write!(f, "extern"),
            TokenKind::Export => write!(f, "export"),
            TokenKind::Ident(s) => write!(f, "identifier '{}'", s),
            TokenKind::Int(i) => write!(f, "{}", i),
            TokenKind::Float(fl) => write!(f, "{}", fl),
            TokenKind::Str(s) => write!(f, "\"{}\"", s),
            TokenKind::Annotation(s) => write!(f, "@{}", s),
            TokenKind::Walrus => write!(f, ":="),
            TokenKind::FatArrow => write!(f, "=>"),
            TokenKind::Arrow => write!(f, "->"),
            TokenKind::Pipe => write!(f, "|>"),
            TokenKind::DoubleQuestion => write!(f, "??"),
            TokenKind::QuestionDot => write!(f, "?."),
            TokenKind::Question => write!(f, "?"),
            TokenKind::DotDotEq => write!(f, "..="),
            TokenKind::DotDot => write!(f, ".."),
            TokenKind::EqEq => write!(f, "=="),
            TokenKind::NotEq => write!(f, "!="),
            TokenKind::LessEq => write!(f, "<="),
            TokenKind::GreaterEq => write!(f, ">="),
            TokenKind::AndAnd => write!(f, "&&"),
            TokenKind::OrOr => write!(f, "||"),
            TokenKind::PlusEq => write!(f, "+="),
            TokenKind::MinusEq => write!(f, "-="),
            TokenKind::StarEq => write!(f, "*="),
            TokenKind::SlashEq => write!(f, "/="),
            TokenKind::PercentEq => write!(f, "%="),
            TokenKind::AmpersandEq => write!(f, "&="),
            TokenKind::PipeEq => write!(f, "|="),
            TokenKind::CaretEq => write!(f, "^="),
            TokenKind::ShlEq => write!(f, "<<="),
            TokenKind::ShrEq => write!(f, ">>="),
            TokenKind::Eq => write!(f, "="),
            TokenKind::Plus => write!(f, "+"),
            TokenKind::Minus => write!(f, "-"),
            TokenKind::Star => write!(f, "*"),
            TokenKind::Slash => write!(f, "/"),
            TokenKind::Percent => write!(f, "%"),
            TokenKind::Bang => write!(f, "!"),
            TokenKind::Less => write!(f, "<"),
            TokenKind::Greater => write!(f, ">"),
            TokenKind::Ampersand => write!(f, "&"),
            TokenKind::PipeSingle => write!(f, "|"),
            TokenKind::Caret => write!(f, "^"),
            TokenKind::Tilde => write!(f, "~"),
            TokenKind::Shl => write!(f, "<<"),
            TokenKind::Shr => write!(f, ">>"),
            TokenKind::ColonColon => write!(f, "::"),
            TokenKind::Colon => write!(f, ":"),
            TokenKind::Semicolon => write!(f, ";"),
            TokenKind::Comma => write!(f, ","),
            TokenKind::Dot => write!(f, "."),
            TokenKind::LParen => write!(f, "("),
            TokenKind::RParen => write!(f, ")"),
            TokenKind::LBrace => write!(f, "{{"),
            TokenKind::RBrace => write!(f, "}}"),
            TokenKind::LBracket => write!(f, "["),
            TokenKind::RBracket => write!(f, "]"),
            TokenKind::Eof => write!(f, "<EOF>"),
            TokenKind::Error(e) => write!(f, "error: {}", e),
        }
    }
}

#[derive(Debug, Clone, PartialEq)]
pub struct Token {
    pub kind: TokenKind,
    pub span: Span,
}

pub struct Lexer<'a> {
    source: &'a str,
    chars: Vec<(usize, char)>,
    cursor: usize,
    line: usize,
    col: usize,
}

impl<'a> Lexer<'a> {
    pub fn new(source: &'a str) -> Self {
        let chars = source.char_indices().collect();
        Self {
            source,
            chars,
            cursor: 0,
            line: 1,
            col: 1,
        }
    }

    fn peek_char(&self) -> Option<char> {
        self.chars.get(self.cursor).map(|&(_, c)| c)
    }

    fn peek_next_char(&self) -> Option<char> {
        self.chars.get(self.cursor + 1).map(|&(_, c)| c)
    }

    fn current_byte_pos(&self) -> usize {
        self.chars.get(self.cursor).map(|&(p, _)| p).unwrap_or(self.source.len())
    }

    fn advance(&mut self) -> Option<char> {
        if self.cursor >= self.chars.len() {
            return None;
        }
        let (_, c) = self.chars[self.cursor];
        self.cursor += 1;
        if c == '\n' {
            self.line += 1;
            self.col = 1;
        } else {
            self.col += 1;
        }
        Some(c)
    }

    fn skip_whitespace_and_comments(&mut self) -> Option<Token> {
        while let Some(c) = self.peek_char() {
            if c.is_whitespace() {
                self.advance();
            } else if c == '/' && self.peek_next_char() == Some('/') {
                // Line comment
                while let Some(nc) = self.peek_char() {
                    if nc == '\n' {
                        self.advance();
                        break;
                    }
                    self.advance();
                }
            } else if c == '/' && self.peek_next_char() == Some('*') {
                let start_pos = self.current_byte_pos();
                let start_line = self.line;
                let start_col = self.col;
                // Block comment
                self.advance(); // consume '/'
                self.advance(); // consume '*'
                let mut depth = 1;
                while depth > 0 && self.cursor < self.chars.len() {
                    if self.peek_char() == Some('/') && self.peek_next_char() == Some('*') {
                        self.advance();
                        self.advance();
                        depth += 1;
                    } else if self.peek_char() == Some('*') && self.peek_next_char() == Some('/') {
                        self.advance();
                        self.advance();
                        depth -= 1;
                    } else {
                        self.advance();
                    }
                }
                if depth > 0 {
                    return Some(Token {
                        kind: TokenKind::Error("Commentaire de bloc non refermé".into()),
                        span: Span::new(start_pos, self.current_byte_pos(), start_line, start_col),
                    });
                }
            } else {
                break;
            }
        }
        None
    }

    pub fn next_token(&mut self) -> Token {
        if let Some(error) = self.skip_whitespace_and_comments() {
            return error;
        }

        let start_pos = self.current_byte_pos();
        let start_line = self.line;
        let start_col = self.col;

        let Some(c) = self.advance() else {
            return Token {
                kind: TokenKind::Eof,
                span: Span::new(start_pos, start_pos, start_line, start_col),
            };
        };

        let kind = match c {
            ':' => {
                if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::Walrus
                } else if self.peek_char() == Some(':') {
                    self.advance();
                    TokenKind::ColonColon
                } else {
                    TokenKind::Colon
                }
            }
            '=' => {
                if self.peek_char() == Some('>') {
                    self.advance();
                    TokenKind::FatArrow
                } else if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::EqEq
                } else {
                    TokenKind::Eq
                }
            }
            '-' => {
                if self.peek_char() == Some('>') {
                    self.advance();
                    TokenKind::Arrow
                } else if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::MinusEq
                } else {
                    TokenKind::Minus
                }
            }
            '|' => {
                if self.peek_char() == Some('>') {
                    self.advance();
                    TokenKind::Pipe
                } else if self.peek_char() == Some('|') {
                    self.advance();
                    TokenKind::OrOr
                } else if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::PipeEq
                } else {
                    TokenKind::PipeSingle
                }
            }
            '?' => {
                if self.peek_char() == Some('?') {
                    self.advance();
                    TokenKind::DoubleQuestion
                } else if self.peek_char() == Some('.') {
                    self.advance();
                    TokenKind::QuestionDot
                } else {
                    TokenKind::Question
                }
            }
            '.' => {
                if self.peek_char() == Some('.') {
                    self.advance();
                    if self.peek_char() == Some('=') {
                        self.advance();
                        TokenKind::DotDotEq
                    } else {
                        TokenKind::DotDot
                    }
                } else {
                    TokenKind::Dot
                }
            }
            '+' => {
                if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::PlusEq
                } else {
                    TokenKind::Plus
                }
            }
            '*' => {
                if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::StarEq
                } else {
                    TokenKind::Star
                }
            }
            '/' => {
                if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::SlashEq
                } else {
                    TokenKind::Slash
                }
            }
            '%' => {
                if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::PercentEq
                } else {
                    TokenKind::Percent
                }
            }
            '!' => {
                if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::NotEq
                } else {
                    TokenKind::Bang
                }
            }
            '<' => {
                if self.peek_char() == Some('<') {
                    self.advance();
                    if self.peek_char() == Some('=') {
                        self.advance();
                        TokenKind::ShlEq
                    } else {
                        TokenKind::Shl
                    }
                } else if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::LessEq
                } else {
                    TokenKind::Less
                }
            }
            '>' => {
                if self.peek_char() == Some('>') {
                    self.advance();
                    if self.peek_char() == Some('=') {
                        self.advance();
                        TokenKind::ShrEq
                    } else {
                        TokenKind::Shr
                    }
                } else if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::GreaterEq
                } else {
                    TokenKind::Greater
                }
            }
            '&' => {
                if self.peek_char() == Some('&') {
                    self.advance();
                    TokenKind::AndAnd
                } else if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::AmpersandEq
                } else {
                    TokenKind::Ampersand
                }
            }
            '^' => {
                if self.peek_char() == Some('=') {
                    self.advance();
                    TokenKind::CaretEq
                } else {
                    TokenKind::Caret
                }
            }
            '~' => TokenKind::Tilde,
            '@' => {
                let mut name = String::new();
                while let Some(nc) = self.peek_char() {
                    if nc.is_alphanumeric() || nc == '_' {
                        name.push(nc);
                        self.advance();
                    } else {
                        break;
                    }
                }
                TokenKind::Annotation(name)
            }
            ';' => TokenKind::Semicolon,
            ',' => TokenKind::Comma,
            '(' => TokenKind::LParen,
            ')' => TokenKind::RParen,
            '{' => TokenKind::LBrace,
            '}' => TokenKind::RBrace,
            '[' => TokenKind::LBracket,
            ']' => TokenKind::RBracket,

            '"' => self.lex_string(),

            c if c.is_ascii_digit() => self.lex_number(c),

            c if c.is_alphabetic() || c == '_' => self.lex_ident_or_keyword(c),

            unknown => TokenKind::Error(format!("Caractère non reconnu: '{}'", unknown)),
        };

        let end_pos = self.current_byte_pos();
        Token {
            kind,
            span: Span::new(start_pos, end_pos, start_line, start_col),
        }
    }

    fn lex_string(&mut self) -> TokenKind {
        let mut s = String::new();
        while let Some(c) = self.advance() {
            if c == '"' {
                return TokenKind::Str(s);
            }
            if c == '\\' {
                if let Some(esc) = self.advance() {
                    match esc {
                        'n' => s.push('\n'),
                        't' => s.push('\t'),
                        'r' => s.push('\r'),
                        '\\' => s.push('\\'),
                        '"' => s.push('"'),
                        '{' => s.push('{'),
                        '}' => s.push('}'),
                        other => {
                            s.push('\\');
                            s.push(other);
                        }
                    }
                } else {
                    return TokenKind::Error("Chaîne non terminée après échappement".into());
                }
            } else {
                s.push(c);
            }
        }
        TokenKind::Error("Chaîne littérale non refermée".into())
    }

    fn lex_number(&mut self, first: char) -> TokenKind {
        let mut num_str = String::new();
        num_str.push(first);

        if first == '0' && (self.peek_char() == Some('x') || self.peek_char() == Some('X')) {
            self.advance(); // consume 'x'
            let mut hex_str = String::new();
            let mut digit_count = 0;
            let mut previous_was_digit = false;
            let mut invalid_separator = false;
            while let Some(c) = self.peek_char() {
                if c.is_ascii_hexdigit() || c == '_' {
                    if c == '_' {
                        if !previous_was_digit
                            || !self.peek_next_char().is_some_and(|next| next.is_ascii_hexdigit())
                        {
                            invalid_separator = true;
                        }
                        previous_was_digit = false;
                    } else {
                        hex_str.push(c);
                        digit_count += 1;
                        previous_was_digit = true;
                    }
                    self.advance();
                } else {
                    break;
                }
            }
            if digit_count == 0 || invalid_separator {
                return TokenKind::Error(format!("Constante hexadécimale invalide: 0x{}", hex_str));
            }
            if let Ok(val) = i64::from_str_radix(&hex_str, 16) {
                return TokenKind::Int(val);
            } else {
                return TokenKind::Error(format!("Constante hexadécimale invalide 0x{}", hex_str));
            }
        }

        let mut invalid_separator = false;
        let mut previous_was_digit = true;
        while let Some(c) = self.peek_char() {
            if c.is_ascii_digit() || c == '_' {
                if c == '_' {
                    if !previous_was_digit || !self.peek_next_char().is_some_and(|next| next.is_ascii_digit()) {
                        invalid_separator = true;
                    }
                    previous_was_digit = false;
                } else {
                    num_str.push(c);
                    previous_was_digit = true;
                }
                self.advance();
            } else {
                break;
            }
        }

        let mut is_float = false;
        if self.peek_char() == Some('.') && self.peek_next_char().map(|c| c.is_ascii_digit()).unwrap_or(false) {
            is_float = true;
            num_str.push(self.advance().unwrap()); // consume '.'
            previous_was_digit = false;
            while let Some(c) = self.peek_char() {
                if c.is_ascii_digit() || c == '_' {
                    if c == '_' {
                        if !previous_was_digit || !self.peek_next_char().is_some_and(|next| next.is_ascii_digit()) {
                            invalid_separator = true;
                        }
                        previous_was_digit = false;
                    } else {
                        num_str.push(c);
                        previous_was_digit = true;
                    }
                    self.advance();
                } else {
                    break;
                }
            }
        }

        if matches!(self.peek_char(), Some('e' | 'E')) {
            is_float = true;
            num_str.push(self.advance().unwrap());
            if matches!(self.peek_char(), Some('+' | '-')) {
                num_str.push(self.advance().unwrap());
            }
            let mut exponent_digit_count = 0;
            previous_was_digit = false;
            while let Some(c) = self.peek_char() {
                if c.is_ascii_digit() || c == '_' {
                    if c == '_' {
                        if !previous_was_digit || !self.peek_next_char().is_some_and(|next| next.is_ascii_digit()) {
                            invalid_separator = true;
                        }
                        previous_was_digit = false;
                    } else {
                        num_str.push(c);
                        exponent_digit_count += 1;
                        previous_was_digit = true;
                    }
                    self.advance();
                } else {
                    break;
                }
            }
            if exponent_digit_count == 0 {
                return TokenKind::Error(format!("Exposant invalide: {}", num_str));
            }
        }

        if invalid_separator {
            return TokenKind::Error(format!("Séparateur numérique mal placé: {}", num_str));
        }

        if is_float {
            if let Ok(fl) = num_str.parse::<f64>() {
                if fl.is_finite() {
                    TokenKind::Float(fl)
                } else {
                    TokenKind::Error(format!("Flottant hors limites: {}", num_str))
                }
            } else {
                TokenKind::Error(format!("Flottant invalide: {}", num_str))
            }
        } else if let Ok(val) = num_str.parse::<i64>() {
            TokenKind::Int(val)
        } else {
            TokenKind::Error(format!("Entier invalide: {}", num_str))
        }
    }

    fn lex_ident_or_keyword(&mut self, first: char) -> TokenKind {
        let mut text = String::new();
        text.push(first);
        while let Some(c) = self.peek_char() {
            if c.is_alphanumeric() || c == '_' {
                text.push(c);
                self.advance();
            } else {
                break;
            }
        }

        match text.as_str() {
            "using" => TokenKind::Using,
            "by" => TokenKind::By,
            "as" => TokenKind::As,
            "fn" => TokenKind::Fn,
            "struct" => TokenKind::Struct,
            "enum" => TokenKind::Enum,
            "trait" => TokenKind::Trait,
            "let" => TokenKind::Let,
            "var" => TokenKind::Var,
            "const" => TokenKind::Const,
            "if" => TokenKind::If,
            "else" => TokenKind::Else,
            "while" => TokenKind::While,
            "for" => TokenKind::For,
            "in" => TokenKind::In,
            "repeat" => TokenKind::Repeat,
            "return" => TokenKind::Return,
            "match" => TokenKind::Match,
            "defer" => TokenKind::Defer,
            "async" => TokenKind::Async,
            "await" => TokenKind::Await,
            "map" => TokenKind::Map,
            "true" => TokenKind::True,
            "false" => TokenKind::False,
            "null" => TokenKind::Null,
            "void" => TokenKind::Void,
            "extern" => TokenKind::Extern,
            "export" => TokenKind::Export,
            _ => TokenKind::Ident(text),
        }
    }

    pub fn tokenize_all(&mut self) -> Vec<Token> {
        let mut tokens = Vec::new();
        loop {
            let tok = self.next_token();
            let is_eof = tok.kind == TokenKind::Eof;
            tokens.push(tok);
            if is_eof {
                break;
            }
        }
        tokens
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_lex_prototype_syntax() {
        let src = r#"
        using "std/io" by using print

        struct User {
            name: str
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

        let mut lexer = Lexer::new(src);
        let tokens = lexer.tokenize_all();
        assert!(!tokens.is_empty());
        assert_eq!(tokens[0].kind, TokenKind::Using);
        assert_eq!(tokens[1].kind, TokenKind::Str("std/io".into()));
        assert_eq!(tokens[2].kind, TokenKind::By);
        assert_eq!(tokens[3].kind, TokenKind::Using);
        assert_eq!(tokens[4].kind, TokenKind::Ident("print".into()));
    }

    #[test]
    fn test_pipeline_and_walrus() {
        let src = "res := data |> parse() |> transform()";
        let mut lexer = Lexer::new(src);
        let tokens = lexer.tokenize_all();
        assert_eq!(tokens[0].kind, TokenKind::Ident("res".into()));
        assert_eq!(tokens[1].kind, TokenKind::Walrus);
        assert_eq!(tokens[2].kind, TokenKind::Ident("data".into()));
        assert_eq!(tokens[3].kind, TokenKind::Pipe);
    }

    #[test]
    fn test_colon_colon_and_extern() {
        let src = "extern fn foo() IrOp::LoadConst";
        let mut lexer = Lexer::new(src);
        let tokens = lexer.tokenize_all();
        assert_eq!(tokens[0].kind, TokenKind::Extern);
        assert_eq!(tokens[1].kind, TokenKind::Fn);
        assert_eq!(tokens[2].kind, TokenKind::Ident("foo".into()));
        assert_eq!(tokens[3].kind, TokenKind::LParen);
        assert_eq!(tokens[4].kind, TokenKind::RParen);
        assert_eq!(tokens[5].kind, TokenKind::Ident("IrOp".into()));
        assert_eq!(tokens[6].kind, TokenKind::ColonColon);
        assert_eq!(tokens[7].kind, TokenKind::Ident("LoadConst".into()));
    }
}
