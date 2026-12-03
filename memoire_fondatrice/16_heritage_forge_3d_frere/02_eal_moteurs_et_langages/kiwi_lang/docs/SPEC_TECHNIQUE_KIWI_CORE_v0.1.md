# 🥝 KIWI LANG — Cahier des Charges Technique v0.1
## Spécification Formelle du Langage Kiwi Core & Architecture Rust

> **Statut :** Document de conception v0.1 (historique, non normatif)  
> **Auteurs :** Kiwi Core Language Team  
> **Cible de conception :** Syntaxe hybride, compilation native et capacités d'interopérabilité étendues.

> **État réel du dépôt :** ce document décrit aussi des objectifs qui ne sont pas encore implémentés. Pour les commandes et fonctionnalités utilisables aujourd'hui, consulter `README.md` et les crates de `compiler/` et `tools/`. En particulier, les génériques, les implémentations de traits, `async/await`, une IR KIR/SSA et la compilation native restent des travaux futurs. La CLI interprète les scripts et fabrique des paquets qui embarquent son runtime.
>
> Les déclarations `trait` et `extern fn` sont refusées par le vérificateur de types; l'accès FFI disponible passe par `ffi_load`, `ffi_call` et `ffi_unload`.

---

## 1. Vision et Objectifs Techniques

Kiwi est un langage de programmation moderne conçu pour allier :
1. **L'élégance et l'expressivité** des langages modernes (Luau, Rust, Swift).
2. **La performance native** par compilation machine sans runtime lourd.
3. **Une architecture native pour la métaprogrammation et l'obfuscation** multi-cibles (Luau, Lua, JS/TS, WASM).

Le compilateur de référence est développé en **Rust**, structuré en workspace modulaire pour permettre une extensibilité maximale.

---

## 2. Modèle Lexical (Lexing & Tokens)

### 2.1 Espaces blancs et commentaires
- Espaces, tabulations et retours à la ligne sont des séparateurs (`\s`, `\t`, `\r`, `\n`).
- **Commentaires sur une ligne :** `// commentaire jusqu'à fin de ligne`
- **Commentaires multi-lignes :** `/* bloc de commentaire */` (avec support d'imbrication)

### 2.2 Mots-clés réservés
```text
using      by         as         fn         struct     enum       trait
let        var        const      if         else       while      for
in         repeat     return     match      defer      async      await
true       false      null       void
```

### 2.3 Opérateurs et Ponctuation
- **Affectation & Déclaration :**
  - `:=` : Déclaration rapide de variable immuable avec inférence de type.
  - `=`  : Affectation à une variable mutable existante.
  - `+=`, `-=`, `*=`, `/=`, `%=` : Affectations combinées.
- **Fonctions & Pipelines :**
  - `=>` : Définition de fonction courte (expression lambda/inline).
  - `->` : Définition de type de retour.
  - `|>` : Opérateur Pipeline (`x |> f(a)` équivaut syntaxiquement à `f(x, a)`).
- **Gestion d'Erreur & Navigation Optionnelle :**
  - `?`  : Propagation d'erreur (early-return si `Error`).
  - `??` : Coalescence nulle / valeur de secours (`val ?? fallback`).
  - `?.` : Accès membre optionnel conditionné par non-nullité.
- **Intervalles (Ranges) :**
  - `..`  : Intervalle demi-ouvert exclusif (`a..b` = $[a, b[$).
  - `..=` : Intervalle fermé inclusif (`a..=b` = $[a, b]$).
- **Arithmétique & Logique :**
  - `+`, `-`, `*`, `/`, `%`
  - `==`, `!=`, `<`, `<=`, `>`, `>=`
  - `&&`, `||`, `!`
- **Délimiteurs :**
  - `(`, `)`, `{`, `}`, `[`, `]`, `:`, `;`, `,`, `.`, `::`
- **Annotations du Compilateur :**
  - `@inline`, `@parallel`, `@pure`, `@track`

### 2.4 Littéraux & Interpolation de Chaînes
- **Entiers décimaux :** `0`, `42`, `4096`, `1_000_000`
- **Entiers hexadécimaux :** `0x1A3F`, `0xFF`
- **Flottants :** `3.14159`, `0.5`, `1.0e-4`
- **Booléens :** `true`, `false`
- **Chaînes de caractères & Interpolation :**
  - Délimitées par `"` : `"Hello, {user.name}!"` ou `"Index: {i + 1}"`.
  - Séquences d'échappement : `\n`, `\t`, `\r`, `\\`, `\"`, `\{`.
  - Toute expression `{expr}` imbriquée dans un littéral chaîne est résolue et convertie en chaîne à l'évaluation.

---

## 3. Grammaire EBNF Officielle de Kiwi Core

```ebnf
Program        ::= TopLevelDecl* EOF ;

TopLevelDecl   ::= UsingDecl
                 | StructDecl
                 | EnumDecl
                 | TraitDecl
                 | FnDecl
                 | ConstDecl
                 | Statement ;

UsingDecl      ::= "using" StringLiteral ( "by" "using" ImportItems | "as" Identifier )? ;
ImportItems    ::= "*" | ImportItem ( "," ImportItem )* ;
ImportItem     ::= Identifier ( "as" Identifier )? ;

StructDecl     ::= "struct" Identifier "{" ( StructField ( ( "," | ";" | NL ) StructField )* )? "}" ;
StructField    ::= Identifier ":" TypeExpr ;

EnumDecl       ::= "enum" Identifier "{" ( EnumVariant ( "," EnumVariant )* )? "}" ;
EnumVariant    ::= Identifier ( "(" ( TypeExpr ( "," TypeExpr )* )? ")" )? ;

TraitDecl      ::= "trait" Identifier "{" TraitMember* "}" ;
TraitMember    ::= "fn" Identifier "(" ParamList? ")" ( "->" TypeExpr )? ( ";" | Block ) ;

FnDecl         ::= ( Annotation )* "fn" Identifier ( "<" GenericParams ">" )? 
                   "(" ParamList? ")" ( "->" TypeExpr )? ( Block | "=>" Expr ) ;

GenericParams  ::= Identifier ( "," Identifier )* ;
ParamList      ::= Param ( "," Param )* ;
Param          ::= Identifier ":" TypeExpr ;

TypeExpr       ::= NamedType
                 | ArrayType
                 | ResultType ;
NamedType      ::= Identifier ( "<" TypeExpr ( "," TypeExpr )* ">" )? ;
ArrayType      ::= "[" TypeExpr "]" ;
ResultType     ::= "Result" "<" TypeExpr "," TypeExpr ">" ;

Block          ::= "{" Statement* "}" ;

Statement      ::= VarDecl
                 | AssignStmt
                 | IfStmt
                 | ForStmt
                 | WhileStmt
                 | RepeatStmt
                 | DeferStmt
                 | ReturnStmt
                 | ExprStmt ;

VarDecl        ::= Identifier ":=" Expr
                 | "let" Identifier ( ":" TypeExpr )? "=" Expr
                 | "var" Identifier ( ":" TypeExpr )? ( "=" Expr )?
                 | "const" Identifier ( ":" TypeExpr )? "=" Expr ;

AssignStmt     ::= LValue ( "=" | "+=" | "-=" | "*=" | "/=" ) Expr ;
LValue         ::= Identifier ( "." Identifier | "[" Expr "]" )* ;

IfStmt         ::= "if" Expr Block ( "else" ( IfStmt | Block ) )? ;
WhileStmt      ::= "while" Expr Block ;
ForStmt        ::= "for" Identifier "in" Expr Block ;
RepeatStmt     ::= "repeat" Expr Block ;
DeferStmt      ::= "defer" ( Expr | Block ) ;
ReturnStmt     ::= "return" Expr? ;
ExprStmt       ::= Expr ;

Expr           ::= PipelineExpr ;
PipelineExpr   ::= NullCoalesceExpr ( "|>" NullCoalesceExpr )* ;
NullCoalesceExpr ::= LogicalOrExpr ( "??" LogicalOrExpr )* ;
LogicalOrExpr  ::= LogicalAndExpr ( "||" LogicalAndExpr )* ;
LogicalAndExpr ::= EqualityExpr ( "&&" EqualityExpr )* ;
EqualityExpr   ::= RelationalExpr ( ( "==" | "!=" ) RelationalExpr )* ;
RelationalExpr ::= RangeExpr ( ( "<" | "<=" | ">" | ">=" ) RangeExpr )* ;
RangeExpr      ::= AdditiveExpr ( ( ".." | "..=" ) AdditiveExpr )? ;
AdditiveExpr   ::= MultiplicativeExpr ( ( "+" | "-" ) MultiplicativeExpr )* ;
MultiplicativeExpr ::= UnaryExpr ( ( "*" | "/" | "%" ) UnaryExpr )* ;

UnaryExpr      ::= ( "!" | "-" | "+" ) UnaryExpr 
                 | PostfixExpr ;

PostfixExpr    ::= PrimaryExpr ( CallSuffix | MemberSuffix | IndexSuffix | ErrorPropagateSuffix )* ;
CallSuffix     ::= "(" ArgumentList? ")" ;
MemberSuffix   ::= ( "." | "?." ) Identifier ;
IndexSuffix    ::= "[" Expr "]" ;
ErrorPropagateSuffix ::= "?" ;

ArgumentList   ::= Expr ( "," Expr )* ;

PrimaryExpr    ::= Identifier
                 | StructInitExpr
                 | Literal
                 | "(" Expr ")"
                 | ArrayLiteral ;

StructInitExpr ::= Identifier "{" ( StructInitField ( "," StructInitField )* )? "}" ;
StructInitField::= Identifier ":" Expr ;

Literal        ::= IntegerLiteral
                 | FloatLiteral
                 | StringLiteral
                 | BooleanLiteral
                 | "null" ;
```

---

## 4. Système de Types & Inférence Statique

### 4.1 Types Primitifs
- `i32` : Entier signé 32 bits (type par défaut pour entiers).
- `i64` : Entier signé 64 bits.
- `u8`  : Octet non signé 8 bits.
- `u64` : Entier non signé 64 bits.
- `f64` : Flottant double précision 64 bits (standard pour calculs scientifiques/3D).
- `bool`: Booléen (`true`, `false`).
- `str` : Chaîne de caractères UTF-8 immuable native.
- `void`: Type unité représentant l'absence de valeur retournée.

### 4.2 Inférence de Types
- L'assignation `name := "Kiwi"` infère le type `str` et marque la variable immuable.
- `var count = 0` infère `i32` et autorise la réassignation (`count += 1`).
- `let x: i32 = 10` permet la spécification explicite.
- Le type de retour d'une fonction sans `-> Type` est par défaut `void` ou inféré à partir de l'expression courte `=> expr`.

### 4.3 Système de Résolution d'Erreurs
- Le type `Result<T, E>` est intégré au langage.
- L'opérateur `?` vérifie si l'expression évalue en une erreur. Si oui, elle effectue un retour anticipé de cette erreur depuis la fonction courante.

---

## 5. Résolution des Modules et Importations

La signature de Kiwi pour les imports est :
```kiwi
using "std/io" by using read, write, print
using "std/math" as math
using "std/collections" by using *
using "std/crypto" by using Sha256 as Hash
```
### Règles de Résolution :
1. **Modules Standard (`std/*`) :**
   Résolus statiquement au démarrage du compilateur ou via le runtime natif.
2. **Modules d'Obfuscation & Méta (`kiwi/*`) :**
   Modules spécialisés embarqués ou distribués avec la toolchain.
3. **Modules Utilisateurs relatifs (`./utils`, `../core`) :**
   Recherche de fichiers `.kiwi` correspondants sur le système de fichiers.

---

## 6. Architecture Rust de la Toolchain Kiwi

```text
kiwi-lang/
├── Cargo.toml                  # Workspace virtuel
├── compiler/
│   ├── kiwi-lexer/             # Tokenizer et suivi des positions (Span)
│   ├── kiwi-ast/               # Arbre syntaxique abstrait (AST)
│   ├── kiwi-parser/            # Parser Pratt & descente récursive avec reprise d'erreur
│   ├── kiwi-sema/              # Table des symboles, inférence et vérification des types
│   └── kiwi-eval/              # Interpréteur et bibliothèque standard d'exécution
├── obfuscation/
│   └── kiwi-obf/               # Moteur d'obfuscation Luau / Lua / JS
├── tools/
│   ├── kiwi-cli/               # CLI : run, check, build, test, obf
│   └── kiwi-cdylib-stub/        # Exécutable d'amorçage des bibliothèques packagées
├── examples/                   # Programmes de démonstration
├── docs/                       # Spécifications et manuels
└── tests/                      # Tests d'intégration et suites de validation
```

La compilation native directe et le dossier `compiler/kiwi-ir` figurent dans les objectifs de conception, mais ne sont pas présents dans le workspace actuel.

---

## 7. Moteur d'Obfuscation AAA (`kiwi/obf`)

Le module `kiwi/obf` est un sous-système de haute volée conçu pour :
1. **Parser le Luau / Lua / JS** vers un AST sémantique propre.
2. **Construire un graphe de contrôle de flux (CFG)** et une table de portées lexicale stricte.
3. **Appliquer des passes programmables :**
   - Minification & suppression de métadonnées.
   - Renommage de variables locales avec alphabet résistant (mangling déterministe ou par seed).
   - Encodage de chaînes et aplatissement de constantes.
   - Protection du flux d'exécution (opacification de prédicats, aplatissement de contrôle).
4. **Valider le code généré** par test différentiel contre l'interpréteur de référence.

---

## 8. Programme de Validation du Prototype Initial (v0.1)

```kiwi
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
```

Le compilateur doit exécuter ce fichier avec `kiwi run` et valider les types avec `kiwi check`.
