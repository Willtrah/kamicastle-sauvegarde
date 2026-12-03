"""
VFX FORGE AI - FastAPI Backend Server
Main entry point orchestrating AI generation, validation, Roblox exports, and project persistence.
"""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Body, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse

from .schemas.vfx_schema import (
    VFXProject, AIRequest, AIModifyRequest, ExportRequest
)
from .ai.ollama_client import generate_vfx_with_ai, modify_vfx_with_ai
from .ai.json_validator import validate_and_repair_vfx
from .exporters.rbxmx_exporter import export_to_rbxmx
from .exporters.luau_exporter import export_to_luau
from .exporters.texture_exporter import ROBLOX_TEXTURE_CATALOG
from .services.project_service import (
    init_db, save_project, get_project, list_presets, log_history
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database and presets
    await init_db()
    yield

app = FastAPI(
    title="VFX Forge AI Backend",
    version="1.0.0",
    description="Studio IA de génération et d'export de VFX pour Roblox Studio",
    lifespan=lifespan
)

# Enable CORS for frontend Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
async def health_check():
    return {
        "status": "online",
        "service": "VFX Forge AI",
        "version": "1.0.0"
    }

@app.post("/api/vfx/generate", response_model=VFXProject)
async def generate_vfx(request: AIRequest):
    """Generates a complete multi-layered VFX from prompt."""
    if not request.prompt or not request.prompt.strip():
        raise HTTPException(status_code=400, detail="Le prompt ne peut pas être vide.")
    
    project = await generate_vfx_with_ai(request)
    await save_project(project)
    await log_history(request.prompt, project.id)
    return project

@app.post("/api/vfx/modify", response_model=VFXProject)
async def modify_vfx(request: AIModifyRequest):
    """Applies iterative differential instructions to an existing VFX."""
    if not request.instruction or not request.instruction.strip():
        raise HTTPException(status_code=400, detail="L'instruction de modification ne peut pas être vide.")
    
    updated_project = await modify_vfx_with_ai(request)
    await save_project(updated_project)
    await log_history(f"[Modif] {request.instruction}", updated_project.id)
    return updated_project

@app.post("/api/vfx/validate")
async def validate_vfx(data: dict = Body(...)):
    """Validates and repairs raw JSON configuration."""
    is_valid, repaired, msg = validate_and_repair_vfx(data)
    if not is_valid or not repaired:
        raise HTTPException(status_code=422, detail=msg)
    return {
        "valid": True,
        "message": msg,
        "project": repaired
    }

@app.post("/api/vfx/export/rbxmx")
async def export_rbxmx(project: VFXProject):
    """Generates and returns Roblox XML Model (.rbxmx) content."""
    xml_content = export_to_rbxmx(project)
    filename = f"{project.name.replace(' ', '_')}.rbxmx"
    return Response(
        content=xml_content,
        media_type="application/xml",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )

@app.post("/api/vfx/export/luau", response_class=PlainTextResponse)
async def export_luau_script(project: VFXProject):
    """Generates and returns ready-to-run Roblox Luau module script."""
    luau_script = export_to_luau(project)
    return luau_script

@app.get("/api/presets")
async def get_presets():
    """Lists preconfigured VFX templates across anime, magic, fire, etc."""
    return await list_presets()

@app.get("/api/textures")
async def get_textures():
    """Returns texture catalog and Roblox asset IDs."""
    return ROBLOX_TEXTURE_CATALOG

@app.post("/api/projects", response_model=VFXProject)
async def save_user_project(project: VFXProject):
    """Saves user project in SQLite database."""
    return await save_project(project)

@app.get("/api/projects/{project_id}", response_model=VFXProject)
async def load_user_project(project_id: str):
    """Loads a project by ID."""
    proj = await get_project(project_id)
    if not proj:
        raise HTTPException(status_code=404, detail="Projet introuvable.")
    return proj

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
