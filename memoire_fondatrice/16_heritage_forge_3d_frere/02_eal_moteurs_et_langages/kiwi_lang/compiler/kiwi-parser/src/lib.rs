use kiwi_ast::*;
use kiwi_lexer::{Lexer, Span, Token, TokenKind};

#[derive(Debug, Clone)]
pub struct ParseError {
    pub message: String,
    pub span: Span,
}

pub struct Parser {
    tokens: Vec<Token>,
    cursor: usize,
    eof_token: Token,
}

impl Parser {
    pub fn new(tokens: Vec<Token>) -> Self {
        let eof_span = tokens.last().map(|t| t.span).unwrap_or_default();
        Self {
            tokens,
            cursor: 0,
            eof_token: Token {
                kind: TokenKind::Eof,
                span: eof_span,
            },
        }
    }

    pub fn from_source(source: &str) -> Result<Program, Vec<ParseError>> {
        let mut lexer = Lexer::new(source);
        let tokens = lexer.tokenize_all();
        let lexical_errors: Vec<ParseError> = tokens
            .iter()
            .filter_map(|token| match &token.kind {
                TokenKind::Error(message) => Some(ParseError {
                    message: message.clone(),
                    span: token.span,
                }),
                _ => None,
            })
            .collect();
        if !lexical_errors.is_empty() {
            return Err(lexical_errors);
        }
        let mut parser = Parser::new(tokens);
        parser.parse_program()
    }

    /// Résout récursivement les directives `using "./module.kiwi"` depuis un fichier de départ
    pub fn parse_with_modules<P: AsRef<std::path::Path>>(entry_path: P) -> Result<Program, Vec<ParseError>> {
        use std::collections::HashSet;
        let mut visited = HashSet::new();
        let mut merged_decls = Vec::new();
        Self::load_module_recursive(entry_path.as_ref(), &mut visited, &mut merged_decls)?;
        Ok(Program { declarations: merged_decls })
    }

    /// Génère un script Kiwi unique et autonome regroupant tous les modules importés
    pub fn bundle_modules<P: AsRef<std::path::Path>>(entry_path: P) -> Result<String, Vec<ParseError>> {
        use std::collections::HashSet;
        let mut visited = HashSet::new();
        let mut bundled_code = String::new();
        Self::bundle_recursive(entry_path.as_ref(), &mut visited, &mut bundled_code)?;
        Ok(bundled_code)
    }

    fn bundle_recursive(
        path: &std::path::Path,
        visited: &mut std::collections::HashSet<std::path::PathBuf>,
        bundled_code: &mut String,
    ) -> Result<(), Vec<ParseError>> {
        let canonical = match path.canonicalize() {
            Ok(c) => c,
            Err(_) => path.to_path_buf(),
        };

        if visited.contains(&canonical) {
            return Ok(());
        }
        visited.insert(canonical);

        let source = match std::fs::read_to_string(path) {
            Ok(s) => s,
            Err(e) => {
                return Err(vec![ParseError {
                    message: format!("Failed to read module file '{}': {}", path.display(), e),
                    span: Span::default(),
                }]);
            }
        };

        let prog = Self::from_source(&source)?;
        let parent_dir = path.parent().unwrap_or_else(|| std::path::Path::new("."));

        // Résoudre d'abord récursivement les dépendances
        for decl in &prog.declarations {
            if let TopLevelDecl::Using(ref u) = decl {
                if u.module.ends_with(".kiwi") || u.module.starts_with("./") || u.module.starts_with("../") {
                    let sub_path = parent_dir.join(&u.module);
                    Self::bundle_recursive(&sub_path, visited, bundled_code)?;
                }
            }
        }

        bundled_code.push_str(&format!("\n// --- Module: {} ---\n", path.file_name().unwrap_or_default().to_string_lossy()));
        for line in source.lines() {
            let trimmed = line.trim();
            if trimmed.starts_with("using") && (trimmed.contains(".kiwi") || trimmed.contains("\"./") || trimmed.contains("\"../")) {
                bundled_code.push_str("// [bundled] ");
                bundled_code.push_str(line);
                bundled_code.push('\n');
            } else {
                bundled_code.push_str(line);
                bundled_code.push('\n');
            }
        }

        Ok(())
    }

    fn load_module_recursive(
        path: &std::path::Path,
        visited: &mut std::collections::HashSet<std::path::PathBuf>,
        all_decls: &mut Vec<TopLevelDecl>,
    ) -> Result<(), Vec<ParseError>> {
        let canonical = match path.canonicalize() {
            Ok(c) => c,
            Err(_) => path.to_path_buf(),
        };

        if visited.contains(&canonical) {
            return Ok(());
        }
        visited.insert(canonical.clone());

        let source = match std::fs::read_to_string(path) {
            Ok(s) => s,
            Err(e) => {
                return Err(vec![ParseError {
                    message: format!("Failed to read module file '{}': {}", path.display(), e),
                    span: Span::default(),
                }]);
            }
        };

        let prog = Self::from_source(&source)?;
        let parent_dir = path.parent().unwrap_or_else(|| std::path::Path::new("."));

        for decl in prog.declarations {
            if let TopLevelDecl::Using(ref u) = decl {
                if u.module.ends_with(".kiwi") || u.module.starts_with("./") || u.module.starts_with("../") {
                    let sub_path = parent_dir.join(&u.module);
                    Self::load_module_recursive(&sub_path, visited, all_decls)?;
                    continue;
                }
            }
            all_decls.push(decl);
        }
        Ok(())
    }

    fn peek(&self) -> &Token {
        self.tokens.get(self.cursor).unwrap_or(&self.eof_token)
    }

    fn peek_next(&self) -> &Token {
        self.tokens.get(self.cursor + 1).unwrap_or(&self.eof_token)
    }

    #[allow(dead_code)]
    fn peek_nth(&self, n: usize) -> &Token {
        self.tokens.get(self.cursor + n).unwrap_or(&self.eof_token)
    }

    fn check(&self, kind: &TokenKind) -> bool {
        &self.peek().kind == kind
    }

    fn advance(&mut self) -> Token {
        let tok = self.peek().clone();
        if self.cursor < self.tokens.len() {
            self.cursor += 1;
        }
        tok
    }

    fn expect(&mut self, kind: TokenKind) -> Result<Token, ParseError> {
        let current = self.peek();
        if std::mem::discriminant(&current.kind) == std::mem::discriminant(&kind) {
            Ok(self.advance())
        } else {
            Err(ParseError {
                message: format!("Expected token '{}', found '{}'", kind, current.kind),
                span: current.span,
            })
        }
    }

    pub fn parse_program(&mut self) -> Result<Program, Vec<ParseError>> {
        let mut declarations = Vec::new();
        let mut errors = Vec::new();

        while !self.check(&TokenKind::Eof) {
            let declaration_start = self.cursor;
            match self.parse_top_level_decl() {
                Ok(decl) => declarations.push(decl),
                Err(err) => {
                    errors.push(err);
                    self.synchronize(declaration_start);
                }
            }
        }

        if errors.is_empty() {
            Ok(Program { declarations })
        } else {
            Err(errors)
        }
    }

    fn synchronize(&mut self, declaration_start: usize) {
        while !self.check(&TokenKind::Eof) {
            if self.cursor > declaration_start {
                if self.tokens[self.cursor - 1].kind == TokenKind::Semicolon {
                    return;
                }
                match self.peek().kind {
                    TokenKind::Using
                    | TokenKind::Struct
                    | TokenKind::Enum
                    | TokenKind::Trait
                    | TokenKind::Fn
                    | TokenKind::Let
                    | TokenKind::Var
                    | TokenKind::Const
                    | TokenKind::If
                    | TokenKind::While
                    | TokenKind::For
                    | TokenKind::Repeat
                    | TokenKind::Return => return,
                    _ => {}
                }
            }
            self.advance();
        }
    }

    fn parse_top_level_decl(&mut self) -> Result<TopLevelDecl, ParseError> {
        let mut annotations = Vec::new();
        while let TokenKind::Annotation(ann) = &self.peek().kind {
            annotations.push(ann.clone());
            self.advance();
        }

        match &self.peek().kind {
            TokenKind::Using => self.parse_using_decl().map(TopLevelDecl::Using),
            TokenKind::Struct => self.parse_struct_decl().map(TopLevelDecl::Struct),
            TokenKind::Enum => self.parse_enum_decl().map(TopLevelDecl::Enum),
            TokenKind::Trait => self.parse_trait_decl().map(TopLevelDecl::Trait),
            TokenKind::Fn => self.parse_fn_decl(annotations, false).map(TopLevelDecl::Fn),
            TokenKind::Export => {
                self.advance(); // consume 'export'
                self.parse_fn_decl(annotations, true).map(TopLevelDecl::Fn)
            }
            TokenKind::Extern => self.parse_extern_fn_decl().map(TopLevelDecl::ExternFn),
            TokenKind::Const => self.parse_const_decl().map(TopLevelDecl::Const),
            _ => self.parse_statement().map(TopLevelDecl::Stmt),
        }
    }

    fn parse_using_decl(&mut self) -> Result<UsingDecl, ParseError> {
        let start_tok = self.expect(TokenKind::Using)?;
        let mod_tok = self.advance();
        let module = match mod_tok.kind {
            TokenKind::Str(s) => s,
            _ => {
                return Err(ParseError {
                    message: "Module name after 'using' must be a string literal".into(),
                    span: mod_tok.span,
                })
            }
        };

        let kind = if self.check(&TokenKind::By) {
            self.advance(); // consume 'by'
            self.expect(TokenKind::Using)?;
            if self.check(&TokenKind::Star) {
                self.advance();
                UsingKind::All
            } else {
                let mut items = Vec::new();
                let has_braces = if self.check(&TokenKind::LBrace) {
                    self.advance();
                    true
                } else {
                    false
                };

                loop {
                    let item_tok = self.advance();
                    let name = match item_tok.kind {
                        TokenKind::Ident(id) => id,
                        _ => {
                            return Err(ParseError {
                                message: "Expected identifier in import clause".into(),
                                span: item_tok.span,
                            })
                        }
                    };

                    let alias = if self.check(&TokenKind::As) {
                        self.advance();
                        let alias_tok = self.advance();
                        match alias_tok.kind {
                            TokenKind::Ident(id) => Some(id),
                            _ => {
                                return Err(ParseError {
                                    message: "Expected alias identifier after 'as'".into(),
                                    span: alias_tok.span,
                                })
                            }
                        }
                    } else {
                        None
                    };

                    items.push(ImportItem { name, alias });

                    if self.check(&TokenKind::Comma) {
                        self.advance();
                    } else {
                        break;
                    }
                }

                if has_braces {
                    self.expect(TokenKind::RBrace)?;
                }

                UsingKind::Items(items)
            }
        } else if self.check(&TokenKind::As) {
            self.advance();
            let as_tok = self.advance();
            match as_tok.kind {
                TokenKind::Ident(id) => UsingKind::As(id),
                _ => {
                    return Err(ParseError {
                        message: "Expected alias identifier after 'as'".into(),
                        span: as_tok.span,
                    })
                }
            }
        } else {
            UsingKind::All
        };

        let end_span = self.peek().span;
        Ok(UsingDecl {
            module,
            kind,
            span: Span::new(start_tok.span.start, end_span.start, start_tok.span.line, start_tok.span.col),
        })
    }

    fn parse_struct_decl(&mut self) -> Result<StructDecl, ParseError> {
        let start_tok = self.expect(TokenKind::Struct)?;
        let name_tok = self.advance();
        let name = match name_tok.kind {
            TokenKind::Ident(id) => id,
            _ => {
                return Err(ParseError {
                    message: "Expected struct name".into(),
                    span: name_tok.span,
                })
            }
        };

        self.expect(TokenKind::LBrace)?;
        let mut fields = Vec::new();

        while !self.check(&TokenKind::RBrace) && !self.check(&TokenKind::Eof) {
            let field_tok = self.advance();
            let field_name = match field_tok.kind {
                TokenKind::Ident(id) => id,
                _ => {
                    return Err(ParseError {
                        message: "Expected field name in struct".into(),
                        span: field_tok.span,
                    })
                }
            };

            self.expect(TokenKind::Colon)?;
            let type_expr = self.parse_type_expr()?;
            fields.push(StructField {
                name: field_name,
                type_expr,
                span: field_tok.span,
            });

            if self.check(&TokenKind::Comma) || self.check(&TokenKind::Semicolon) {
                self.advance();
            }
        }

        let end_tok = self.expect(TokenKind::RBrace)?;
        Ok(StructDecl {
            name,
            fields,
            span: Span::new(start_tok.span.start, end_tok.span.end, start_tok.span.line, start_tok.span.col),
        })
    }

    fn parse_enum_decl(&mut self) -> Result<EnumDecl, ParseError> {
        let start_tok = self.expect(TokenKind::Enum)?;
        let name_tok = self.advance();
        let name = match name_tok.kind {
            TokenKind::Ident(id) => id,
            _ => {
                return Err(ParseError {
                    message: "Expected enum name".into(),
                    span: name_tok.span,
                })
            }
        };

        self.expect(TokenKind::LBrace)?;
        let mut variants = Vec::new();

        while !self.check(&TokenKind::RBrace) && !self.check(&TokenKind::Eof) {
            let var_tok = self.advance();
            let var_name = match var_tok.kind {
                TokenKind::Ident(id) => id,
                _ => {
                    return Err(ParseError {
                        message: "Expected enum variant name".into(),
                        span: var_tok.span,
                    })
                }
            };

            let data = if self.check(&TokenKind::LParen) {
                self.advance();
                let mut types = Vec::new();
                while !self.check(&TokenKind::RParen) && !self.check(&TokenKind::Eof) {
                    types.push(self.parse_type_expr()?);
                    if self.check(&TokenKind::Comma) {
                        self.advance();
                    }
                }
                self.expect(TokenKind::RParen)?;
                Some(types)
            } else {
                None
            };

            variants.push(EnumVariant {
                name: var_name,
                data,
                span: var_tok.span,
            });

            if self.check(&TokenKind::Comma) {
                self.advance();
            }
        }

        let end_tok = self.expect(TokenKind::RBrace)?;
        Ok(EnumDecl {
            name,
            variants,
            span: Span::new(start_tok.span.start, end_tok.span.end, start_tok.span.line, start_tok.span.col),
        })
    }

    fn parse_trait_decl(&mut self) -> Result<TraitDecl, ParseError> {
        let start_tok = self.expect(TokenKind::Trait)?;
        let name_tok = self.advance();
        let name = match name_tok.kind {
            TokenKind::Ident(id) => id,
            _ => {
                return Err(ParseError {
                    message: "Expected trait name".into(),
                    span: name_tok.span,
                })
            }
        };

        self.expect(TokenKind::LBrace)?;
        let mut methods = Vec::new();

        while !self.check(&TokenKind::RBrace) && !self.check(&TokenKind::Eof) {
            let fn_tok = self.expect(TokenKind::Fn)?;
            let method_name = match self.advance().kind {
                TokenKind::Ident(id) => id,
                other => {
                    return Err(ParseError {
                        message: format!("Expected trait method name, found '{}'", other),
                        span: fn_tok.span,
                    })
                }
            };

            self.expect(TokenKind::LParen)?;
            let params = self.parse_param_list()?;
            self.expect(TokenKind::RParen)?;

            let return_type = if self.check(&TokenKind::Arrow) {
                self.advance();
                Some(self.parse_type_expr()?)
            } else {
                None
            };

            let default_body = if self.check(&TokenKind::LBrace) {
                Some(self.parse_block()?)
            } else {
                if self.check(&TokenKind::Semicolon) {
                    self.advance();
                }
                None
            };

            methods.push(TraitMethod {
                name: method_name,
                params,
                return_type,
                default_body,
                span: fn_tok.span,
            });
        }

        let end_tok = self.expect(TokenKind::RBrace)?;
        Ok(TraitDecl {
            name,
            methods,
            span: Span::new(start_tok.span.start, end_tok.span.end, start_tok.span.line, start_tok.span.col),
        })
    }

    fn parse_fn_decl(&mut self, annotations: Vec<String>, is_export_kw: bool) -> Result<FnDecl, ParseError> {
        let start_tok = self.expect(TokenKind::Fn)?;
        let is_export = is_export_kw || annotations.iter().any(|a| a == "export" || a.starts_with("export"));
        let name_tok = self.advance();
        let name = match name_tok.kind {
            TokenKind::Ident(id) => id,
            _ => {
                return Err(ParseError {
                    message: "Expected function name".into(),
                    span: name_tok.span,
                })
            }
        };

        self.expect(TokenKind::LParen)?;
        let params = self.parse_param_list()?;
        self.expect(TokenKind::RParen)?;

        let return_type = if self.check(&TokenKind::Arrow) {
            self.advance();
            Some(self.parse_type_expr()?)
        } else {
            None
        };

        let body = if self.check(&TokenKind::FatArrow) {
            self.advance(); // consume '=>'
            let expr = self.parse_expr()?;
            FnBody::Expr(Box::new(expr))
        } else {
            let stmts = self.parse_block()?;
            FnBody::Block(stmts)
        };

        let end_span = self.peek().span;
        Ok(FnDecl {
            name,
            params,
            return_type,
            body,
            annotations,
            is_async: false,
            is_export,
            span: Span::new(start_tok.span.start, end_span.start, start_tok.span.line, start_tok.span.col),
        })
    }

    fn parse_extern_fn_decl(&mut self) -> Result<ExternFnDecl, ParseError> {
        let start_tok = self.expect(TokenKind::Extern)?;
        let mut abi = "C".to_string();
        let mut lib = None;

        if let TokenKind::Str(s) = &self.peek().kind {
            abi = s.clone();
            self.advance();
            if let TokenKind::Str(s2) = &self.peek().kind {
                lib = Some(s2.clone());
                self.advance();
            }
        }

        self.expect(TokenKind::Fn)?;
        let name_tok = self.advance();
        let name = match name_tok.kind {
            TokenKind::Ident(id) => id,
            _ => {
                return Err(ParseError {
                    message: "Expected extern function name".into(),
                    span: name_tok.span,
                })
            }
        };

        self.expect(TokenKind::LParen)?;
        let params = self.parse_param_list()?;
        let rparen = self.expect(TokenKind::RParen)?;

        let return_type = if self.check(&TokenKind::Arrow) {
            self.advance();
            Some(self.parse_type_expr()?)
        } else {
            None
        };

        if self.check(&TokenKind::Semicolon) {
            self.advance();
        }

        let end_span = self.tokens.get(self.cursor.saturating_sub(1)).map(|t| t.span).unwrap_or(rparen.span);
        Ok(ExternFnDecl {
            abi,
            lib,
            name,
            params,
            return_type,
            span: Span::new(start_tok.span.start, end_span.end, start_tok.span.line, start_tok.span.col),
        })
    }

    fn parse_param_list(&mut self) -> Result<Vec<Param>, ParseError> {
        let mut params = Vec::new();
        while !self.check(&TokenKind::RParen) && !self.check(&TokenKind::Eof) {
            let p_tok = self.advance();
            let p_name = match p_tok.kind {
                TokenKind::Ident(id) => id,
                _ => {
                    return Err(ParseError {
                        message: "Expected parameter name".into(),
                        span: p_tok.span,
                    })
                }
            };

            let type_expr = if self.check(&TokenKind::Colon) {
                self.advance();
                self.parse_type_expr()?
            } else {
                TypeExpr::Named("any".into(), p_tok.span)
            };

            params.push(Param {
                name: p_name,
                type_expr,
                span: p_tok.span,
            });

            if self.check(&TokenKind::Comma) {
                self.advance();
            } else {
                break;
            }
        }
        Ok(params)
    }

    fn parse_const_decl(&mut self) -> Result<ConstDecl, ParseError> {
        let start_tok = self.expect(TokenKind::Const)?;
        let name_tok = self.advance();
        let name = match name_tok.kind {
            TokenKind::Ident(id) => id,
            _ => {
                return Err(ParseError {
                    message: "Expected constant name".into(),
                    span: name_tok.span,
                })
            }
        };

        let type_expr = if self.check(&TokenKind::Colon) {
            self.advance();
            Some(self.parse_type_expr()?)
        } else {
            None
        };

        self.expect(TokenKind::Eq)?;
        let init = self.parse_expr()?;

        if self.check(&TokenKind::Semicolon) {
            self.advance();
        }

        Ok(ConstDecl {
            name,
            type_expr,
            init,
            span: start_tok.span,
        })
    }

    fn parse_block(&mut self) -> Result<Vec<Stmt>, ParseError> {
        self.expect(TokenKind::LBrace)?;
        let mut stmts = Vec::new();
        while !self.check(&TokenKind::RBrace) && !self.check(&TokenKind::Eof) {
            stmts.push(self.parse_statement()?);
        }
        self.expect(TokenKind::RBrace)?;
        Ok(stmts)
    }

    fn parse_statement(&mut self) -> Result<Stmt, ParseError> {
        match &self.peek().kind {
            TokenKind::Let | TokenKind::Var => self.parse_let_or_var_decl(),
            TokenKind::If => self.parse_if_stmt(),
            TokenKind::While => self.parse_while_stmt(),
            TokenKind::For => self.parse_for_stmt(),
            TokenKind::Repeat => self.parse_repeat_stmt(),
            TokenKind::Return => self.parse_return_stmt(),
            TokenKind::Match => self.parse_match_stmt(),
            TokenKind::Defer => self.parse_defer_stmt(),
            TokenKind::Ident(_) => {
                if self.peek_next().kind == TokenKind::Walrus {
                    // Walrus declaration: x := expr
                    let name_tok = self.advance();
                    let name = match name_tok.kind {
                        TokenKind::Ident(id) => id,
                        _ => unreachable!(),
                    };
                    self.advance(); // consume ':='
                    let init = self.parse_expr()?;
                    if self.check(&TokenKind::Semicolon) {
                        self.advance();
                    }
                    Ok(Stmt::VarDecl {
                        name,
                        is_mutable: false,
                        type_annotation: None,
                        init,
                        span: name_tok.span,
                    })
                } else if self.is_assignment_start() {
                    self.parse_assign_stmt()
                } else {
                    let expr = self.parse_expr()?;
                    if self.check(&TokenKind::Semicolon) {
                        self.advance();
                    }
                    let span = expr.span();
                    Ok(Stmt::Expr { expr, span })
                }
            }
            _ => {
                let expr = self.parse_expr()?;
                if self.check(&TokenKind::Semicolon) {
                    self.advance();
                }
                let span = expr.span();
                Ok(Stmt::Expr { expr, span })
            }
        }
    }

    fn is_assignment_start(&self) -> bool {
        let mut i = 0;
        while let Some(tok) = self.tokens.get(self.cursor + i) {
            match tok.kind {
                TokenKind::Ident(_) => {
                    i += 1;
                }
                TokenKind::Dot => {
                    i += 1;
                }
                TokenKind::LBracket => {
                    // Skip bracketed expr
                    i += 1;
                    let mut depth = 1;
                    while depth > 0 && self.cursor + i < self.tokens.len() {
                        if self.tokens[self.cursor + i].kind == TokenKind::LBracket {
                            depth += 1;
                        } else if self.tokens[self.cursor + i].kind == TokenKind::RBracket {
                            depth -= 1;
                        }
                        i += 1;
                    }
                }
                TokenKind::Eq
                | TokenKind::PlusEq
                | TokenKind::MinusEq
                | TokenKind::StarEq
                | TokenKind::SlashEq
                | TokenKind::PercentEq
                | TokenKind::AmpersandEq
                | TokenKind::PipeEq
                | TokenKind::CaretEq
                | TokenKind::ShlEq
                | TokenKind::ShrEq => return true,
                _ => return false,
            }
        }
        false
    }

    fn parse_let_or_var_decl(&mut self) -> Result<Stmt, ParseError> {
        let decl_tok = self.advance();
        let is_mutable = decl_tok.kind == TokenKind::Var;

        let name_tok = self.advance();
        let name = match name_tok.kind {
            TokenKind::Ident(id) => id,
            _ => {
                return Err(ParseError {
                    message: "Expected identifier after let/var".into(),
                    span: name_tok.span,
                })
            }
        };

        let type_annotation = if self.check(&TokenKind::Colon) {
            self.advance();
            Some(self.parse_type_expr()?)
        } else {
            None
        };

        let init = if self.check(&TokenKind::Eq) {
            self.advance();
            self.parse_expr()?
        } else if is_mutable {
            Expr::Literal(Literal::Null, name_tok.span)
        } else {
            return Err(ParseError {
                message: "Immutable variables declared with 'let' must be initialized".into(),
                span: name_tok.span,
            });
        };

        if self.check(&TokenKind::Semicolon) {
            self.advance();
        }

        Ok(Stmt::VarDecl {
            name,
            is_mutable,
            type_annotation,
            init,
            span: decl_tok.span,
        })
    }

    fn parse_assign_stmt(&mut self) -> Result<Stmt, ParseError> {
        let target = self.parse_lvalue()?;
        let op_tok = self.advance();
        let op = match op_tok.kind {
            TokenKind::Eq => AssignOp::Assign,
            TokenKind::PlusEq => AssignOp::PlusAssign,
            TokenKind::MinusEq => AssignOp::MinusAssign,
            TokenKind::StarEq => AssignOp::StarAssign,
            TokenKind::SlashEq => AssignOp::SlashAssign,
            TokenKind::PercentEq => AssignOp::PercentAssign,
            TokenKind::AmpersandEq => AssignOp::BitAndAssign,
            TokenKind::PipeEq => AssignOp::BitOrAssign,
            TokenKind::CaretEq => AssignOp::BitXorAssign,
            TokenKind::ShlEq => AssignOp::ShlAssign,
            TokenKind::ShrEq => AssignOp::ShrAssign,
            _ => {
                return Err(ParseError {
                    message: "Expected assignment operator (=, +=, -=, *=, /=)".into(),
                    span: op_tok.span,
                })
            }
        };

        let value = self.parse_expr()?;
        if self.check(&TokenKind::Semicolon) {
            self.advance();
        }

        Ok(Stmt::Assign {
            target,
            op,
            value,
            span: op_tok.span,
        })
    }

    fn parse_lvalue(&mut self) -> Result<LValue, ParseError> {
        let first_tok = self.advance();
        let mut lval = match first_tok.kind {
            TokenKind::Ident(id) => LValue::Ident(id),
            _ => {
                return Err(ParseError {
                    message: "Invalid assignment target".into(),
                    span: first_tok.span,
                })
            }
        };

        loop {
            if self.check(&TokenKind::Dot) {
                self.advance();
                let member_tok = self.advance();
                let member = match member_tok.kind {
                    TokenKind::Ident(id) => id,
                    _ => {
                        return Err(ParseError {
                            message: "Expected property name after '.'".into(),
                            span: member_tok.span,
                        })
                    }
                };
                lval = LValue::MemberAccess {
                    object: Box::new(lval),
                    member,
                };
            } else if self.check(&TokenKind::LBracket) {
                self.advance();
                let index = self.parse_expr()?;
                self.expect(TokenKind::RBracket)?;
                lval = LValue::Index {
                    object: Box::new(lval),
                    index: Box::new(index),
                };
            } else {
                break;
            }
        }

        Ok(lval)
    }

    fn parse_if_stmt(&mut self) -> Result<Stmt, ParseError> {
        let start_tok = self.expect(TokenKind::If)?;
        let condition = self.parse_expr()?;
        let then_branch = self.parse_block()?;

        let else_branch = if self.check(&TokenKind::Else) {
            self.advance();
            if self.check(&TokenKind::If) {
                let nested_if = self.parse_if_stmt()?;
                Some(vec![nested_if])
            } else {
                Some(self.parse_block()?)
            }
        } else {
            None
        };

        Ok(Stmt::If {
            condition,
            then_branch,
            else_branch,
            span: start_tok.span,
        })
    }

    fn parse_while_stmt(&mut self) -> Result<Stmt, ParseError> {
        let start_tok = self.expect(TokenKind::While)?;
        let condition = self.parse_expr()?;
        let body = self.parse_block()?;
        Ok(Stmt::While {
            condition,
            body,
            span: start_tok.span,
        })
    }

    fn parse_for_stmt(&mut self) -> Result<Stmt, ParseError> {
        let start_tok = self.expect(TokenKind::For)?;
        let var_tok = self.advance();
        let var = match var_tok.kind {
            TokenKind::Ident(id) => id,
            _ => {
                return Err(ParseError {
                    message: "Expected iteration variable in 'for' loop".into(),
                    span: var_tok.span,
                })
            }
        };

        self.expect(TokenKind::In)?;
        let iter = self.parse_expr()?;
        let body = self.parse_block()?;

        Ok(Stmt::For {
            var,
            iter,
            body,
            span: start_tok.span,
        })
    }

    fn parse_repeat_stmt(&mut self) -> Result<Stmt, ParseError> {
        let start_tok = self.expect(TokenKind::Repeat)?;
        let count = self.parse_expr()?;
        let body = self.parse_block()?;
        Ok(Stmt::Repeat {
            count,
            body,
            span: start_tok.span,
        })
    }

    fn parse_defer_stmt(&mut self) -> Result<Stmt, ParseError> {
        let start_tok = self.expect(TokenKind::Defer)?;
        let stmt = self.parse_statement()?;
        Ok(Stmt::Defer {
            stmt: Box::new(stmt),
            span: start_tok.span,
        })
    }

    fn parse_return_stmt(&mut self) -> Result<Stmt, ParseError> {
        let start_tok = self.expect(TokenKind::Return)?;
        let value = if !self.check(&TokenKind::Semicolon) && !self.check(&TokenKind::RBrace) && !self.check(&TokenKind::Eof) {
            Some(self.parse_expr()?)
        } else {
            None
        };

        if self.check(&TokenKind::Semicolon) {
            self.advance();
        }

        Ok(Stmt::Return {
            value,
            span: start_tok.span,
        })
    }

    fn parse_match_stmt(&mut self) -> Result<Stmt, ParseError> {
        let start_tok = self.expect(TokenKind::Match)?;
        let expr = self.parse_expr()?;
        self.expect(TokenKind::LBrace)?;
        let mut arms = Vec::new();
        while !self.check(&TokenKind::RBrace) && !self.check(&TokenKind::Eof) {
            arms.push(self.parse_match_arm()?);
        }
        let end_tok = self.expect(TokenKind::RBrace)?;
        let span = Span::new(start_tok.span.start, end_tok.span.end, start_tok.span.line, start_tok.span.col);
        Ok(Stmt::Match { expr, arms, span })
    }

    fn parse_match_expr(&mut self, start_span: Span) -> Result<Expr, ParseError> {
        let expr = self.parse_expr()?;
        self.expect(TokenKind::LBrace)?;
        let mut arms = Vec::new();
        while !self.check(&TokenKind::RBrace) && !self.check(&TokenKind::Eof) {
            arms.push(self.parse_match_arm()?);
        }
        let end_tok = self.expect(TokenKind::RBrace)?;
        let span = Span::new(start_span.start, end_tok.span.end, start_span.line, start_span.col);
        Ok(Expr::Match {
            expr: Box::new(expr),
            arms,
            span,
        })
    }

    fn parse_match_arm(&mut self) -> Result<MatchArm, ParseError> {
        let pattern = self.parse_pattern()?;
        let guard = if self.check(&TokenKind::If) {
            self.advance();
            Some(self.parse_expr()?)
        } else {
            None
        };
        self.expect(TokenKind::FatArrow)?;
        let body = if self.check(&TokenKind::LBrace) {
            MatchArmBody::Block(self.parse_block()?)
        } else {
            let e = self.parse_expr()?;
            MatchArmBody::Expr(e)
        };
        if self.check(&TokenKind::Comma) || self.check(&TokenKind::Semicolon) {
            self.advance();
        }
        let end_span = self.tokens.get(self.cursor.saturating_sub(1)).map(|t| t.span).unwrap_or(pattern.span());
        let span = Span::new(pattern.span().start, end_span.end, pattern.span().line, pattern.span().col);
        Ok(MatchArm {
            pattern,
            guard,
            body,
            span,
        })
    }

    fn parse_pattern(&mut self) -> Result<Pattern, ParseError> {
        let tok = self.advance();
        match tok.kind {
            TokenKind::Ident(name) => {
                if name == "_" {
                    return Ok(Pattern::Wildcard(tok.span));
                }
                if self.check(&TokenKind::ColonColon) {
                    self.advance(); // consume '::'
                    let var_tok = self.advance();
                    let variant_name = match var_tok.kind {
                        TokenKind::Ident(id) => id,
                        _ => return Err(ParseError {
                            message: "Expected variant name after '::'".into(),
                            span: var_tok.span,
                        }),
                    };
                    let (sub_patterns, end_span) = if self.check(&TokenKind::LParen) {
                        self.advance();
                        let mut subs = Vec::new();
                        while !self.check(&TokenKind::RParen) && !self.check(&TokenKind::Eof) {
                            subs.push(self.parse_pattern()?);
                            if self.check(&TokenKind::Comma) {
                                self.advance();
                            }
                        }
                        let rp = self.expect(TokenKind::RParen)?;
                        (subs, rp.span)
                    } else {
                        (Vec::new(), var_tok.span)
                    };
                    let span = Span::new(tok.span.start, end_span.end, tok.span.line, tok.span.col);
                    Ok(Pattern::EnumVariant {
                        enum_name: Some(name),
                        variant: variant_name,
                        sub_patterns,
                        span,
                    })
                } else if self.check(&TokenKind::LParen) {
                    self.advance();
                    let mut subs = Vec::new();
                    while !self.check(&TokenKind::RParen) && !self.check(&TokenKind::Eof) {
                        subs.push(self.parse_pattern()?);
                        if self.check(&TokenKind::Comma) {
                            self.advance();
                        }
                    }
                    let rp = self.expect(TokenKind::RParen)?;
                    let span = Span::new(tok.span.start, rp.span.end, tok.span.line, tok.span.col);
                    Ok(Pattern::EnumVariant {
                        enum_name: None,
                        variant: name,
                        sub_patterns: subs,
                        span,
                    })
                } else {
                    Ok(Pattern::Ident(name, tok.span))
                }
            }
            TokenKind::Int(i) => Ok(Pattern::Literal(Literal::Int(i), tok.span)),
            TokenKind::Float(f) => Ok(Pattern::Literal(Literal::Float(f), tok.span)),
            TokenKind::Str(s) => Ok(Pattern::Literal(Literal::Str(s), tok.span)),
            TokenKind::True => Ok(Pattern::Literal(Literal::Bool(true), tok.span)),
            TokenKind::False => Ok(Pattern::Literal(Literal::Bool(false), tok.span)),
            TokenKind::Null => Ok(Pattern::Literal(Literal::Null, tok.span)),
            other => Err(ParseError {
                message: format!("Unexpected pattern: '{}'", other),
                span: tok.span,
            }),
        }
    }

    // Pratt parser for expressions
    pub fn parse_expr(&mut self) -> Result<Expr, ParseError> {
        self.parse_pipeline_expr()
    }

    fn parse_pipeline_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_null_coalesce_expr()?;
        while self.check(&TokenKind::Pipe) {
            let pipe_tok = self.advance(); // consume '|>'
            let call = self.parse_null_coalesce_expr()?;
            let span = Span::new(left.span().start, call.span().end, pipe_tok.span.line, pipe_tok.span.col);
            left = Expr::Pipeline {
                left: Box::new(left),
                call: Box::new(call),
                span,
            };
        }
        Ok(left)
    }

    fn parse_null_coalesce_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_logical_or_expr()?;
        while self.check(&TokenKind::DoubleQuestion) {
            let op_tok = self.advance();
            let right = self.parse_logical_or_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            left = Expr::NullCoalesce {
                left: Box::new(left),
                right: Box::new(right),
                span,
            };
        }
        Ok(left)
    }

    fn parse_logical_or_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_logical_and_expr()?;
        while self.check(&TokenKind::OrOr) {
            let op_tok = self.advance();
            let right = self.parse_logical_and_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            left = Expr::Binary {
                left: Box::new(left),
                op: BinaryOp::Or,
                right: Box::new(right),
                span,
            };
        }
        Ok(left)
    }

    fn parse_logical_and_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_bitwise_or_expr()?;
        while self.check(&TokenKind::AndAnd) {
            let op_tok = self.advance();
            let right = self.parse_bitwise_or_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            left = Expr::Binary {
                left: Box::new(left),
                op: BinaryOp::And,
                right: Box::new(right),
                span,
            };
        }
        Ok(left)
    }

    fn parse_bitwise_or_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_bitwise_xor_expr()?;
        while self.check(&TokenKind::PipeSingle) {
            let op_tok = self.advance();
            let right = self.parse_bitwise_xor_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            left = Expr::Binary {
                left: Box::new(left),
                op: BinaryOp::BitOr,
                right: Box::new(right),
                span,
            };
        }
        Ok(left)
    }

    fn parse_bitwise_xor_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_bitwise_and_expr()?;
        while self.check(&TokenKind::Caret) {
            let op_tok = self.advance();
            let right = self.parse_bitwise_and_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            left = Expr::Binary {
                left: Box::new(left),
                op: BinaryOp::BitXor,
                right: Box::new(right),
                span,
            };
        }
        Ok(left)
    }

    fn parse_bitwise_and_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_equality_expr()?;
        while self.check(&TokenKind::Ampersand) {
            let op_tok = self.advance();
            let right = self.parse_equality_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            left = Expr::Binary {
                left: Box::new(left),
                op: BinaryOp::BitAnd,
                right: Box::new(right),
                span,
            };
        }
        Ok(left)
    }

    fn parse_equality_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_relational_expr()?;
        while self.check(&TokenKind::EqEq) || self.check(&TokenKind::NotEq) {
            let op_tok = self.advance();
            let op = if op_tok.kind == TokenKind::EqEq {
                BinaryOp::Eq
            } else {
                BinaryOp::NotEq
            };
            let right = self.parse_relational_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            left = Expr::Binary {
                left: Box::new(left),
                op,
                right: Box::new(right),
                span,
            };
        }
        Ok(left)
    }

    fn parse_relational_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_shift_expr()?;
        while matches!(
            self.peek().kind,
            TokenKind::Less | TokenKind::LessEq | TokenKind::Greater | TokenKind::GreaterEq
        ) {
            let op_tok = self.advance();
            let op = match op_tok.kind {
                TokenKind::Less => BinaryOp::Less,
                TokenKind::LessEq => BinaryOp::LessEq,
                TokenKind::Greater => BinaryOp::Greater,
                TokenKind::GreaterEq => BinaryOp::GreaterEq,
                _ => unreachable!(),
            };
            let right = self.parse_shift_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            left = Expr::Binary {
                left: Box::new(left),
                op,
                right: Box::new(right),
                span,
            };
        }
        Ok(left)
    }

    fn parse_shift_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_range_expr()?;
        while self.check(&TokenKind::Shl) || self.check(&TokenKind::Shr) {
            let op_tok = self.advance();
            let op = if op_tok.kind == TokenKind::Shl {
                BinaryOp::Shl
            } else {
                BinaryOp::Shr
            };
            let right = self.parse_range_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            left = Expr::Binary {
                left: Box::new(left),
                op,
                right: Box::new(right),
                span,
            };
        }
        Ok(left)
    }

    fn parse_range_expr(&mut self) -> Result<Expr, ParseError> {
        let left = self.parse_additive_expr()?;
        if self.check(&TokenKind::DotDot) || self.check(&TokenKind::DotDotEq) {
            let op_tok = self.advance();
            let inclusive = op_tok.kind == TokenKind::DotDotEq;
            let right = self.parse_additive_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            Ok(Expr::Range {
                start: Box::new(left),
                end: Box::new(right),
                inclusive,
                span,
            })
        } else {
            Ok(left)
        }
    }

    fn parse_additive_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_multiplicative_expr()?;
        while self.check(&TokenKind::Plus) || self.check(&TokenKind::Minus) {
            let op_tok = self.advance();
            let op = if op_tok.kind == TokenKind::Plus {
                BinaryOp::Add
            } else {
                BinaryOp::Sub
            };
            let right = self.parse_multiplicative_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            left = Expr::Binary {
                left: Box::new(left),
                op,
                right: Box::new(right),
                span,
            };
        }
        Ok(left)
    }

    fn parse_multiplicative_expr(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_unary_expr()?;
        while matches!(
            self.peek().kind,
            TokenKind::Star | TokenKind::Slash | TokenKind::Percent
        ) {
            let op_tok = self.advance();
            let op = match op_tok.kind {
                TokenKind::Star => BinaryOp::Mul,
                TokenKind::Slash => BinaryOp::Div,
                TokenKind::Percent => BinaryOp::Mod,
                _ => unreachable!(),
            };
            let right = self.parse_unary_expr()?;
            let span = Span::new(left.span().start, right.span().end, op_tok.span.line, op_tok.span.col);
            left = Expr::Binary {
                left: Box::new(left),
                op,
                right: Box::new(right),
                span,
            };
        }
        Ok(left)
    }

    fn parse_unary_expr(&mut self) -> Result<Expr, ParseError> {
        if self.check(&TokenKind::Plus)
            || self.check(&TokenKind::Bang)
            || self.check(&TokenKind::Minus)
            || self.check(&TokenKind::Tilde)
        {
            let op_tok = self.advance();
            let op = if op_tok.kind == TokenKind::Bang {
                UnaryOp::Not
            } else if op_tok.kind == TokenKind::Plus {
                UnaryOp::Pos
            } else if op_tok.kind == TokenKind::Minus {
                UnaryOp::Neg
            } else {
                UnaryOp::BitNot
            };
            let expr = self.parse_unary_expr()?;
            let span = Span::new(op_tok.span.start, expr.span().end, op_tok.span.line, op_tok.span.col);
            Ok(Expr::Unary {
                op,
                expr: Box::new(expr),
                span,
            })
        } else {
            self.parse_postfix_expr()
        }
    }

    fn parse_postfix_expr(&mut self) -> Result<Expr, ParseError> {
        let mut expr = self.parse_primary_expr()?;

        loop {
            if self.check(&TokenKind::LParen) {
                // Function call: expr(args)
                let lparen = self.advance();
                let mut args = Vec::new();
                while !self.check(&TokenKind::RParen) && !self.check(&TokenKind::Eof) {
                    args.push(self.parse_expr()?);
                    if self.check(&TokenKind::Comma) {
                        self.advance();
                    }
                }
                let rparen = self.expect(TokenKind::RParen)?;
                let span = Span::new(expr.span().start, rparen.span.end, lparen.span.line, lparen.span.col);
                expr = Expr::Call {
                    callee: Box::new(expr),
                    args,
                    span,
                };
            } else if self.check(&TokenKind::Dot) || self.check(&TokenKind::QuestionDot) {
                let dot_tok = self.advance();
                let optional = dot_tok.kind == TokenKind::QuestionDot;
                let member_tok = self.advance();
                let member = match member_tok.kind {
                    TokenKind::Ident(id) => id,
                    _ => {
                        return Err(ParseError {
                            message: "Expected property name after '.'".into(),
                            span: member_tok.span,
                        })
                    }
                };
                let span = Span::new(expr.span().start, member_tok.span.end, dot_tok.span.line, dot_tok.span.col);
                expr = Expr::MemberAccess {
                    object: Box::new(expr),
                    member,
                    optional,
                    span,
                };
            } else if self.check(&TokenKind::LBracket) {
                self.advance();
                let index = self.parse_expr()?;
                let rbracket = self.expect(TokenKind::RBracket)?;
                let span = Span::new(expr.span().start, rbracket.span.end, expr.span().line, expr.span().col);
                expr = Expr::Index {
                    object: Box::new(expr),
                    index: Box::new(index),
                    span,
                };
            } else if self.check(&TokenKind::Question) {
                let q_tok = self.advance();
                let span = Span::new(expr.span().start, q_tok.span.end, q_tok.span.line, q_tok.span.col);
                expr = Expr::ErrorPropagate {
                    expr: Box::new(expr),
                    span,
                };
            } else {
                break;
            }
        }

        Ok(expr)
    }

    fn parse_primary_expr(&mut self) -> Result<Expr, ParseError> {
        let tok = self.advance();
        match tok.kind {
            TokenKind::Match => self.parse_match_expr(tok.span),
            TokenKind::Int(i) => Ok(Expr::Literal(Literal::Int(i), tok.span)),
            TokenKind::Float(f) => Ok(Expr::Literal(Literal::Float(f), tok.span)),
            TokenKind::True => Ok(Expr::Literal(Literal::Bool(true), tok.span)),
            TokenKind::False => Ok(Expr::Literal(Literal::Bool(false), tok.span)),
            TokenKind::Null => Ok(Expr::Literal(Literal::Null, tok.span)),
            TokenKind::Str(s) => {
                // Check if string contains interpolation e.g. "{user.name}"
                if s.contains('{') && s.contains('}') {
                    let segments = self.parse_interpolated_string_segments(&s, tok.span)?;
                    Ok(Expr::InterpolatedStr {
                        segments,
                        span: tok.span,
                    })
                } else {
                    Ok(Expr::Literal(Literal::Str(s), tok.span))
                }
            }
            TokenKind::Ident(name) => {
                if self.check(&TokenKind::ColonColon) {
                    let mut segments = vec![name];
                    while self.check(&TokenKind::ColonColon) {
                        self.advance();
                        let seg_tok = self.advance();
                        match seg_tok.kind {
                            TokenKind::Ident(id) => segments.push(id),
                            _ => {
                                return Err(ParseError {
                                    message: "Expected identifier after '::'".into(),
                                    span: seg_tok.span,
                                })
                            }
                        }
                    }
                    let end_span = self.tokens.get(self.cursor.saturating_sub(1)).map(|t| t.span).unwrap_or(tok.span);
                    let span = Span::new(tok.span.start, end_span.end, tok.span.line, tok.span.col);
                    Ok(Expr::Path { segments, span })
                } else if self.check(&TokenKind::LBrace) && self.looks_like_struct_init() {
                    self.advance(); // consume '{'
                    let mut fields = Vec::new();
                    while !self.check(&TokenKind::RBrace) && !self.check(&TokenKind::Eof) {
                        let fname_tok = self.advance();
                        let fname = match fname_tok.kind {
                            TokenKind::Ident(id) => id,
                            _ => {
                                return Err(ParseError {
                                    message: "Expected field name in struct initialization".into(),
                                    span: fname_tok.span,
                                })
                            }
                        };
                        self.expect(TokenKind::Colon)?;
                        let fval = self.parse_expr()?;
                        fields.push((fname, fval));
                        if self.check(&TokenKind::Comma) {
                            self.advance();
                        }
                    }
                    let rbrace = self.expect(TokenKind::RBrace)?;
                    let span = Span::new(tok.span.start, rbrace.span.end, tok.span.line, tok.span.col);
                    Ok(Expr::StructInit { name, fields, span })
                } else {
                    Ok(Expr::Ident(name, tok.span))
                }
            }
            TokenKind::LParen => {
                let expr = self.parse_expr()?;
                self.expect(TokenKind::RParen)?;
                Ok(expr)
            }
            TokenKind::LBracket => {
                let mut elements = Vec::new();
                while !self.check(&TokenKind::RBracket) && !self.check(&TokenKind::Eof) {
                    elements.push(self.parse_expr()?);
                    if self.check(&TokenKind::Comma) {
                        self.advance();
                    }
                }
                let rbracket = self.expect(TokenKind::RBracket)?;
                let span = Span::new(tok.span.start, rbracket.span.end, tok.span.line, tok.span.col);
                Ok(Expr::ArrayLiteral { elements, span })
            }
            TokenKind::Map => {
                self.expect(TokenKind::LBrace)?;
                let mut entries = Vec::new();
                while !self.check(&TokenKind::RBrace) && !self.check(&TokenKind::Eof) {
                    let key = self.parse_expr()?;
                    self.expect(TokenKind::Colon)?;
                    let val = self.parse_expr()?;
                    entries.push((key, val));
                    if self.check(&TokenKind::Comma) {
                        self.advance();
                    }
                }
                let rbrace = self.expect(TokenKind::RBrace)?;
                let span = Span::new(tok.span.start, rbrace.span.end, tok.span.line, tok.span.col);
                Ok(Expr::MapLiteral { entries, span })
            }
            TokenKind::LBrace => {
                let mut entries = Vec::new();
                while !self.check(&TokenKind::RBrace) && !self.check(&TokenKind::Eof) {
                    let key = self.parse_expr()?;
                    self.expect(TokenKind::Colon)?;
                    let val = self.parse_expr()?;
                    entries.push((key, val));
                    if self.check(&TokenKind::Comma) {
                        self.advance();
                    }
                }
                let rbrace = self.expect(TokenKind::RBrace)?;
                let span = Span::new(tok.span.start, rbrace.span.end, tok.span.line, tok.span.col);
                Ok(Expr::MapLiteral { entries, span })
            }
            other => Err(ParseError {
                message: format!("Unexpected expression: '{}'", other),
                span: tok.span,
            }),
        }
    }

    fn looks_like_struct_init(&self) -> bool {
        // Lookahead: next is '{', after that is ident followed by ':'
        if self.tokens.len() <= self.cursor + 2 {
            return false;
        }
        let after_lbrace = &self.tokens[self.cursor + 1];
        let after_field = &self.tokens[self.cursor + 2];
        matches!(after_lbrace.kind, TokenKind::Ident(_)) && matches!(after_field.kind, TokenKind::Colon)
    }

    fn parse_interpolated_string_segments(&self, s: &str, _span: Span) -> Result<Vec<InterpolatedSegment>, ParseError> {
        let mut segments = Vec::new();
        let mut current_lit = String::new();
        let mut chars = s.chars().peekable();

        while let Some(c) = chars.next() {
            if c == '{' {
                if !current_lit.is_empty() {
                    segments.push(InterpolatedSegment::Str(current_lit.clone()));
                    current_lit.clear();
                }
                let mut expr_str = String::new();
                let mut brace_depth = 1;
                while let Some(ec) = chars.next() {
                    if ec == '{' {
                        brace_depth += 1;
                        expr_str.push(ec);
                    } else if ec == '}' {
                        brace_depth -= 1;
                        if brace_depth == 0 {
                            break;
                        }
                        expr_str.push(ec);
                    } else {
                        expr_str.push(ec);
                    }
                }

                if expr_str.trim().is_empty() {
                    current_lit.push_str("{}");
                    continue;
                }

                // Sub-parse the expression inside {}
                let mut sub_lexer = Lexer::new(&expr_str);
                let sub_tokens = sub_lexer.tokenize_all();
                let mut sub_parser = Parser::new(sub_tokens);
                match sub_parser.parse_expr() {
                    Ok(sub_expr) => {
                        segments.push(InterpolatedSegment::Expr(sub_expr));
                    }
                    Err(_) => {
                        // Fallback to literal text when not a valid expression
                        current_lit.push('{');
                        current_lit.push_str(&expr_str);
                        current_lit.push('}');
                    }
                }
            } else {
                current_lit.push(c);
            }
        }

        if !current_lit.is_empty() {
            segments.push(InterpolatedSegment::Str(current_lit));
        }

        Ok(segments)
    }

    fn parse_type_expr(&mut self) -> Result<TypeExpr, ParseError> {
        let tok = self.advance();
        match tok.kind {
            TokenKind::Ident(name) => {
                if name == "Result" && self.check(&TokenKind::Less) {
                    self.advance(); // consume '<'
                    let ok_type = self.parse_type_expr()?;
                    self.expect(TokenKind::Comma)?;
                    let err_type = self.parse_type_expr()?;
                    let close_tok = self.expect(TokenKind::Greater)?;
                    Ok(TypeExpr::Result {
                        ok: Box::new(ok_type),
                        err: Box::new(err_type),
                        span: Span::new(tok.span.start, close_tok.span.end, tok.span.line, tok.span.col),
                    })
                } else if name == "Map" && self.check(&TokenKind::Less) {
                    self.advance();
                    let key_ty = self.parse_type_expr()?;
                    self.expect(TokenKind::Comma)?;
                    let val_ty = self.parse_type_expr()?;
                    let close_tok = self.expect(TokenKind::Greater)?;
                    Ok(TypeExpr::Map {
                        key: Box::new(key_ty),
                        val: Box::new(val_ty),
                        span: Span::new(tok.span.start, close_tok.span.end, tok.span.line, tok.span.col),
                    })
                } else {
                    Ok(TypeExpr::Named(name, tok.span))
                }
            }
            TokenKind::Map => {
                if self.check(&TokenKind::LBracket) {
                    self.advance();
                    let key_ty = self.parse_type_expr()?;
                    self.expect(TokenKind::RBracket)?;
                    let val_ty = self.parse_type_expr()?;
                    let span = Span::new(tok.span.start, val_ty.span().end, tok.span.line, tok.span.col);
                    Ok(TypeExpr::Map {
                        key: Box::new(key_ty),
                        val: Box::new(val_ty),
                        span,
                    })
                } else if self.check(&TokenKind::Less) {
                    self.advance();
                    let key_ty = self.parse_type_expr()?;
                    self.expect(TokenKind::Comma)?;
                    let val_ty = self.parse_type_expr()?;
                    let close_tok = self.expect(TokenKind::Greater)?;
                    let span = Span::new(tok.span.start, close_tok.span.end, tok.span.line, tok.span.col);
                    Ok(TypeExpr::Map {
                        key: Box::new(key_ty),
                        val: Box::new(val_ty),
                        span,
                    })
                } else {
                    Ok(TypeExpr::Named("map".into(), tok.span))
                }
            }
            TokenKind::Void => Ok(TypeExpr::Named("void".into(), tok.span)),
            TokenKind::LBracket => {
                let inner = self.parse_type_expr()?;
                let rbracket = self.expect(TokenKind::RBracket)?;
                Ok(TypeExpr::Array(
                    Box::new(inner),
                    Span::new(tok.span.start, rbracket.span.end, tok.span.line, tok.span.col),
                ))
            }
            other => Err(ParseError {
                message: format!("Expected type, found '{}'", other),
                span: tok.span,
            }),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_prototype_snippet() {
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

        let res = Parser::from_source(src);
        assert!(res.is_ok(), "Failed to parse prototype snippet: {:?}", res.err());
        let program = res.unwrap();
        assert_eq!(program.declarations.len(), 4);
    }

    #[test]
    fn test_parse_enum_match_extern() {
        let src = r#"
        extern "C" "kernel32.dll" fn Beep(freq: i32, dur: i32) -> i32;

        enum IrOp {
            LoadConst(str, i32),
            Halt,
        }

        fn evaluate(op: IrOp) {
            match op {
                IrOp::LoadConst(reg, val) => {
                    print("Reg: {reg}")
                }
                IrOp::Halt => {
                    print("Halted")
                }
                _ => print("Other")
            }
        }
        "#;

        let res = Parser::from_source(src);
        assert!(res.is_ok(), "Failed to parse enum, match and extern: {:?}", res.err());
        let program = res.unwrap();
        assert_eq!(program.declarations.len(), 3);
    }

    #[test]
    fn test_parse_export_functions() {
        let src = r#"
        @export
        fn add(a: i32, b: i32) -> i32 => a + b

        export fn multiply(a: i32, b: i32) -> i32 {
            return a * b
        }
        "#;

        let res = Parser::from_source(src);
        assert!(res.is_ok(), "Failed to parse export functions: {:?}", res.err());
        let program = res.unwrap();
        assert_eq!(program.declarations.len(), 2);
        if let TopLevelDecl::Fn(f1) = &program.declarations[0] {
            assert!(f1.is_export);
            assert_eq!(f1.name, "add");
        } else {
            panic!("Expected FnDecl");
        }
        if let TopLevelDecl::Fn(f2) = &program.declarations[1] {
            assert!(f2.is_export);
            assert_eq!(f2.name, "multiply");
        } else {
            panic!("Expected FnDecl");
        }
    }
}
