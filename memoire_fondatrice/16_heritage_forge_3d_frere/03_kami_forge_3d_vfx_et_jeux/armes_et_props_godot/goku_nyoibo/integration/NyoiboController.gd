extends Node3D
class_name NyoiboController

## Runtime controller for Goku's Nyoibo (Power Pole) in Godot 4.
## Drives non-uniform magical extension via Skeleton3D bone poses,
## preserves diameter & cap proportions, updates CollisionShape3D, and toggles VFX.

@export var skeleton: Skeleton3D
@export var hitbox_shape: CollisionShape3D
@export var vfx_node: Node3D

@export var base_length: float = 1.45
@export var pole_radius: float = 0.016
@export var max_extension: float = 15.0
@export var extend_speed: float = 25.0
@export var retract_speed: float = 35.0

var target_top_ext: float = 0.0
var target_bot_ext: float = 0.0
var current_top_ext: float = 0.0
var current_bot_ext: float = 0.0

var _idx_top: int = -1
var _idx_bot: int = -1

func _ready() -> void:
	if skeleton:
		_idx_top = skeleton.find_bone("Tip_Top")
		_idx_bot = skeleton.find_bone("Tip_Bottom")

func _process(delta: float) -> void:
	var spd_top := extend_speed if target_top_ext > current_top_ext else retract_speed
	var spd_bot := extend_speed if target_bot_ext > current_bot_ext else retract_speed

	current_top_ext = move_toward(current_top_ext, target_top_ext, spd_top * delta)
	current_bot_ext = move_toward(current_bot_ext, target_bot_ext, spd_bot * delta)

	if skeleton and _idx_top != -1:
		skeleton.set_bone_pose_position(_idx_top, Vector3(0.0, current_top_ext, 0.0))
	if skeleton and _idx_bot != -1:
		skeleton.set_bone_pose_position(_idx_bot, Vector3(0.0, current_bot_ext, 0.0))

	_update_hitbox()

func extend_instant(top_ext: float, bot_ext: float = 0.0) -> void:
	target_top_ext = clamp(top_ext, 0.0, max_extension)
	target_bot_ext = clamp(bot_ext, 0.0, max_extension)
	current_top_ext = target_top_ext
	current_bot_ext = target_bot_ext

func retract_all() -> void:
	target_top_ext = 0.0
	target_bot_ext = 0.0

func set_vfx_active(active: bool) -> void:
	if vfx_node:
		vfx_node.visible = active

func _update_hitbox() -> void:
	if hitbox_shape and hitbox_shape.shape is CapsuleShape3D:
		var cap := hitbox_shape.shape as CapsuleShape3D
		cap.height = base_length + current_top_ext + current_bot_ext
		cap.radius = pole_radius
		hitbox_shape.position = Vector3(0.0, (current_top_ext - current_bot_ext) * 0.5, 0.0)
