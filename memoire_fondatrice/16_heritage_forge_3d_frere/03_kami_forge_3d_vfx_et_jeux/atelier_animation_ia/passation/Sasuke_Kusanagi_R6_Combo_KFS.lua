-- ROBLOX ANIM CREATOR PRO — SCRIPT D'EXPORTATION OFFICIEL (R6)
-- Instructions : Copiez ce script et collez-le directement dans la Command Bar de Roblox Studio

local existingKfs = workspace:FindFirstChild("Sasuke_Kusanagi_R6_Combo")
if existingKfs then existingKfs:Destroy() end

local kfs = Instance.new("KeyframeSequence")
kfs.Name = "Sasuke_Kusanagi_R6_Combo"
kfs.Loop = true
kfs.Priority = Enum.AnimationPriority.Action
kfs:SetAttribute("ExportTime", os.time())
kfs:SetAttribute("RigType", "R6")

local isR6 = true

-- Offsets de base géométrique des Motor6D R6 classiques de Roblox
-- Ces matrices inversent les rotations C0/C1 natives du rig R6 Roblox pour reproduire fidèlement l'orientation
local R6_BASIS = {
	["Torso"] = CFrame.new(0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 1, 0),
	["Head"] = CFrame.new(0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 1, 0),
	["Right Arm"] = CFrame.new(0, 0, 0, 0, 0, 1, 0, 1, 0, -1, 0, 0),
	["Left Arm"] = CFrame.new(0, 0, 0, 0, 0, -1, 0, 1, 0, 1, 0, 0),
	["Right Leg"] = CFrame.new(0, 0, 0, 0, 0, 1, 0, 1, 0, -1, 0, 0),
	["Left Leg"] = CFrame.new(0, 0, 0, 0, 0, -1, 0, 1, 0, 1, 0, 0),
}

-- Calcule la transformation exacte du Motor6D
local function toMotorTransform(jointName, px, py, pz, qx, qy, qz, qw)
	local desiredCFrame = CFrame.new(px, py, pz, qx, qy, qz, qw)
	if isR6 and R6_BASIS[jointName] then
		local basis = R6_BASIS[jointName]
		return basis:Inverse() * desiredCFrame * basis
	end
	return desiredCFrame
end

local kf_0 = Instance.new("Keyframe")
kf_0.Time = 0.000
kf_0.Parent = kfs

local pose_0_root = Instance.new("Pose")
pose_0_root.Name = "HumanoidRootPart"
pose_0_root.Weight = 1
pose_0_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_0_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_0_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_0_root.Parent = kf_0

local pose_0_root0 = Instance.new("Pose")
pose_0_root0.Name = "Torso"
pose_0_root0.Weight = 1
pose_0_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_0_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_0_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.0000, 0.0654, 0.0000, 0.9979)
pose_0_root0.Parent = pose_0_root

local pose_0_root00 = Instance.new("Pose")
pose_0_root00.Name = "Head"
pose_0_root00.Weight = 1
pose_0_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_0_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_0_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_0_root00.Parent = pose_0_root0

local pose_0_root01 = Instance.new("Pose")
pose_0_root01.Name = "Right Arm"
pose_0_root01.Weight = 1
pose_0_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_0_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_0_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.2801, -0.1209, 0.2094, 0.9290)
pose_0_root01.Parent = pose_0_root0

local pose_0_root02 = Instance.new("Pose")
pose_0_root02.Name = "Left Arm"
pose_0_root02.Weight = 1
pose_0_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_0_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_0_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, 0.1220, 0.0974, -0.0747, 0.9849)
pose_0_root02.Parent = pose_0_root0

local pose_0_root03 = Instance.new("Pose")
pose_0_root03.Name = "Right Leg"
pose_0_root03.Weight = 1
pose_0_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_0_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_0_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.1305, 0.0000, 0.0000, 0.9914)
pose_0_root03.Parent = pose_0_root0

local pose_0_root04 = Instance.new("Pose")
pose_0_root04.Name = "Left Leg"
pose_0_root04.Weight = 1
pose_0_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_0_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_0_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, -0.0654, 0.0000, 0.0000, 0.9979)
pose_0_root04.Parent = pose_0_root0

local kf_1 = Instance.new("Keyframe")
kf_1.Time = 0.150
kf_1.Parent = kfs

local pose_1_root = Instance.new("Pose")
pose_1_root.Name = "HumanoidRootPart"
pose_1_root.Weight = 1
pose_1_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_1_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_1_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, -0.260, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_1_root.Parent = kf_1

local pose_1_root0 = Instance.new("Pose")
pose_1_root0.Name = "Torso"
pose_1_root0.Weight = 1
pose_1_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_1_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_1_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, -0.0847, 0.0652, -0.0056, 0.9943)
pose_1_root0.Parent = pose_1_root

local pose_1_root00 = Instance.new("Pose")
pose_1_root00.Name = "Head"
pose_1_root00.Weight = 1
pose_1_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_1_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_1_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0001, -0.0001, -0.0000, 1.0000)
pose_1_root00.Parent = pose_1_root0

local pose_1_root01 = Instance.new("Pose")
pose_1_root01.Name = "Right Arm"
pose_1_root01.Weight = 1
pose_1_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_1_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_1_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.2801, -0.1209, 0.2094, 0.9290)
pose_1_root01.Parent = pose_1_root0

local pose_1_root02 = Instance.new("Pose")
pose_1_root02.Name = "Left Arm"
pose_1_root02.Weight = 1
pose_1_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_1_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_1_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, 0.1220, 0.0974, -0.0747, 0.9849)
pose_1_root02.Parent = pose_1_root0

local pose_1_root03 = Instance.new("Pose")
pose_1_root03.Name = "Right Leg"
pose_1_root03.Weight = 1
pose_1_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_1_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_1_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.1305, 0.0000, 0.0000, 0.9914)
pose_1_root03.Parent = pose_1_root0

local pose_1_root04 = Instance.new("Pose")
pose_1_root04.Name = "Left Leg"
pose_1_root04.Weight = 1
pose_1_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_1_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_1_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, -0.0654, 0.0000, 0.0000, 0.9979)
pose_1_root04.Parent = pose_1_root0

local kf_2 = Instance.new("Keyframe")
kf_2.Time = 0.300
kf_2.Parent = kfs

local pose_2_root = Instance.new("Pose")
pose_2_root.Name = "HumanoidRootPart"
pose_2_root.Weight = 1
pose_2_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_2_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_2_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, -0.260, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_2_root.Parent = kf_2

local pose_2_root0 = Instance.new("Pose")
pose_2_root0.Name = "Torso"
pose_2_root0.Weight = 1
pose_2_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_2_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_2_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, -0.0847, 0.0652, -0.0056, 0.9943)
pose_2_root0.Parent = pose_2_root

local pose_2_root00 = Instance.new("Pose")
pose_2_root00.Name = "Head"
pose_2_root00.Weight = 1
pose_2_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_2_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_2_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0006, -0.0009, -0.0001, 1.0000)
pose_2_root00.Parent = pose_2_root0

local pose_2_root01 = Instance.new("Pose")
pose_2_root01.Name = "Right Arm"
pose_2_root01.Weight = 1
pose_2_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_2_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_2_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.2801, -0.1209, 0.2094, 0.9290)
pose_2_root01.Parent = pose_2_root0

local pose_2_root02 = Instance.new("Pose")
pose_2_root02.Name = "Left Arm"
pose_2_root02.Weight = 1
pose_2_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_2_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_2_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, 0.1220, 0.0974, -0.0747, 0.9849)
pose_2_root02.Parent = pose_2_root0

local pose_2_root03 = Instance.new("Pose")
pose_2_root03.Name = "Right Leg"
pose_2_root03.Weight = 1
pose_2_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_2_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_2_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.1305, 0.0000, 0.0000, 0.9914)
pose_2_root03.Parent = pose_2_root0

local pose_2_root04 = Instance.new("Pose")
pose_2_root04.Name = "Left Leg"
pose_2_root04.Weight = 1
pose_2_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_2_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_2_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, -0.0654, 0.0000, 0.0000, 0.9979)
pose_2_root04.Parent = pose_2_root0

local kf_3 = Instance.new("Keyframe")
kf_3.Time = 0.450
kf_3.Parent = kfs

local pose_3_root = Instance.new("Pose")
pose_3_root.Name = "HumanoidRootPart"
pose_3_root.Weight = 1
pose_3_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_3_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_3_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_3_root.Parent = kf_3

local pose_3_root0 = Instance.new("Pose")
pose_3_root0.Name = "Torso"
pose_3_root0.Weight = 1
pose_3_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_3_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_3_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.0000, 0.3256, 0.0000, 0.9455)
pose_3_root0.Parent = pose_3_root

local pose_3_root00 = Instance.new("Pose")
pose_3_root00.Name = "Head"
pose_3_root00.Weight = 1
pose_3_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_3_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_3_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0020, -0.0031, -0.0003, 1.0000)
pose_3_root00.Parent = pose_3_root0

local pose_3_root01 = Instance.new("Pose")
pose_3_root01.Name = "Right Arm"
pose_3_root01.Weight = 1
pose_3_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_3_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_3_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.3584, -0.1589, 0.2766, 0.8774)
pose_3_root01.Parent = pose_3_root0

local pose_3_root02 = Instance.new("Pose")
pose_3_root02.Name = "Left Arm"
pose_3_root02.Weight = 1
pose_3_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_3_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_3_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.1898, 0.1404, -0.1969, 0.9516)
pose_3_root02.Parent = pose_3_root0

local pose_3_root03 = Instance.new("Pose")
pose_3_root03.Name = "Right Leg"
pose_3_root03.Weight = 1
pose_3_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_3_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_3_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_3_root03.Parent = pose_3_root0

local pose_3_root04 = Instance.new("Pose")
pose_3_root04.Name = "Left Leg"
pose_3_root04.Weight = 1
pose_3_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_3_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_3_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_3_root04.Parent = pose_3_root0

local kf_4 = Instance.new("Keyframe")
kf_4.Time = 0.625
kf_4.Parent = kfs

local pose_4_root = Instance.new("Pose")
pose_4_root.Name = "HumanoidRootPart"
pose_4_root.Weight = 1
pose_4_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_4_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_4_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.376, 0.0000, 0.0000, 0.0000, 1.0000)
pose_4_root.Parent = kf_4

local pose_4_root0 = Instance.new("Pose")
pose_4_root0.Name = "Torso"
pose_4_root0.Weight = 1
pose_4_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_4_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_4_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.0866, 0.1644, 0.0145, 0.9825)
pose_4_root0.Parent = pose_4_root

local pose_4_root00 = Instance.new("Pose")
pose_4_root00.Name = "Head"
pose_4_root00.Weight = 1
pose_4_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_4_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_4_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0055, -0.0083, -0.0007, 1.0000)
pose_4_root00.Parent = pose_4_root0

local pose_4_root01 = Instance.new("Pose")
pose_4_root01.Name = "Right Arm"
pose_4_root01.Weight = 1
pose_4_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_4_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_4_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.1412, -0.2197, 0.2312, 0.9372)
pose_4_root01.Parent = pose_4_root0

local pose_4_root02 = Instance.new("Pose")
pose_4_root02.Name = "Left Arm"
pose_4_root02.Weight = 1
pose_4_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_4_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_4_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.1898, 0.1404, -0.1969, 0.9516)
pose_4_root02.Parent = pose_4_root0

local pose_4_root03 = Instance.new("Pose")
pose_4_root03.Name = "Right Leg"
pose_4_root03.Weight = 1
pose_4_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_4_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_4_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.1750, 0.0000, 0.0000, 0.9846)
pose_4_root03.Parent = pose_4_root0

local pose_4_root04 = Instance.new("Pose")
pose_4_root04.Name = "Left Leg"
pose_4_root04.Weight = 1
pose_4_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_4_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_4_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.1170, 0.0000, 0.0000, 0.9931)
pose_4_root04.Parent = pose_4_root0

local kf_5 = Instance.new("Keyframe")
kf_5.Time = 0.800
kf_5.Parent = kfs

local pose_5_root = Instance.new("Pose")
pose_5_root.Name = "HumanoidRootPart"
pose_5_root.Weight = 1
pose_5_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_5_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_5_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.532, 0.0000, 0.0000, 0.0000, 1.0000)
pose_5_root.Parent = kf_5

local pose_5_root0 = Instance.new("Pose")
pose_5_root0.Name = "Torso"
pose_5_root0.Weight = 1
pose_5_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_5_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_5_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.1240, 0.0000, 0.0000, 0.9923)
pose_5_root0.Parent = pose_5_root

local pose_5_root00 = Instance.new("Pose")
pose_5_root00.Name = "Head"
pose_5_root00.Weight = 1
pose_5_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_5_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_5_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0115, -0.0173, -0.0015, 0.9998)
pose_5_root00.Parent = pose_5_root0

local pose_5_root01 = Instance.new("Pose")
pose_5_root01.Name = "Right Arm"
pose_5_root01.Weight = 1
pose_5_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_5_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_5_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, 0.0841, -0.2681, 0.1728, 0.9440)
pose_5_root01.Parent = pose_5_root0

local pose_5_root02 = Instance.new("Pose")
pose_5_root02.Name = "Left Arm"
pose_5_root02.Weight = 1
pose_5_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_5_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_5_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.1898, 0.1404, -0.1969, 0.9516)
pose_5_root02.Parent = pose_5_root0

local pose_5_root03 = Instance.new("Pose")
pose_5_root03.Name = "Right Leg"
pose_5_root03.Weight = 1
pose_5_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_5_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_5_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.2462, 0.0000, 0.0000, 0.9692)
pose_5_root03.Parent = pose_5_root0

local pose_5_root04 = Instance.new("Pose")
pose_5_root04.Name = "Left Leg"
pose_5_root04.Weight = 1
pose_5_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_5_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_5_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.1650, 0.0000, 0.0000, 0.9863)
pose_5_root04.Parent = pose_5_root0

local kf_6 = Instance.new("Keyframe")
kf_6.Time = 0.975
kf_6.Parent = kfs

local pose_6_root = Instance.new("Pose")
pose_6_root.Name = "HumanoidRootPart"
pose_6_root.Weight = 1
pose_6_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_6_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_6_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.376, 0.0000, 0.0000, 0.0000, 1.0000)
pose_6_root.Parent = kf_6

local pose_6_root0 = Instance.new("Pose")
pose_6_root0.Name = "Torso"
pose_6_root0.Weight = 1
pose_6_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_6_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_6_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.0866, -0.1644, -0.0145, 0.9825)
pose_6_root0.Parent = pose_6_root

local pose_6_root00 = Instance.new("Pose")
pose_6_root00.Name = "Head"
pose_6_root00.Weight = 1
pose_6_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_6_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_6_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0208, -0.0313, -0.0027, 0.9993)
pose_6_root00.Parent = pose_6_root0

local pose_6_root01 = Instance.new("Pose")
pose_6_root01.Name = "Right Arm"
pose_6_root01.Weight = 1
pose_6_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_6_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_6_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, 0.3046, -0.3013, 0.1046, 0.8975)
pose_6_root01.Parent = pose_6_root0

local pose_6_root02 = Instance.new("Pose")
pose_6_root02.Name = "Left Arm"
pose_6_root02.Weight = 1
pose_6_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_6_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_6_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.1898, 0.1404, -0.1969, 0.9516)
pose_6_root02.Parent = pose_6_root0

local pose_6_root03 = Instance.new("Pose")
pose_6_root03.Name = "Right Leg"
pose_6_root03.Weight = 1
pose_6_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_6_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_6_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.1750, 0.0000, 0.0000, 0.9846)
pose_6_root03.Parent = pose_6_root0

local pose_6_root04 = Instance.new("Pose")
pose_6_root04.Name = "Left Leg"
pose_6_root04.Weight = 1
pose_6_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_6_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_6_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.1170, 0.0000, 0.0000, 0.9931)
pose_6_root04.Parent = pose_6_root0

local kf_7 = Instance.new("Keyframe")
kf_7.Time = 1.150
kf_7.Parent = kfs

local pose_7_root = Instance.new("Pose")
pose_7_root.Name = "HumanoidRootPart"
pose_7_root.Weight = 1
pose_7_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_7_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_7_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_7_root.Parent = kf_7

local pose_7_root0 = Instance.new("Pose")
pose_7_root0.Name = "Torso"
pose_7_root0.Weight = 1
pose_7_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_7_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_7_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.0000, -0.3420, 0.0000, 0.9397)
pose_7_root0.Parent = pose_7_root

local pose_7_root00 = Instance.new("Pose")
pose_7_root00.Name = "Head"
pose_7_root00.Weight = 1
pose_7_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_7_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_7_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0342, -0.0514, -0.0045, 0.9981)
pose_7_root00.Parent = pose_7_root0

local pose_7_root01 = Instance.new("Pose")
pose_7_root01.Name = "Right Arm"
pose_7_root01.Weight = 1
pose_7_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_7_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_7_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.3656, 0.1861, -0.2352, 0.8811)
pose_7_root01.Parent = pose_7_root0

local pose_7_root02 = Instance.new("Pose")
pose_7_root02.Name = "Left Arm"
pose_7_root02.Weight = 1
pose_7_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_7_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_7_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.1981, 0.1387, -0.1981, 0.9499)
pose_7_root02.Parent = pose_7_root0

local pose_7_root03 = Instance.new("Pose")
pose_7_root03.Name = "Right Leg"
pose_7_root03.Weight = 1
pose_7_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_7_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_7_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_7_root03.Parent = pose_7_root0

local pose_7_root04 = Instance.new("Pose")
pose_7_root04.Name = "Left Leg"
pose_7_root04.Weight = 1
pose_7_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_7_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_7_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_7_root04.Parent = pose_7_root0

local kf_8 = Instance.new("Keyframe")
kf_8.Time = 1.357
kf_8.Parent = kfs

local pose_8_root = Instance.new("Pose")
pose_8_root.Name = "HumanoidRootPart"
pose_8_root.Weight = 1
pose_8_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_8_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_8_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.485, 0.0000, 0.0000, 0.0000, 1.0000)
pose_8_root.Parent = kf_8

local pose_8_root0 = Instance.new("Pose")
pose_8_root0.Name = "Torso"
pose_8_root0.Weight = 1
pose_8_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_8_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_8_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.1124, -0.1153, -0.0131, 0.9869)
pose_8_root0.Parent = pose_8_root

local pose_8_root00 = Instance.new("Pose")
pose_8_root00.Name = "Head"
pose_8_root00.Weight = 1
pose_8_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_8_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_8_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0540, -0.0812, -0.0071, 0.9952)
pose_8_root00.Parent = pose_8_root0

local pose_8_root01 = Instance.new("Pose")
pose_8_root01.Name = "Right Arm"
pose_8_root01.Weight = 1
pose_8_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_8_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_8_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.0560, 0.2530, -0.1610, 0.9523)
pose_8_root01.Parent = pose_8_root0

local pose_8_root02 = Instance.new("Pose")
pose_8_root02.Name = "Left Arm"
pose_8_root02.Weight = 1
pose_8_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_8_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_8_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.1981, 0.1387, -0.1981, 0.9499)
pose_8_root02.Parent = pose_8_root0

local pose_8_root03 = Instance.new("Pose")
pose_8_root03.Name = "Right Leg"
pose_8_root03.Weight = 1
pose_8_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_8_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_8_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.2248, 0.0000, 0.0000, 0.9744)
pose_8_root03.Parent = pose_8_root0

local pose_8_root04 = Instance.new("Pose")
pose_8_root04.Name = "Left Leg"
pose_8_root04.Weight = 1
pose_8_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_8_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_8_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.1506, 0.0000, 0.0000, 0.9886)
pose_8_root04.Parent = pose_8_root0

local kf_9 = Instance.new("Keyframe")
kf_9.Time = 1.563
kf_9.Parent = kfs

local pose_9_root = Instance.new("Pose")
pose_9_root.Name = "HumanoidRootPart"
pose_9_root.Weight = 1
pose_9_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_9_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_9_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.485, 0.0000, 0.0000, 0.0000, 1.0000)
pose_9_root.Parent = kf_9

local pose_9_root0 = Instance.new("Pose")
pose_9_root0.Name = "Torso"
pose_9_root0.Weight = 1
pose_9_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_9_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_9_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.1124, 0.1153, 0.0131, 0.9869)
pose_9_root0.Parent = pose_9_root

local pose_9_root00 = Instance.new("Pose")
pose_9_root00.Name = "Head"
pose_9_root00.Weight = 1
pose_9_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_9_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_9_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0687, -0.1033, -0.0090, 0.9922)
pose_9_root00.Parent = pose_9_root0

local pose_9_root01 = Instance.new("Pose")
pose_9_root01.Name = "Right Arm"
pose_9_root01.Weight = 1
pose_9_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_9_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_9_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, 0.2597, 0.2919, -0.0690, 0.9179)
pose_9_root01.Parent = pose_9_root0

local pose_9_root02 = Instance.new("Pose")
pose_9_root02.Name = "Left Arm"
pose_9_root02.Weight = 1
pose_9_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_9_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_9_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.1981, 0.1387, -0.1981, 0.9499)
pose_9_root02.Parent = pose_9_root0

local pose_9_root03 = Instance.new("Pose")
pose_9_root03.Name = "Right Leg"
pose_9_root03.Weight = 1
pose_9_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_9_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_9_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.2248, 0.0000, 0.0000, 0.9744)
pose_9_root03.Parent = pose_9_root0

local pose_9_root04 = Instance.new("Pose")
pose_9_root04.Name = "Left Leg"
pose_9_root04.Weight = 1
pose_9_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_9_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_9_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.1506, 0.0000, 0.0000, 0.9886)
pose_9_root04.Parent = pose_9_root0

local kf_10 = Instance.new("Keyframe")
kf_10.Time = 1.770
kf_10.Parent = kfs

local pose_10_root = Instance.new("Pose")
pose_10_root.Name = "HumanoidRootPart"
pose_10_root.Weight = 1
pose_10_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_10_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_10_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_10_root.Parent = kf_10

local pose_10_root0 = Instance.new("Pose")
pose_10_root0.Name = "Torso"
pose_10_root0.Weight = 1
pose_10_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_10_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_10_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.0000, 0.4540, 0.0000, 0.8910)
pose_10_root0.Parent = pose_10_root

local pose_10_root00 = Instance.new("Pose")
pose_10_root00.Name = "Head"
pose_10_root00.Weight = 1
pose_10_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_10_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_10_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0781, -0.1175, -0.0103, 0.9899)
pose_10_root00.Parent = pose_10_root0

local pose_10_root01 = Instance.new("Pose")
pose_10_root01.Name = "Right Arm"
pose_10_root01.Weight = 1
pose_10_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_10_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_10_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.3070, -0.3915, -0.0468, 0.8662)
pose_10_root01.Parent = pose_10_root0

local pose_10_root02 = Instance.new("Pose")
pose_10_root02.Name = "Left Arm"
pose_10_root02.Weight = 1
pose_10_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_10_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_10_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.2114, 0.1359, -0.2000, 0.9470)
pose_10_root02.Parent = pose_10_root0

local pose_10_root03 = Instance.new("Pose")
pose_10_root03.Name = "Right Leg"
pose_10_root03.Weight = 1
pose_10_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_10_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_10_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_10_root03.Parent = pose_10_root0

local pose_10_root04 = Instance.new("Pose")
pose_10_root04.Name = "Left Leg"
pose_10_root04.Weight = 1
pose_10_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_10_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_10_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_10_root04.Parent = pose_10_root0

local kf_11 = Instance.new("Keyframe")
kf_11.Time = 1.950
kf_11.Parent = kfs

local pose_11_root = Instance.new("Pose")
pose_11_root.Name = "HumanoidRootPart"
pose_11_root.Weight = 1
pose_11_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_11_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_11_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.428, 0.0000, 0.0000, 0.0000, 1.0000)
pose_11_root.Parent = kf_11

local pose_11_root0 = Instance.new("Pose")
pose_11_root0.Name = "Torso"
pose_11_root0.Weight = 1
pose_11_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_11_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_11_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.0970, 0.2323, 0.0233, 0.9675)
pose_11_root0.Parent = pose_11_root

local pose_11_root00 = Instance.new("Pose")
pose_11_root00.Name = "Head"
pose_11_root00.Weight = 1
pose_11_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_11_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_11_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0829, -0.1248, -0.0109, 0.9887)
pose_11_root00.Parent = pose_11_root0

local pose_11_root01 = Instance.new("Pose")
pose_11_root01.Name = "Right Arm"
pose_11_root01.Weight = 1
pose_11_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_11_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_11_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.0341, -0.3596, -0.1616, 0.9184)
pose_11_root01.Parent = pose_11_root0

local pose_11_root02 = Instance.new("Pose")
pose_11_root02.Name = "Left Arm"
pose_11_root02.Weight = 1
pose_11_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_11_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_11_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.2114, 0.1359, -0.2000, 0.9470)
pose_11_root02.Parent = pose_11_root0

local pose_11_root03 = Instance.new("Pose")
pose_11_root03.Name = "Right Leg"
pose_11_root03.Weight = 1
pose_11_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_11_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_11_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.1986, 0.0000, 0.0000, 0.9801)
pose_11_root03.Parent = pose_11_root0

local pose_11_root04 = Instance.new("Pose")
pose_11_root04.Name = "Left Leg"
pose_11_root04.Weight = 1
pose_11_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_11_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_11_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.1329, 0.0000, 0.0000, 0.9911)
pose_11_root04.Parent = pose_11_root0

local kf_12 = Instance.new("Keyframe")
kf_12.Time = 2.130
kf_12.Parent = kfs

local pose_12_root = Instance.new("Pose")
pose_12_root.Name = "HumanoidRootPart"
pose_12_root.Weight = 1
pose_12_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_12_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_12_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.605, 0.0000, 0.0000, 0.0000, 1.0000)
pose_12_root.Parent = kf_12

local pose_12_root0 = Instance.new("Pose")
pose_12_root0.Name = "Torso"
pose_12_root0.Weight = 1
pose_12_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_12_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_12_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.1409, 0.0000, 0.0000, 0.9900)
pose_12_root0.Parent = pose_12_root

local pose_12_root00 = Instance.new("Pose")
pose_12_root00.Name = "Head"
pose_12_root00.Weight = 1
pose_12_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_12_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_12_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0854, -0.1285, -0.0112, 0.9880)
pose_12_root00.Parent = pose_12_root0

local pose_12_root01 = Instance.new("Pose")
pose_12_root01.Name = "Right Arm"
pose_12_root01.Weight = 1
pose_12_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_12_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_12_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, 0.2419, -0.2949, -0.2617, 0.8866)
pose_12_root01.Parent = pose_12_root0

local pose_12_root02 = Instance.new("Pose")
pose_12_root02.Name = "Left Arm"
pose_12_root02.Weight = 1
pose_12_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_12_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_12_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.2114, 0.1359, -0.2000, 0.9470)
pose_12_root02.Parent = pose_12_root0

local pose_12_root03 = Instance.new("Pose")
pose_12_root03.Name = "Right Leg"
pose_12_root03.Weight = 1
pose_12_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_12_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_12_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.2790, 0.0000, 0.0000, 0.9603)
pose_12_root03.Parent = pose_12_root0

local pose_12_root04 = Instance.new("Pose")
pose_12_root04.Name = "Left Leg"
pose_12_root04.Weight = 1
pose_12_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_12_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_12_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.1874, 0.0000, 0.0000, 0.9823)
pose_12_root04.Parent = pose_12_root0

local kf_13 = Instance.new("Keyframe")
kf_13.Time = 2.310
kf_13.Parent = kfs

local pose_13_root = Instance.new("Pose")
pose_13_root.Name = "HumanoidRootPart"
pose_13_root.Weight = 1
pose_13_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_13_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_13_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.428, 0.0000, 0.0000, 0.0000, 1.0000)
pose_13_root.Parent = kf_13

local pose_13_root0 = Instance.new("Pose")
pose_13_root0.Name = "Torso"
pose_13_root0.Weight = 1
pose_13_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_13_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_13_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.0970, -0.2323, -0.0233, 0.9675)
pose_13_root0.Parent = pose_13_root

local pose_13_root00 = Instance.new("Pose")
pose_13_root00.Name = "Head"
pose_13_root00.Weight = 1
pose_13_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_13_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_13_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0863, -0.1298, -0.0114, 0.9877)
pose_13_root00.Parent = pose_13_root0

local pose_13_root01 = Instance.new("Pose")
pose_13_root01.Name = "Right Arm"
pose_13_root01.Weight = 1
pose_13_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_13_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_13_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, 0.4958, -0.2032, -0.3378, 0.7738)
pose_13_root01.Parent = pose_13_root0

local pose_13_root02 = Instance.new("Pose")
pose_13_root02.Name = "Left Arm"
pose_13_root02.Weight = 1
pose_13_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_13_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_13_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.2114, 0.1359, -0.2000, 0.9470)
pose_13_root02.Parent = pose_13_root0

local pose_13_root03 = Instance.new("Pose")
pose_13_root03.Name = "Right Leg"
pose_13_root03.Weight = 1
pose_13_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_13_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_13_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.1986, 0.0000, 0.0000, 0.9801)
pose_13_root03.Parent = pose_13_root0

local pose_13_root04 = Instance.new("Pose")
pose_13_root04.Name = "Left Leg"
pose_13_root04.Weight = 1
pose_13_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_13_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_13_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.1329, 0.0000, 0.0000, 0.9911)
pose_13_root04.Parent = pose_13_root0

local kf_14 = Instance.new("Keyframe")
kf_14.Time = 2.490
kf_14.Parent = kfs

local pose_14_root = Instance.new("Pose")
pose_14_root.Name = "HumanoidRootPart"
pose_14_root.Weight = 1
pose_14_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_14_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_14_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, -0.100, 0.440, 0.0000, 0.0000, 0.0000, 1.0000)
pose_14_root.Parent = kf_14

local pose_14_root0 = Instance.new("Pose")
pose_14_root0.Name = "Torso"
pose_14_root0.Weight = 1
pose_14_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_14_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_14_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, -0.0941, 0.1899, -0.0183, 0.9771)
pose_14_root0.Parent = pose_14_root

local pose_14_root00 = Instance.new("Pose")
pose_14_root00.Name = "Head"
pose_14_root00.Weight = 1
pose_14_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_14_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_14_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0864, -0.1300, -0.0114, 0.9877)
pose_14_root00.Parent = pose_14_root0

local pose_14_root01 = Instance.new("Pose")
pose_14_root01.Name = "Right Arm"
pose_14_root01.Weight = 1
pose_14_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_14_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_14_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, 0.6409, -0.2700, 0.0356, 0.7177)
pose_14_root01.Parent = pose_14_root0

local pose_14_root02 = Instance.new("Pose")
pose_14_root02.Name = "Left Arm"
pose_14_root02.Weight = 1
pose_14_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_14_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_14_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.2159, 0.0748, -0.2759, 0.9336)
pose_14_root02.Parent = pose_14_root0

local pose_14_root03 = Instance.new("Pose")
pose_14_root03.Name = "Right Leg"
pose_14_root03.Weight = 1
pose_14_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_14_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_14_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.0000, 0.0000, 0.0000, 1.0000)
pose_14_root03.Parent = pose_14_root0

local pose_14_root04 = Instance.new("Pose")
pose_14_root04.Name = "Left Leg"
pose_14_root04.Weight = 1
pose_14_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_14_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_14_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_14_root04.Parent = pose_14_root0

local kf_15 = Instance.new("Keyframe")
kf_15.Time = 2.672
kf_15.Parent = kfs

local pose_15_root = Instance.new("Pose")
pose_15_root.Name = "HumanoidRootPart"
pose_15_root.Weight = 1
pose_15_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_15_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_15_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, -0.100, 0.440, 0.0000, 0.0000, 0.0000, 1.0000)
pose_15_root.Parent = kf_15

local pose_15_root0 = Instance.new("Pose")
pose_15_root0.Name = "Torso"
pose_15_root0.Weight = 1
pose_15_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_15_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_15_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, -0.0941, 0.1899, -0.0183, 0.9771)
pose_15_root0.Parent = pose_15_root

local pose_15_root00 = Instance.new("Pose")
pose_15_root00.Name = "Head"
pose_15_root00.Weight = 1
pose_15_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_15_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_15_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0864, -0.1300, -0.0114, 0.9877)
pose_15_root00.Parent = pose_15_root0

local pose_15_root01 = Instance.new("Pose")
pose_15_root01.Name = "Right Arm"
pose_15_root01.Weight = 1
pose_15_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_15_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_15_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, 0.6409, -0.2700, 0.0356, 0.7177)
pose_15_root01.Parent = pose_15_root0

local pose_15_root02 = Instance.new("Pose")
pose_15_root02.Name = "Left Arm"
pose_15_root02.Weight = 1
pose_15_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_15_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_15_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.2159, 0.0748, -0.2759, 0.9336)
pose_15_root02.Parent = pose_15_root0

local pose_15_root03 = Instance.new("Pose")
pose_15_root03.Name = "Right Leg"
pose_15_root03.Weight = 1
pose_15_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_15_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_15_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.0016, 0.0000, 0.0000, 1.0000)
pose_15_root03.Parent = pose_15_root0

local pose_15_root04 = Instance.new("Pose")
pose_15_root04.Name = "Left Leg"
pose_15_root04.Weight = 1
pose_15_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_15_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_15_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, -0.0008, 0.0000, 0.0000, 1.0000)
pose_15_root04.Parent = pose_15_root0

local kf_16 = Instance.new("Keyframe")
kf_16.Time = 2.854
kf_16.Parent = kfs

local pose_16_root = Instance.new("Pose")
pose_16_root.Name = "HumanoidRootPart"
pose_16_root.Weight = 1
pose_16_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_16_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_16_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, -0.100, 0.440, 0.0000, 0.0000, 0.0000, 1.0000)
pose_16_root.Parent = kf_16

local pose_16_root0 = Instance.new("Pose")
pose_16_root0.Name = "Torso"
pose_16_root0.Weight = 1
pose_16_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_16_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_16_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, -0.0941, 0.1899, -0.0183, 0.9771)
pose_16_root0.Parent = pose_16_root

local pose_16_root00 = Instance.new("Pose")
pose_16_root00.Name = "Head"
pose_16_root00.Weight = 1
pose_16_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_16_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_16_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0864, -0.1300, -0.0114, 0.9877)
pose_16_root00.Parent = pose_16_root0

local pose_16_root01 = Instance.new("Pose")
pose_16_root01.Name = "Right Arm"
pose_16_root01.Weight = 1
pose_16_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_16_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_16_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, 0.6409, -0.2700, 0.0356, 0.7177)
pose_16_root01.Parent = pose_16_root0

local pose_16_root02 = Instance.new("Pose")
pose_16_root02.Name = "Left Arm"
pose_16_root02.Weight = 1
pose_16_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_16_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_16_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.2159, 0.0748, -0.2759, 0.9336)
pose_16_root02.Parent = pose_16_root0

local pose_16_root03 = Instance.new("Pose")
pose_16_root03.Name = "Right Leg"
pose_16_root03.Weight = 1
pose_16_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_16_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_16_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.0125, 0.0000, 0.0000, 0.9999)
pose_16_root03.Parent = pose_16_root0

local pose_16_root04 = Instance.new("Pose")
pose_16_root04.Name = "Left Leg"
pose_16_root04.Weight = 1
pose_16_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_16_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_16_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, -0.0063, 0.0000, 0.0000, 1.0000)
pose_16_root04.Parent = pose_16_root0

local kf_17 = Instance.new("Keyframe")
kf_17.Time = 3.036
kf_17.Parent = kfs

local pose_17_root = Instance.new("Pose")
pose_17_root.Name = "HumanoidRootPart"
pose_17_root.Weight = 1
pose_17_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_17_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_17_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, -0.100, 0.440, 0.0000, 0.0000, 0.0000, 1.0000)
pose_17_root.Parent = kf_17

local pose_17_root0 = Instance.new("Pose")
pose_17_root0.Name = "Torso"
pose_17_root0.Weight = 1
pose_17_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_17_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_17_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, -0.0941, 0.1899, -0.0183, 0.9771)
pose_17_root0.Parent = pose_17_root

local pose_17_root00 = Instance.new("Pose")
pose_17_root00.Name = "Head"
pose_17_root00.Weight = 1
pose_17_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_17_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_17_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0864, -0.1300, -0.0114, 0.9877)
pose_17_root00.Parent = pose_17_root0

local pose_17_root01 = Instance.new("Pose")
pose_17_root01.Name = "Right Arm"
pose_17_root01.Weight = 1
pose_17_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_17_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_17_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, 0.6409, -0.2700, 0.0356, 0.7177)
pose_17_root01.Parent = pose_17_root0

local pose_17_root02 = Instance.new("Pose")
pose_17_root02.Name = "Left Arm"
pose_17_root02.Weight = 1
pose_17_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_17_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_17_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.2159, 0.0748, -0.2759, 0.9336)
pose_17_root02.Parent = pose_17_root0

local pose_17_root03 = Instance.new("Pose")
pose_17_root03.Name = "Right Leg"
pose_17_root03.Weight = 1
pose_17_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_17_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_17_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.0364, 0.0000, 0.0000, 0.9993)
pose_17_root03.Parent = pose_17_root0

local pose_17_root04 = Instance.new("Pose")
pose_17_root04.Name = "Left Leg"
pose_17_root04.Weight = 1
pose_17_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_17_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_17_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, -0.0182, 0.0000, 0.0000, 0.9998)
pose_17_root04.Parent = pose_17_root0

local kf_18 = Instance.new("Keyframe")
kf_18.Time = 3.218
kf_18.Parent = kfs

local pose_18_root = Instance.new("Pose")
pose_18_root.Name = "HumanoidRootPart"
pose_18_root.Weight = 1
pose_18_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_18_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_18_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, -0.100, 0.440, 0.0000, 0.0000, 0.0000, 1.0000)
pose_18_root.Parent = kf_18

local pose_18_root0 = Instance.new("Pose")
pose_18_root0.Name = "Torso"
pose_18_root0.Weight = 1
pose_18_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_18_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_18_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, -0.0941, 0.1899, -0.0183, 0.9771)
pose_18_root0.Parent = pose_18_root

local pose_18_root00 = Instance.new("Pose")
pose_18_root00.Name = "Head"
pose_18_root00.Weight = 1
pose_18_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_18_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_18_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0864, -0.1300, -0.0114, 0.9877)
pose_18_root00.Parent = pose_18_root0

local pose_18_root01 = Instance.new("Pose")
pose_18_root01.Name = "Right Arm"
pose_18_root01.Weight = 1
pose_18_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_18_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_18_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, 0.6409, -0.2700, 0.0356, 0.7177)
pose_18_root01.Parent = pose_18_root0

local pose_18_root02 = Instance.new("Pose")
pose_18_root02.Name = "Left Arm"
pose_18_root02.Weight = 1
pose_18_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_18_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_18_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, -0.2159, 0.0748, -0.2759, 0.9336)
pose_18_root02.Parent = pose_18_root0

local pose_18_root03 = Instance.new("Pose")
pose_18_root03.Name = "Right Leg"
pose_18_root03.Weight = 1
pose_18_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_18_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_18_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.0473, 0.0000, 0.0000, 0.9989)
pose_18_root03.Parent = pose_18_root0

local pose_18_root04 = Instance.new("Pose")
pose_18_root04.Name = "Left Leg"
pose_18_root04.Weight = 1
pose_18_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_18_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_18_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, -0.0237, 0.0000, 0.0000, 0.9997)
pose_18_root04.Parent = pose_18_root0

local kf_19 = Instance.new("Keyframe")
kf_19.Time = 3.400
kf_19.Parent = kfs

local pose_19_root = Instance.new("Pose")
pose_19_root.Name = "HumanoidRootPart"
pose_19_root.Weight = 1
pose_19_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_19_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_19_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, 0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_19_root.Parent = kf_19

local pose_19_root0 = Instance.new("Pose")
pose_19_root0.Name = "Torso"
pose_19_root0.Weight = 1
pose_19_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_19_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_19_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, 0.0000, 0.0244, 0.0000, 0.9997)
pose_19_root0.Parent = pose_19_root

local pose_19_root00 = Instance.new("Pose")
pose_19_root00.Name = "Head"
pose_19_root00.Weight = 1
pose_19_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_19_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_19_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0864, -0.1300, -0.0114, 0.9877)
pose_19_root00.Parent = pose_19_root0

local pose_19_root01 = Instance.new("Pose")
pose_19_root01.Name = "Right Arm"
pose_19_root01.Weight = 1
pose_19_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_19_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_19_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.1247, -0.1535, 0.1869, 0.9623)
pose_19_root01.Parent = pose_19_root0

local pose_19_root02 = Instance.new("Pose")
pose_19_root02.Name = "Left Arm"
pose_19_root02.Weight = 1
pose_19_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_19_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_19_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, 0.0409, 0.0910, -0.0825, 0.9916)
pose_19_root02.Parent = pose_19_root0

local pose_19_root03 = Instance.new("Pose")
pose_19_root03.Name = "Right Leg"
pose_19_root03.Weight = 1
pose_19_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_19_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_19_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.0488, 0.0000, 0.0000, 0.9988)
pose_19_root03.Parent = pose_19_root0

local pose_19_root04 = Instance.new("Pose")
pose_19_root04.Name = "Left Leg"
pose_19_root04.Weight = 1
pose_19_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_19_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_19_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, -0.0244, 0.0000, 0.0000, 0.9997)
pose_19_root04.Parent = pose_19_root0

local kf_20 = Instance.new("Keyframe")
kf_20.Time = 3.600
kf_20.Parent = kfs

local pose_20_root = Instance.new("Pose")
pose_20_root.Name = "HumanoidRootPart"
pose_20_root.Weight = 1
pose_20_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_20_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_20_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, -0.097, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_20_root.Parent = kf_20

local pose_20_root0 = Instance.new("Pose")
pose_20_root0.Name = "Torso"
pose_20_root0.Weight = 1
pose_20_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_20_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_20_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, -0.0317, 0.0244, -0.0008, 0.9992)
pose_20_root0.Parent = pose_20_root

local pose_20_root00 = Instance.new("Pose")
pose_20_root00.Name = "Head"
pose_20_root00.Weight = 1
pose_20_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_20_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_20_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0864, -0.1300, -0.0114, 0.9877)
pose_20_root00.Parent = pose_20_root0

local pose_20_root01 = Instance.new("Pose")
pose_20_root01.Name = "Right Arm"
pose_20_root01.Weight = 1
pose_20_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_20_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_20_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.1247, -0.1535, 0.1869, 0.9623)
pose_20_root01.Parent = pose_20_root0

local pose_20_root02 = Instance.new("Pose")
pose_20_root02.Name = "Left Arm"
pose_20_root02.Weight = 1
pose_20_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_20_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_20_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, 0.0409, 0.0910, -0.0825, 0.9916)
pose_20_root02.Parent = pose_20_root0

local pose_20_root03 = Instance.new("Pose")
pose_20_root03.Name = "Right Leg"
pose_20_root03.Weight = 1
pose_20_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_20_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_20_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.0488, 0.0000, 0.0000, 0.9988)
pose_20_root03.Parent = pose_20_root0

local pose_20_root04 = Instance.new("Pose")
pose_20_root04.Name = "Left Leg"
pose_20_root04.Weight = 1
pose_20_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_20_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_20_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, -0.0244, 0.0000, 0.0000, 0.9997)
pose_20_root04.Parent = pose_20_root0

local kf_21 = Instance.new("Keyframe")
kf_21.Time = 3.800
kf_21.Parent = kfs

local pose_21_root = Instance.new("Pose")
pose_21_root.Name = "HumanoidRootPart"
pose_21_root.Weight = 1
pose_21_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_21_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_21_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, -0.097, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_21_root.Parent = kf_21

local pose_21_root0 = Instance.new("Pose")
pose_21_root0.Name = "Torso"
pose_21_root0.Weight = 1
pose_21_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_21_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_21_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, -0.0317, 0.0244, -0.0008, 0.9992)
pose_21_root0.Parent = pose_21_root

local pose_21_root00 = Instance.new("Pose")
pose_21_root00.Name = "Head"
pose_21_root00.Weight = 1
pose_21_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_21_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_21_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0864, -0.1300, -0.0114, 0.9877)
pose_21_root00.Parent = pose_21_root0

local pose_21_root01 = Instance.new("Pose")
pose_21_root01.Name = "Right Arm"
pose_21_root01.Weight = 1
pose_21_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_21_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_21_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.1247, -0.1535, 0.1869, 0.9623)
pose_21_root01.Parent = pose_21_root0

local pose_21_root02 = Instance.new("Pose")
pose_21_root02.Name = "Left Arm"
pose_21_root02.Weight = 1
pose_21_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_21_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_21_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, 0.0409, 0.0910, -0.0825, 0.9916)
pose_21_root02.Parent = pose_21_root0

local pose_21_root03 = Instance.new("Pose")
pose_21_root03.Name = "Right Leg"
pose_21_root03.Weight = 1
pose_21_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_21_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_21_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.0488, 0.0000, 0.0000, 0.9988)
pose_21_root03.Parent = pose_21_root0

local pose_21_root04 = Instance.new("Pose")
pose_21_root04.Name = "Left Leg"
pose_21_root04.Weight = 1
pose_21_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_21_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_21_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, -0.0244, 0.0000, 0.0000, 0.9997)
pose_21_root04.Parent = pose_21_root0

local kf_22 = Instance.new("Keyframe")
kf_22.Time = 4.000
kf_22.Parent = kfs

local pose_22_root = Instance.new("Pose")
pose_22_root.Name = "HumanoidRootPart"
pose_22_root.Weight = 1
pose_22_root.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_22_root.EasingDirection = Enum.PoseEasingDirection.InOut
pose_22_root.CFrame = toMotorTransform("HumanoidRootPart", 0.000, -0.000, 0.000, 0.0000, 0.0000, 0.0000, 1.0000)
pose_22_root.Parent = kf_22

local pose_22_root0 = Instance.new("Pose")
pose_22_root0.Name = "Torso"
pose_22_root0.Weight = 1
pose_22_root0.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_22_root0.EasingDirection = Enum.PoseEasingDirection.InOut
pose_22_root0.CFrame = toMotorTransform("Torso", 0.000, 0.000, 0.000, -0.0000, 0.0244, -0.0000, 0.9997)
pose_22_root0.Parent = pose_22_root

local pose_22_root00 = Instance.new("Pose")
pose_22_root00.Name = "Head"
pose_22_root00.Weight = 1
pose_22_root00.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_22_root00.EasingDirection = Enum.PoseEasingDirection.InOut
pose_22_root00.CFrame = toMotorTransform("Head", 0.000, 0.000, 0.000, 0.0864, -0.1300, -0.0114, 0.9877)
pose_22_root00.Parent = pose_22_root0

local pose_22_root01 = Instance.new("Pose")
pose_22_root01.Name = "Right Arm"
pose_22_root01.Weight = 1
pose_22_root01.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_22_root01.EasingDirection = Enum.PoseEasingDirection.InOut
pose_22_root01.CFrame = toMotorTransform("Right Arm", 0.000, 0.000, 0.000, -0.1247, -0.1535, 0.1869, 0.9623)
pose_22_root01.Parent = pose_22_root0

local pose_22_root02 = Instance.new("Pose")
pose_22_root02.Name = "Left Arm"
pose_22_root02.Weight = 1
pose_22_root02.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_22_root02.EasingDirection = Enum.PoseEasingDirection.InOut
pose_22_root02.CFrame = toMotorTransform("Left Arm", 0.000, 0.000, 0.000, 0.0409, 0.0910, -0.0825, 0.9916)
pose_22_root02.Parent = pose_22_root0

local pose_22_root03 = Instance.new("Pose")
pose_22_root03.Name = "Right Leg"
pose_22_root03.Weight = 1
pose_22_root03.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_22_root03.EasingDirection = Enum.PoseEasingDirection.InOut
pose_22_root03.CFrame = toMotorTransform("Right Leg", 0.000, 0.000, 0.000, -0.0488, 0.0000, 0.0000, 0.9988)
pose_22_root03.Parent = pose_22_root0

local pose_22_root04 = Instance.new("Pose")
pose_22_root04.Name = "Left Leg"
pose_22_root04.Weight = 1
pose_22_root04.EasingStyle = Enum.PoseEasingStyle.Cubic
pose_22_root04.EasingDirection = Enum.PoseEasingDirection.InOut
pose_22_root04.CFrame = toMotorTransform("Left Leg", 0.000, 0.000, 0.000, -0.0244, 0.0000, 0.0000, 0.9997)
pose_22_root04.Parent = pose_22_root0


-- Placer la KeyframeSequence dans le Workspace de Roblox Studio
kfs.Parent = workspace
print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
print("✅ [Anim Creator Pro] KeyframeSequence '" .. kfs.Name .. "' (R6) importée dans le Workspace !")
print("👉 2 FACONS DE LA JOUER DANS ROBLOX STUDIO :")
print("   1. [PLUGIN ANIM CREATOR PRO] : Cliquez sur le bouton 'Play Animation' dans la barre d'outils.")
print("   2. [ANIMATION EDITOR OFFICIEL] :")
print("      • Sélectionnez votre Dummy R6")
print("      • Ouvrez Animation Editor (onglet Avatar -> Animation Editor)")
print("      • Cliquez sur les '...' à côté du nom -> Import -> From Workspace -> '" .. kfs.Name .. "'")
print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
