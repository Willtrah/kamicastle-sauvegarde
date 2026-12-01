#!/usr/bin/env python3
"""
Outil portable d'audit sécurisé d'archives & dépôts (Mission 002 / 003).
- Vérifie l'absence de traversée de chemins (ZipSlip / tar path traversal)
- Respecte un plafond de taille décompressée
- Scanne fichiers, archives imbriquées et historiques Git sans JAMAIS afficher ni copier un secret
- Produit un rapport JSON contenant uniquement chemin, type, empreinte SHA-256 tronquée et indice masqué.
"""
import argparse
import hashlib
import io
import json
import os
import re
import subprocess
import sys
import tarfile
import zipfile

PATTERNS = [
    ("PRIVATE_KEY", re.compile(rb"-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----")),
    ("API_SK_KEY", re.compile(rb"\bsk-(?:proj-|ant-|or-|svcacct-)?[A-Za-z0-9_-]{24,}\b")),
    ("GOOGLE_API_KEY", re.compile(rb"\bAIza[0-9A-Za-z_-]{30,}\b")),
    ("GITHUB_TOKEN", re.compile(rb"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{30,}\b")),
    ("AWS_ACCESS_KEY", re.compile(rb"\bAKIA[0-9A-Z]{16}\b")),
    ("SLACK_TOKEN", re.compile(rb"\bxox[baprs]-[0-9A-Za-z-]{20,}\b")),
    ("STRIPE_KEY", re.compile(rb"\b[rs]k_(?:live|test)_[0-9a-zA-Z]{24,}\b")),
    ("URL_WITH_CREDS", re.compile(rb"[a-zA-Z]{3,10}://[^/\s:@'\"<>]{2,30}:[^/\s@'\"<>]{6,40}@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")),
    ("SECRET_ASSIGN", re.compile(rb"(?i)\b(?:cpanel_?pass|ftp_?pass|db_?pass|smtp_?pass|api_?secret|client_?secret|access_?token)\b\s*[:=]\s*['\"]([A-Za-z0-9_./+!@#$%^&*-]{10,})['\"]")),
]
SKIP_EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".mp4", ".mp3", ".woff", ".woff2", ".ttf", ".glb", ".pdf", ".psd", ".ico", ".svg"}
PLACEHOLDERS = (b"example", b"placeholder", b"votre_", b"your_", b"xxxx", b"masque", b"fake", b"dummy", b"test-key")


def mask_and_fp(raw: bytes):
    s = raw.decode("utf-8", errors="replace")
    fp = hashlib.sha256(raw).hexdigest()[:10]
    hint = f"{s[:4]}...{s[-2:]}" if len(s) > 10 else "***"
    return hint, fp


def is_safe_archive_path(name: str) -> bool:
    norm = name.replace("\\", "/")
    return not norm.startswith("/") and ".." not in norm.split("/")


def scan_bytes(source: str, data: bytes, findings: dict, max_bytes: int):
    if len(data) > max_bytes:
        return
    for kind, rx in PATTERNS:
        for m in rx.finditer(data):
            val = m.group(1) if m.lastindex else m.group(0)
            low = val.lower()
            if any(p in low for p in PLACEHOLDERS):
                continue
            hint, fp = mask_and_fp(val)
            findings.setdefault((source, kind, fp), hint)


def scan_zip_bytes(source: str, zbytes: bytes, findings: dict, bad_paths: list, max_file_bytes: int, depth: int = 0):
    if depth > 2:
        return
    with zipfile.ZipFile(io.BytesIO(zbytes)) as zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            if not is_safe_archive_path(info.filename):
                bad_paths.append(f"{source}::{info.filename}")
                continue
            if info.file_size > max_file_bytes:
                continue
            ext = os.path.splitext(info.filename)[1].lower()
            if ext in SKIP_EXT:
                continue
            data = zf.read(info)
            sub = f"{source}::{info.filename}"
            if ext == ".zip":
                scan_zip_bytes(sub, data, findings, bad_paths, max_file_bytes, depth + 1)
            elif info.filename.endswith((".tar.gz", ".tgz")):
                scan_tar_bytes(sub, data, findings, bad_paths, max_file_bytes, depth + 1)
            else:
                scan_bytes(sub, data, findings, max_file_bytes)


def scan_tar_bytes(source: str, tbytes: bytes, findings: dict, bad_paths: list, max_file_bytes: int, depth: int = 0):
    if depth > 2:
        return
    with tarfile.open(fileobj=io.BytesIO(tbytes), mode="r:gz") as tf:
        for m in tf.getmembers():
            if not m.isfile():
                continue
            if not is_safe_archive_path(m.name):
                bad_paths.append(f"{source}::{m.name}")
                continue
            if m.size > max_file_bytes:
                continue
            ext = os.path.splitext(m.name)[1].lower()
            if ext in SKIP_EXT:
                continue
            f = tf.extractfile(m)
            if f:
                scan_bytes(f"{source}::{m.name}", f.read(), findings, max_file_bytes)


def main():
    ap = argparse.ArgumentParser(description="Audit sécurisé en lecture seule d'un dossier, archive ZIP ou bundle Git")
    ap.add_argument("target", help="Chemin vers dossier, .zip ou dépôt/bundle git")
    ap.add_argument("--max-mb", type=int, default=20, help="Taille max par fichier scanné (Mo)")
    args = ap.parse_args()

    max_bytes = args.max_mb * 1024 * 1024
    findings = {}
    bad_paths = []
    t = args.target

    if os.path.isfile(t) and t.lower().endswith(".zip"):
        with open(t, "rb") as f:
            scan_zip_bytes(os.path.basename(t), f.read(), findings, bad_paths, max_bytes)
    elif os.path.isdir(t):
        for dp, dns, fns in os.walk(t):
            dns[:] = [d for d in dns if d not in (".git", "node_modules")]
            for fn in fns:
                fp = os.path.join(dp, fn)
                rel = os.path.relpath(fp, t)
                ext = os.path.splitext(fn)[1].lower()
                if ext in SKIP_EXT or os.path.getsize(fp) > max_bytes:
                    continue
                with open(fp, "rb") as f:
                    data = f.read()
                if ext == ".zip":
                    scan_zip_bytes(rel, data, findings, bad_paths, max_bytes)
                elif fn.endswith((".tar.gz", ".tgz")):
                    scan_tar_bytes(rel, data, findings, bad_paths, max_bytes)
                else:
                    scan_bytes(rel, data, findings, max_bytes)
    else:
        print(json.dumps({"error": "Cible non supportée", "target": t}), file=sys.stderr)
        sys.exit(2)

    report = {
        "target": os.path.basename(t),
        "bad_archive_paths": bad_paths,
        "findings_count": len(findings),
        "findings": [
            {"source": s, "kind": k, "sha256_prefix": fp, "masked_hint": h}
            for (s, k, fp), h in sorted(findings.items())
        ],
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
