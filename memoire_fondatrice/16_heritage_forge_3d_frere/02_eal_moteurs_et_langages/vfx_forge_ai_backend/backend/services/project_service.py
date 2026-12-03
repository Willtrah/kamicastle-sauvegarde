"""
VFX FORGE AI - SQLite Async Storage Service
Local persistence for VFX projects, built-in presets, and generation history.
"""

import os
import json
import time
import aiosqlite
from typing import List, Optional, Dict, Any
from ..schemas.vfx_schema import VFXProject
from ..ai.rule_generator import generate_procedural_vfx

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "vfx_forge.db")

PRESET_PROMPTS = [
    ("Orbe d'Énergie Anime", "Génère une attaque d'énergie violette inspirée des combats d'anime, avec une sphère lumineuse, des éclairs électriques, une explosion et une onde de choc.", "anime"),
    ("Frappe de Foudre Divine", "Éclair céleste bleu cyan qui s'abat violemment au sol avec décharges électriques, flash éblouissant et cratère d'étincelles.", "anime"),
    ("Flammes Bleues Infernales", "Explosion de flammes bleues et azur avec braises incandescentes, onde thermique et fumée tourbillonnante.", "anime"),
    ("Slash de Katana Tranchant", "Attaque au katana avec arc de slash lumineux rouge sang, traînée de vent rapide et étincelles tranchantes.", "anime"),
    ("Trou Noir / Dark Void", "Orbe d'énergie noire et violette qui aspire la matière vers le centre avec anneaux d'accrétion et distorsion spatiale.", "anime"),
    ("Aura Divine / Super Saiyan", "Aura dorée ascendante avec particules scintillantes, flash continu et émanation sacrée autour du personnage.", "anime"),
    ("Dash Cyberpunk Néon", "Traînée de vitesse ultra-rapide rose néon et cyan avec lignes de vélocité et particules numériques.", "cyberpunk"),
    ("Nova de Glace Boréale", "Explosion cristalline de glace bleu pâle avec éclats de givre tranchants, onde de gel au sol et brume polaire.", "magic"),
    ("Nuage Toxique d'Acide", "Déploiement de brume verte toxique avec bulles d'acide en ébullition et vapeur corrosive.", "stylized"),
    ("Impact Sanglant / Crimson Burst", "Impact violent de sang carmin avec éclaboussures directionnelles, onde rougeoyante et gouttelettes en apesanteur.", "anime"),
    ("Météore de Lave / Magma", "Boule de feu géante percutant le sol avec roches en fusion, onde de choc sismique et traînée de fumée noire.", "realistic"),
    ("Cercle Magique d'Invocation", "Rune ésotérique tournante au sol avec faisceau de lumière montant vers le ciel et particules scintillantes.", "magic")
]

async def init_db():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS projects (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                style TEXT NOT NULL,
                data_json TEXT NOT NULL,
                created_at REAL NOT NULL,
                updated_at REAL NOT NULL
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS presets (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT NOT NULL,
                style TEXT NOT NULL,
                data_json TEXT NOT NULL
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                prompt TEXT NOT NULL,
                project_id TEXT NOT NULL,
                created_at REAL NOT NULL
            )
        """)
        await db.commit()

        # Seed presets if empty
        async with db.execute("SELECT COUNT(*) FROM presets") as cursor:
            count = (await cursor.fetchone())[0]
            if count == 0:
                for idx, (name, prompt, style) in enumerate(PRESET_PROMPTS):
                    project = generate_procedural_vfx(prompt, style)
                    project.name = name
                    project.id = f"preset_{idx + 1}"
                    await db.execute(
                        "INSERT INTO presets (id, name, description, style, data_json) VALUES (?, ?, ?, ?, ?)",
                        (project.id, project.name, prompt, style, project.model_dump_json())
                    )
                await db.commit()

async def save_project(project: VFXProject) -> VFXProject:
    project.updated_at = time.time()
    data = project.model_dump_json()
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            INSERT INTO projects (id, name, style, data_json, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                name=excluded.name,
                style=excluded.style,
                data_json=excluded.data_json,
                updated_at=excluded.updated_at
        """, (project.id, project.name, project.style, data, project.created_at, project.updated_at))
        await db.commit()
    return project

async def get_project(project_id: str) -> Optional[VFXProject]:
    async with aiosqlite.connect(DB_PATH) as db:
        async with db.execute("SELECT data_json FROM projects WHERE id = ?", (project_id,)) as cursor:
            row = await cursor.fetchone()
            if row:
                return VFXProject.model_validate_json(row[0])
        # Also check presets
        async with db.execute("SELECT data_json FROM presets WHERE id = ?", (project_id,)) as cursor:
            row = await cursor.fetchone()
            if row:
                return VFXProject.model_validate_json(row[0])
    return None

async def list_presets() -> List[Dict[str, Any]]:
    async with aiosqlite.connect(DB_PATH) as db:
        async with db.execute("SELECT id, name, description, style, data_json FROM presets ORDER BY id") as cursor:
            rows = await cursor.fetchall()
            return [
                {
                    "id": r[0],
                    "name": r[1],
                    "description": r[2],
                    "style": r[3],
                    "project": json.loads(r[4])
                }
                for r in rows
            ]

async def log_history(prompt: str, project_id: str):
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            "INSERT INTO history (prompt, project_id, created_at) VALUES (?, ?, ?)",
            (prompt, project_id, time.time())
        )
        await db.commit()
