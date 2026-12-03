"""
VFX FORGE AI - Texture Catalog & Roblox Asset ID Mappings
Maps procedural effect textures to high quality transparent Roblox asset IDs and data URLs.
"""

from typing import Dict, Any

ROBLOX_TEXTURE_CATALOG: Dict[str, Dict[str, Any]] = {
    'glow_circle': {
        'name': 'Cercle Lumineux Doux',
        'roblox_asset_id': 'rbxassetid://241594419',
        'category': 'energy',
        'description': 'Sphère d\'énergie radiale avec dégradé doux vers la transparence.'
    },
    'spark': {
        'name': 'Étincelle Électrique / Impact',
        'roblox_asset_id': 'rbxassetid://6034444584',
        'category': 'impact',
        'description': 'Étincelle fine et brillante avec point chaud central.'
    },
    'smoke': {
        'name': 'Nuage de Fumée Volumétrique',
        'roblox_asset_id': 'rbxassetid://243664672',
        'category': 'dissipation',
        'description': 'Volutes de fumée organiques et douces.'
    },
    'fire': {
        'name': 'Langue de Feu Stylisée',
        'roblox_asset_id': 'rbxassetid://258129598',
        'category': 'elemental',
        'description': 'Flamme stylisée avec micro-détails de braise.'
    },
    'lightning': {
        'name': 'Segment de Foudre Plasma',
        'roblox_asset_id': 'rbxassetid://445887714',
        'category': 'elemental',
        'description': 'Décharge électrique en zigzag avec halo lumineux.'
    },
    'magic_rune': {
        'name': 'Rune Circulaire Magique',
        'roblox_asset_id': 'rbxassetid://497042502',
        'category': 'magic',
        'description': 'Sceau occulte géométrique avec motifs ésotériques.'
    },
    'slash_arc': {
        'name': 'Arc Tranchant Anime Slash',
        'roblox_asset_id': 'rbxassetid://6842795804',
        'category': 'combat',
        'description': 'Traînée incurvée rapide pour katana ou épée.'
    },
    'star': {
        'name': 'Étoile / Éclat à 4 Branches',
        'roblox_asset_id': 'rbxassetid://258128463',
        'category': 'impact',
        'description': 'Reflet d\'éclat lumineux à 4 pointes (lens flare).'
    }
}

def get_texture_meta(texture_type: str) -> Dict[str, Any]:
    return ROBLOX_TEXTURE_CATALOG.get(texture_type, ROBLOX_TEXTURE_CATALOG['glow_circle'])
