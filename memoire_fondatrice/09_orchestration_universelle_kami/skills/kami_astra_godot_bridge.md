---
name: kami-astra-godot-bridge
description: Architecture et passerelle double moteur WebGL Three.js / Godot 4.x pour les avatars, les scènes 3D et les contrôleurs de mouvement.
---

# 🎮 Skill : Passerelle Double Moteur WebGL & Godot 4.x (Astra)

## 1. Principes d'Interopérabilité
- **Modèle Unique Partagé** : Les avatars (`character.glb`, `hirondelle.glb`) sont exportés au standard GLTF/GLB compatible à la fois avec Three.js (Web) et Godot 4.x.
- **Parité des Contrôles** :
  - Sur Web : Virtual Touch Joystick (`#zem`) sur mobile, ZQSD/WASD + Shift sur Desktop.
  - Sur Godot : `CharacterBody3D` avec `SpringArm3D`, capture de souris, mouvements fluides avec accélération et friction.

## 2. Structure du Contrôleur Godot (`player.gd`)
```gdscript
extends CharacterBody3D

@export var walk_speed: float = 2.5
@export var run_speed: float = 5.5
@export var gravity: float = 9.8

@onready var clips: AnimationPlayer = $VisualModel/AnimationPlayer
var allure: StringName

func changer_allure(nom: StringName) -> void:
    if allure != nom:
        allure = nom
        clips.play(nom, 0.16)
```
