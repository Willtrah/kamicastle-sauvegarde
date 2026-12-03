import json
import math
import pathlib
import sys


def validate(source):
    required_joints = ("Torso", "Head", "Right Arm", "Left Arm", "Right Leg", "Left Leg")
    if source.get("rigType") != "R6":
        raise ValueError("Only R6 animation sources are supported")
    if source.get("fps") != 60:
        raise ValueError("Expected a 60 FPS Blender source")
    duration = float(source.get("duration", 0))
    if abs(duration - 20.0) > 1e-6:
        raise ValueError("Expected a 20-second animation")
    poses = source.get("poses") or []
    if len(poses) < 2:
        raise ValueError("Animation needs at least two poses")
    previous = -math.inf
    for index, pose in enumerate(poses):
        time = float(pose["time"])
        if time <= previous:
            raise ValueError(f"Pose times must increase strictly (index {index})")
        previous = time
        for field in ("root_pos", "root_rot", *required_joints, "Sword"):
            values = pose.get(field)
            if not isinstance(values, list) or len(values) != 3:
                raise ValueError(f"Pose {index} has invalid {field}")
            if not all(math.isfinite(float(value)) for value in values):
                raise ValueError(f"Pose {index} has non-finite {field}")
    if abs(float(poses[0]["time"])) > 1e-6 or abs(float(poses[-1]["time"]) - duration) > 1e-6:
        raise ValueError("Animation must start at 0 and end at its duration")
    return poses


def vec(values):
    return ", ".join(f"{float(value):.5f}" for value in values)


def build_luau(source):
    poses = validate(source)
    name = source["name"].replace("\\", "\\\\").replace('"', '\\"')
    lines = [
        "-- Generated from Blender by blender_anim_to_luau.py",
        "-- Source: 20 seconds, 60 FPS, R6, 45 authored key poses",
        f'local existing = workspace:FindFirstChild("{name}")',
        "if existing then existing:Destroy() end",
        "",
        'local kfs = Instance.new("KeyframeSequence")',
        f'kfs.Name = "{name}"',
        "kfs.Loop = false",
        "kfs.Priority = Enum.AnimationPriority.Action",
        'kfs:SetAttribute("RigType", "R6")',
        'kfs:SetAttribute("SourceFPS", 60)',
        'kfs:SetAttribute("Duration", 20)',
        'kfs:SetAttribute("Generator", "Blender Python")',
        "",
        "local R6_BASIS = {",
        '    ["Torso"] = CFrame.new(0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 1, 0),',
        '    ["Head"] = CFrame.new(0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 1, 0),',
        '    ["Right Arm"] = CFrame.new(0, 0, 0, 0, 0, 1, 0, 1, 0, -1, 0, 0),',
        '    ["Left Arm"] = CFrame.new(0, 0, 0, 0, 0, -1, 0, 1, 0, 1, 0, 0),',
        '    ["Right Leg"] = CFrame.new(0, 0, 0, 0, 0, 1, 0, 1, 0, -1, 0, 0),',
        '    ["Left Leg"] = CFrame.new(0, 0, 0, 0, 0, -1, 0, 1, 0, 1, 0, 0),',
        "}",
        "",
        "local function motorTransform(jointName, px, py, pz, rx, ry, rz)",
        "    local desired = CFrame.new(px, py, pz) * CFrame.Angles(math.rad(rx), math.rad(ry), math.rad(rz))",
        "    local basis = R6_BASIS[jointName]",
        "    if basis then return basis:Inverse() * desired * basis end",
        "    return desired",
        "end",
        "",
        "local function pose(name, parent, px, py, pz, rx, ry, rz)",
        '    local value = Instance.new("Pose")',
        "    value.Name = name",
        "    value.Weight = 1",
        "    value.EasingStyle = Enum.PoseEasingStyle.Cubic",
        "    value.EasingDirection = Enum.PoseEasingDirection.InOut",
        "    value.CFrame = motorTransform(name, px, py, pz, rx, ry, rz)",
        "    value.Parent = parent",
        "    return value",
        "end",
        "",
    ]

    for index, key in enumerate(poses, start=1):
        root_pos = key["root_pos"]
        root_rot = key["root_rot"]
        # Blender uses Z as the vertical spin axis. Roblox uses Y.
        converted_root_rot = [root_rot[0], root_rot[2], root_rot[1]]
        lines.extend([
            f'local kf_{index} = Instance.new("Keyframe")',
            f"kf_{index}.Time = {float(key['time']):.5f}",
            f"kf_{index}.Parent = kfs",
            f'local root_{index} = pose("HumanoidRootPart", kf_{index}, {vec(root_pos)}, {vec(converted_root_rot)})',
            f'local torso_{index} = pose("Torso", root_{index}, 0, 0, 0, {vec(key["Torso"])})',
            f'pose("Head", torso_{index}, 0, 0, 0, {vec(key["Head"])})',
            f'local right_arm_{index} = pose("Right Arm", torso_{index}, 0, 0, 0, {vec(key["Right Arm"])})',
            f'pose("Handle", right_arm_{index}, 0, 0, 0, {vec(key["Sword"])})',
            f'pose("Left Arm", torso_{index}, 0, 0, 0, {vec(key["Left Arm"])})',
            f'pose("Right Leg", torso_{index}, 0, 0, 0, {vec(key["Right Leg"])})',
            f'pose("Left Leg", torso_{index}, 0, 0, 0, {vec(key["Left Leg"])})',
            "",
        ])

    lines.extend([
        "kfs.Parent = workspace",
        f'print("[Blender R6] {name} créée : 20s, 60 FPS source, {len(poses)} poses clés")',
    ])
    return "\n".join(lines) + "\n"


def main():
    if len(sys.argv) != 3:
        raise SystemExit("Usage: python blender_anim_to_luau.py <source.json> <output.lua>")
    source_path = pathlib.Path(sys.argv[1])
    output_path = pathlib.Path(sys.argv[2])
    source = json.loads(source_path.read_text(encoding="utf-8"))
    luau = build_luau(source)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(luau, encoding="utf-8")
    print(json.dumps({
        "ok": True,
        "input": str(source_path),
        "output": str(output_path),
        "bytes": len(luau.encode("utf-8")),
        "keyframes": len(source["poses"]),
        "duration": source["duration"],
        "fps": source["fps"],
    }, indent=2))


if __name__ == "__main__":
    main()
