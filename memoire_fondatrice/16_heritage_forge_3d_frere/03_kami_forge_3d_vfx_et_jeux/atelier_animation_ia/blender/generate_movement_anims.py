"""Generate 60 FPS R6 Advanced Movement animations (Blender-style procedural keyframes + Luau importer)."""
import json
import math
from pathlib import Path

FPS = 60
OUT_LUA = Path(r"c:\Users\jawad\Documents\3D\AnimeMovement\movement_anims_import.lua")


def lerp(a, b, t):
    return a + (b - a) * t


def smoothstep(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)


def sample_anim(keyframes):
    """Interpolate keyframes [{t, bones:{name:[x,y,z,rx,ry,rz]}}] at 60 FPS."""
    dur = keyframes[-1]["t"]
    n_frames = max(2, int(round(dur * FPS)) + 1)
    bone_names = ["Torso", "Head", "Right Arm", "Left Arm", "Right Leg", "Left Leg"]
    out = []
    for fi in range(n_frames):
        t = min(dur, fi / FPS)
        k0, k1 = keyframes[0], keyframes[-1]
        for idx in range(len(keyframes) - 1):
            if keyframes[idx]["t"] <= t <= keyframes[idx + 1]["t"]:
                k0, k1 = keyframes[idx], keyframes[idx + 1]
                break
        span = max(1e-5, k1["t"] - k0["t"])
        u = smoothstep((t - k0["t"]) / span)
        frame_bones = {}
        for b in bone_names:
            v0 = k0["bones"].get(b, [0, 0, 0, 0, 0, 0])
            v1 = k1["bones"].get(b, [0, 0, 0, 0, 0, 0])
            frame_bones[b] = [round(lerp(v0[c], v1[c], u), 3) for c in range(6)]
        out.append({"t": round(t, 4), "bones": frame_bones})
    return out


ANIMS = {
    "AnimeDashLeft": [
        {"t": 0.0, "bones": {"Torso": [0, 0, 0, 0, 0, 0]}},
        {"t": 0.05, "bones": {"Torso": [0, -0.25, 0, -6, 18, 22], "Right Arm": [0, 0, 0, 20, 0, 35], "Left Arm": [0, 0, 0, -15, 0, -40], "Right Leg": [0, 0, 0, 25, 0, 18], "Left Leg": [0, 0, 0, -25, 0, -14]}},
        {"t": 0.16, "bones": {"Torso": [0, -0.18, 0, -4, 14, 18], "Right Arm": [0, 0, 0, 16, 0, 30], "Left Arm": [0, 0, 0, -12, 0, -34], "Right Leg": [0, 0, 0, 20, 0, 14], "Left Leg": [0, 0, 0, -20, 0, -10]}},
        {"t": 0.25, "bones": {"Torso": [0, 0, 0, 0, 0, 0]}},
    ],
    "AnimeDashRight": [
        {"t": 0.0, "bones": {"Torso": [0, 0, 0, 0, 0, 0]}},
        {"t": 0.05, "bones": {"Torso": [0, -0.25, 0, -6, -18, -22], "Right Arm": [0, 0, 0, -15, 0, 40], "Left Arm": [0, 0, 0, 20, 0, -35], "Right Leg": [0, 0, 0, -25, 0, 14], "Left Leg": [0, 0, 0, 25, 0, -18]}},
        {"t": 0.16, "bones": {"Torso": [0, -0.18, 0, -4, -14, -18], "Right Arm": [0, 0, 0, -12, 0, 34], "Left Arm": [0, 0, 0, 16, 0, -30], "Right Leg": [0, 0, 0, -20, 0, 10], "Left Leg": [0, 0, 0, 20, 0, -14]}},
        {"t": 0.25, "bones": {"Torso": [0, 0, 0, 0, 0, 0]}},
    ],
    "AnimeGroundBounce": [
        {"t": 0.0, "bones": {"Torso": [0, -0.6, 0, -35, 0, 0], "Head": [0, 0, 0, 20, 0, 0], "Right Arm": [0, 0, 0, -45, 0, 40], "Left Arm": [0, 0, 0, -45, 0, -40], "Right Leg": [0, 0, 0, 35, 0, 10], "Left Leg": [0, 0, 0, 35, 0, -10]}},
        {"t": 0.12, "bones": {"Torso": [0, 0.35, 0, 18, 0, 0], "Head": [0, 0, 0, -12, 0, 0], "Right Arm": [0, 0, 0, 55, 0, 28], "Left Arm": [0, 0, 0, 55, 0, -28], "Right Leg": [0, 0, 0, -28, 0, 6], "Left Leg": [0, 0, 0, -28, 0, -6]}},
        {"t": 0.40, "bones": {"Torso": [0, 0, 0, 0, 0, 0]}},
    ],
    "AnimeWallBounce": [
        {"t": 0.0, "bones": {"Torso": [0, 0, 0.2, 22, 0, 0], "Head": [0, 0, 0, -15, 0, 0], "Right Arm": [0, 0, 0, 65, -20, 25], "Left Arm": [0, 0, 0, 65, 20, -25], "Right Leg": [0, 0, 0, 42, 0, 8], "Left Leg": [0, 0, 0, 25, 0, -8]}},
        {"t": 0.14, "bones": {"Torso": [0, 0.1, -0.25, -24, 0, 0], "Head": [0, 0, 0, 12, 0, 0], "Right Arm": [0, 0, 0, -30, 0, 32], "Left Arm": [0, 0, 0, -30, 0, -32], "Right Leg": [0, 0, 0, -22, 0, 10], "Left Leg": [0, 0, 0, -38, 0, -10]}},
        {"t": 0.35, "bones": {"Torso": [0, 0, 0, 0, 0, 0]}},
    ],
    "AnimeWallJump": [
        {"t": 0.0, "bones": {"Torso": [0, -0.2, 0, -15, 25, 0], "Right Leg": [0, 0, 0, 55, 0, 10], "Left Leg": [0, 0, 0, -20, 0, -10], "Right Arm": [0, 0, 0, 60, 0, 20], "Left Arm": [0, 0, 0, -35, 0, -25]}},
        {"t": 0.18, "bones": {"Torso": [0, 0.25, 0, 20, -180, 0], "Head": [0, 0, 0, -10, 0, 0], "Right Arm": [0, 0, 0, 85, 0, 30], "Left Arm": [0, 0, 0, 85, 0, -30], "Right Leg": [0, 0, 0, 45, 0, 10], "Left Leg": [0, 0, 0, -45, 0, -10]}},
        {"t": 0.40, "bones": {"Torso": [0, 0, 0, 0, -360, 0]}},
    ],
    "AnimeRecoveryRoll": [
        {"t": 0.0, "bones": {"Torso": [0, -0.35, 0, -35, 0, 0], "Head": [0, 0, 0, -25, 0, 0], "Right Arm": [0, 0, 0, 80, -30, 15], "Left Arm": [0, 0, 0, 80, 30, -15], "Right Leg": [0, 0, 0, 75, 0, 6], "Left Leg": [0, 0, 0, 75, 0, -6]}},
        {"t": 0.16, "bones": {"Torso": [0, -0.5, 0, -180, 0, 0], "Head": [0, 0, 0, -25, 0, 0], "Right Arm": [0, 0, 0, 85, -35, 15], "Left Arm": [0, 0, 0, 85, 35, -15], "Right Leg": [0, 0, 0, 80, 0, 6], "Left Leg": [0, 0, 0, 80, 0, -6]}},
        {"t": 0.34, "bones": {"Torso": [0, -0.35, 0, -330, 0, 0], "Head": [0, 0, 0, -10, 0, 0], "Right Arm": [0, 0, 0, 45, -15, 20], "Left Arm": [0, 0, 0, 45, 15, -20], "Right Leg": [0, 0, 0, 30, 0, 6], "Left Leg": [0, 0, 0, -20, 0, -6]}},
        {"t": 0.50, "bones": {"Torso": [0, 0, 0, -360, 0, 0]}},
    ],
    "AnimeHardLanding": [
        {"t": 0.0, "bones": {"Torso": [0, 0.1, 0, -12, 0, 0]}},
        {"t": 0.10, "bones": {"Torso": [0, -0.85, -0.2, -32, 10, 0], "Head": [0, 0, 0, 18, 0, 0], "Right Arm": [0, 0, 0, 62, 0, 18], "Left Arm": [0, 0, 0, -42, 0, -26], "Right Leg": [0, 0, 0, 72, 0, 8], "Left Leg": [0, 0, 0, -52, 0, -8]}},
        {"t": 0.45, "bones": {"Torso": [0, 0, 0, 0, 0, 0]}},
    ],
    "AnimeRagdollGetUp": [
        {"t": 0.0, "bones": {"Torso": [0, -1.2, 0, -85, 0, 0], "Head": [0, 0, 0, 25, 0, 0], "Right Arm": [0, 0, 0, 75, 0, 18], "Left Arm": [0, 0, 0, 75, 0, -18], "Right Leg": [0, 0, 0, 20, 0, 8], "Left Leg": [0, 0, 0, 20, 0, -8]}},
        {"t": 0.25, "bones": {"Torso": [0, -0.55, 0, -35, 0, 0], "Head": [0, 0, 0, 15, 0, 0], "Right Arm": [0, 0, 0, 45, 0, 15], "Left Arm": [0, 0, 0, 45, 0, -15], "Right Leg": [0, 0, 0, 55, 0, 8], "Left Leg": [0, 0, 0, -25, 0, -8]}},
        {"t": 0.65, "bones": {"Torso": [0, 0, 0, 0, 0, 0]}},
    ],
}

baked = {name: sample_anim(kfs) for name, kfs in ANIMS.items()}
json_str = json.dumps(baked, separators=(",", ":"))

lua_code = f"""local RS = game:GetService('ReplicatedStorage')
local Http = game:GetService('HttpService')
local KSP = game:GetService('KeyframeSequenceProvider')
local folder = RS:FindFirstChild('AnimeAnimations') or Instance.new('Folder', RS)
folder.Name = 'AnimeAnimations'
local data = Http:JSONDecode([[{json_str}]])
local count = 0
for name, frames in pairs(data) do
    local old = folder:FindFirstChild(name)
    if old then old:Destroy() end
    local ks = Instance.new('KeyframeSequence')
    ks.Name = name
    ks.Loop = false
    ks.Priority = Enum.AnimationPriority.Action
    for _, fr in ipairs(frames) do
        local kf = Instance.new('Keyframe')
        kf.Time = fr.t
        local rootP = Instance.new('Pose', kf); rootP.Name = 'HumanoidRootPart'
        local torsoB = fr.bones.Torso
        local torsoP = Instance.new('Pose', rootP); torsoP.Name = 'Torso'
        if torsoB then
            torsoP.CFrame = CFrame.new(torsoB[1], torsoB[2], torsoB[3]) * CFrame.fromEulerAnglesYXZ(math.rad(torsoB[4]), math.rad(torsoB[5]), math.rad(torsoB[6]))
        end
        for _, bname in ipairs({{'Head', 'Right Arm', 'Left Arm', 'Right Leg', 'Left Leg'}}) do
            local b = fr.bones[bname]
            local p = Instance.new('Pose', torsoP); p.Name = bname
            if b then
                p.CFrame = CFrame.new(b[1], b[2], b[3]) * CFrame.fromEulerAnglesYXZ(math.rad(b[4]), math.rad(b[5]), math.rad(b[6]))
            end
        end
        ks:AddKeyframe(kf)
    end
    ks.Parent = folder
    KSP:RegisterKeyframeSequence(ks)
    count = count + 1
end
return {{ Imported = count, TotalInAnimeAnimations = #folder:GetChildren() }}
"""
OUT_LUA.write_text(lua_code, encoding="utf-8")
print("Wrote", OUT_LUA, "with", len(baked), "animations")
