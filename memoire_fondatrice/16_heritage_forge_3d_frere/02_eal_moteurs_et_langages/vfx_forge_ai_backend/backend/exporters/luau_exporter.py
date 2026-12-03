"""
VFX FORGE AI - Roblox Luau Module Script Exporter (.luau)
Generates high-performance, modular Roblox scripts with TweenService,
Debris cleanup, timeline sequencing, and CFrame binding.
Supports Particles, Lights, Shockwaves, Orbs, Debris Physics, Spirals, and Ground Fissures.
"""

from ..schemas.vfx_schema import VFXProject, VFXLayer

def hex_to_rgb(hex_str: str) -> tuple[int, int, int]:
    hex_str = hex_str.lstrip('#')
    if len(hex_str) != 6:
        return 255, 255, 255
    try:
        return int(hex_str[0:2], 16), int(hex_str[2:4], 16), int(hex_str[4:6], 16)
    except Exception:
        return 255, 255, 255

def export_to_luau(project: VFXProject) -> str:
    """
    Produces a complete, modern Luau ModuleScript ready to be placed in ReplicatedStorage.
    Provides PlayAt(targetCFrame) and PlayOnCharacter(character) methods with 3D mesh tweens.
    """
    clean_name = project.name.replace(' ', '_')
    duration = project.duration

    script_lines = [
        "--!strict",
        "--[[",
        "    ==================================================",
        "    VFX FORGE AI - ROBLOX LUAU CONTROLLER (3D MESH + PARTICLES)",
        f"    VFX: {project.name}",
        f"    Style: {project.style} | Durée: {duration}s | Couches: {len(project.layers)}",
        "    Généré automatiquement par VFX Forge AI Studio",
        "    ==================================================",
        "--]]",
        "",
        "local TweenService = game:GetService('TweenService')",
        "local Debris = game:GetService('Debris')",
        "local RunService = game:GetService('RunService')",
        "",
        f"local {clean_name} = {{}}",
        f"{clean_name}.__index = {clean_name}",
        "",
        f"-- Durée totale de l'effet",
        f"{clean_name}.Duration = {duration}",
        "",
        f"function {clean_name}.PlayAt(targetCFrame: CFrame): Model",
        f"    local vfxFolder = Instance.new('Model')",
        f"    vfxFolder.Name = '{clean_name}_Active'",
        f"    vfxFolder.Parent = workspace",
        "",
        "    local rootPart = Instance.new('Part')",
        "    rootPart.Name = 'VFXRoot'",
        "    rootPart.Anchored = true",
        "    rootPart.CanCollide = false",
        "    rootPart.CanTouch = false",
        "    rootPart.CanQuery = false",
        "    rootPart.Transparency = 1",
        "    rootPart.Size = Vector3.new(1, 1, 1)",
        "    rootPart.CFrame = targetCFrame",
        "    rootPart.Parent = vfxFolder",
        "    vfxFolder.PrimaryPart = rootPart",
        "",
    ]

    # Instantiate layers and timeline triggers
    for idx, layer in enumerate(project.layers):
        if not layer.enabled:
            continue
            
        offset = layer.offset_position or [0.0, 1.5, 0.0]
        start_t = layer.start_time
        layer_dur = layer.duration

        script_lines.append(f"    -- [[ COUCHE {idx + 1}: {layer.name} ({layer.type}) - Start: {start_t}s - Dur: {layer_dur}s ]]")
        
        # Attachment
        att_var = f"att_{idx + 1}"
        script_lines.append(f"    local {att_var} = Instance.new('Attachment')")
        script_lines.append(f"    {att_var}.Name = 'Att_{layer.name.replace(' ', '_')}'")
        script_lines.append(f"    {att_var}.Position = Vector3.new({offset[0]}, {offset[1]}, {offset[2]})")
        script_lines.append(f"    {att_var}.Parent = rootPart")
        script_lines.append("")

        # 1. Particles / Aura / Slash
        if layer.particle or layer.type in ['particle', 'slash', 'aura']:
            p = layer.particle
            if p:
                script_lines.append(f"    local emitter_{idx + 1} = Instance.new('ParticleEmitter')")
                tex_id = p.roblox_texture_id if p.roblox_texture_id else "rbxassetid://241594419"
                script_lines.append(f"    emitter_{idx + 1}.Texture = '{tex_id}'")
                script_lines.append(f"    emitter_{idx + 1}.Lifetime = NumberRange.new({max(0.05, p.lifetime - p.lifetime_spread)}, {p.lifetime + p.lifetime_spread})")
                script_lines.append(f"    emitter_{idx + 1}.Speed = NumberRange.new({max(0.0, p.speed - p.speed_spread)}, {p.speed + p.speed_spread})")
                script_lines.append(f"    emitter_{idx + 1}.Size = NumberSequence.new({p.size_start}, {p.size_end})")
                script_lines.append(f"    emitter_{idx + 1}.Transparency = NumberSequence.new({p.transparency_start}, {p.transparency_end})")
                script_lines.append(f"    emitter_{idx + 1}.LightEmission = {p.light_emission}")
                script_lines.append(f"    emitter_{idx + 1}.LightInfluence = {p.light_influence}")
                script_lines.append(f"    emitter_{idx + 1}.Drag = {p.drag}")
                script_lines.append(f"    emitter_{idx + 1}.Acceleration = Vector3.new({p.acceleration[0]}, {p.acceleration[1]}, {p.acceleration[2]})")
                script_lines.append(f"    emitter_{idx + 1}.Enabled = false")
                script_lines.append(f"    emitter_{idx + 1}.Parent = {att_var}")
                script_lines.append("")
                script_lines.append(f"    task.delay({start_t}, function()")
                script_lines.append(f"        if emitter_{idx + 1} and emitter_{idx + 1}.Parent then")
                script_lines.append(f"            emitter_{idx + 1}.Enabled = true")
                script_lines.append(f"            task.delay({layer_dur}, function()")
                script_lines.append(f"                if emitter_{idx + 1} and emitter_{idx + 1}.Parent then")
                script_lines.append(f"                    emitter_{idx + 1}.Enabled = false")
                script_lines.append("                end")
                script_lines.append("            end)")
                script_lines.append("        end")
                script_lines.append("    end)")
                script_lines.append("")

        # 2. Shockwave
        elif layer.shockwave or layer.type == 'shockwave':
            sw = layer.shockwave
            if sw:
                r, g, b = hex_to_rgb(sw.color)
                script_lines.append(f"    task.delay({start_t}, function()")
                script_lines.append("        local swMesh = Instance.new('Part')")
                script_lines.append("        swMesh.Name = 'ShockwaveMesh'")
                script_lines.append("        swMesh.Anchored = true")
                script_lines.append("        swMesh.CanCollide = false")
                script_lines.append("        swMesh.Material = Enum.Material.Neon")
                script_lines.append("        swMesh.Shape = Enum.PartType.Cylinder")
                script_lines.append(f"        swMesh.Color = Color3.fromRGB({r}, {g}, {b})")
                script_lines.append(f"        swMesh.Size = Vector3.new({sw.thickness}, {sw.outer_radius_start}, {sw.outer_radius_start})")
                script_lines.append(f"        swMesh.CFrame = targetCFrame * CFrame.new({offset[0]}, {offset[1]}, {offset[2]}) * CFrame.Angles(0, 0, math.rad(90))")
                script_lines.append("        swMesh.Transparency = 0.2")
                script_lines.append("        swMesh.Parent = vfxFolder")
                script_lines.append("")
                script_lines.append(f"        local swTween = TweenService:Create(swMesh, TweenInfo.new({layer_dur}, Enum.EasingStyle.Exponential, Enum.EasingDirection.Out), {{")
                script_lines.append(f"            Size = Vector3.new(0.05, {sw.outer_radius_end}, {sw.outer_radius_end}),")
                script_lines.append("            Transparency = 1")
                script_lines.append("        }})")
                script_lines.append("        swTween:Play()")
                script_lines.append("        swTween.Completed:Connect(function() swMesh:Destroy() end)")
                script_lines.append("    end)")
                script_lines.append("")

        # 3. Energy Orb
        elif layer.orb or layer.type == 'orb':
            orb = layer.orb
            if orb:
                r, g, b = hex_to_rgb(orb.color)
                script_lines.append(f"    task.delay({start_t}, function()")
                script_lines.append("        local orbPart = Instance.new('Part')")
                script_lines.append("        orbPart.Name = 'EnergyOrb'")
                script_lines.append("        orbPart.Shape = Enum.PartType.Ball")
                script_lines.append("        orbPart.Material = Enum.Material.Neon")
                script_lines.append(f"        orbPart.Color = Color3.fromRGB({r}, {g}, {b})")
                script_lines.append("        orbPart.Anchored = true")
                script_lines.append("        orbPart.CanCollide = false")
                script_lines.append(f"        orbPart.Size = Vector3.new(0.1, 0.1, 0.1)")
                script_lines.append(f"        orbPart.CFrame = targetCFrame * CFrame.new({offset[0]}, {offset[1]}, {offset[2]})")
                script_lines.append("        orbPart.Parent = vfxFolder")
                script_lines.append("")
                # Elastic expand then collapse
                script_lines.append(f"        local spawnTween = TweenService:Create(orbPart, TweenInfo.new({layer_dur * 0.25}, Enum.EasingStyle.Back, Enum.EasingDirection.Out), {{")
                script_lines.append(f"            Size = Vector3.new({orb.radius * 2}, {orb.radius * 2}, {orb.radius * 2})")
                script_lines.append("        }})")
                script_lines.append("        spawnTween:Play()")
                script_lines.append("")
                script_lines.append(f"        task.delay({layer_dur * 0.75}, function()")
                script_lines.append(f"            if orbPart and orbPart.Parent then")
                script_lines.append(f"                local vanishTween = TweenService:Create(orbPart, TweenInfo.new({layer_dur * 0.25}, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {{")
                script_lines.append("                    Size = Vector3.new(0.05, 0.05, 0.05),")
                script_lines.append("                    Transparency = 1")
                script_lines.append("                }})")
                script_lines.append("                vanishTween:Play()")
                script_lines.append("                vanishTween.Completed:Connect(function() orbPart:Destroy() end)")
                script_lines.append("            end")
                script_lines.append("        end)")
                script_lines.append("    end)")
                script_lines.append("")

        # 4. Debris Physics Rocks
        elif layer.debris or layer.type == 'debris':
            deb = layer.debris
            if deb:
                r, g, b = hex_to_rgb(deb.color)
                count = min(deb.rock_count, 12)
                script_lines.append(f"    task.delay({start_t}, function()")
                script_lines.append(f"        for rock_i = 1, {count} do")
                script_lines.append("            local rock = Instance.new('Part')")
                script_lines.append("            rock.Name = 'DebrisRock'")
                script_lines.append("            rock.Material = Enum.Material.Slate")
                script_lines.append(f"            rock.Color = Color3.fromRGB({r}, {g}, {b})")
                script_lines.append(f"            rock.Size = Vector3.new({deb.rock_size}, {deb.rock_size}, {deb.rock_size})")
                script_lines.append(f"            rock.CFrame = targetCFrame * CFrame.new({offset[0]}, {offset[1]}, {offset[2]})")
                script_lines.append("            rock.CanCollide = true")
                script_lines.append("            rock.Parent = vfxFolder")
                script_lines.append("")
                script_lines.append(f"            local angle = (rock_i / {count}) * math.pi * 2")
                script_lines.append(f"            local forceH = {deb.spread} * (0.8 + math.random() * 0.5)")
                script_lines.append(f"            local forceY = {deb.explosion_force} * (0.8 + math.random() * 0.4)")
                script_lines.append("            rock.AssemblyLinearVelocity = Vector3.new(math.cos(angle) * forceH, forceY, math.sin(angle) * forceH)")
                script_lines.append("            rock.AssemblyAngularVelocity = Vector3.new(math.random(-15, 15), math.random(-15, 15), math.random(-15, 15))")
                script_lines.append(f"            Debris:AddItem(rock, {layer_dur})")
                script_lines.append("        end")
                script_lines.append("    end)")
                script_lines.append("")

        # 5. Ground Fissure
        elif layer.fissure or layer.type == 'fissure':
            fis = layer.fissure
            if fis:
                r, g, b = hex_to_rgb(fis.glow_color)
                f_count = min(fis.crack_count, 6)
                script_lines.append(f"    task.delay({start_t}, function()")
                script_lines.append(f"        for fi = 1, {f_count} do")
                script_lines.append("            local crack = Instance.new('Part')")
                script_lines.append("            crack.Name = 'GroundFissure'")
                script_lines.append("            crack.Anchored = true")
                script_lines.append("            crack.CanCollide = false")
                script_lines.append("            crack.Material = Enum.Material.Neon")
                script_lines.append(f"            crack.Color = Color3.fromRGB({r}, {g}, {b})")
                script_lines.append(f"            crack.Size = Vector3.new({fis.width}, 0.05, 0.2)")
                script_lines.append(f"            local cAngle = (fi / {f_count}) * math.pi * 2 + math.rad(math.random(-15, 15))")
                script_lines.append(f"            crack.CFrame = targetCFrame * CFrame.new({offset[0]}, 0.02, {offset[2]}) * CFrame.Angles(0, cAngle, 0)")
                script_lines.append("            crack.Parent = vfxFolder")
                script_lines.append("")
                # Extend length
                script_lines.append(f"            local crackTween = TweenService:Create(crack, TweenInfo.new({layer_dur * 0.2}, Enum.EasingStyle.Exponential, Enum.EasingDirection.Out), {{")
                script_lines.append(f"                Size = Vector3.new({fis.width}, 0.05, {fis.length})")
                script_lines.append("            }})")
                script_lines.append("            crackTween:Play()")
                script_lines.append("")
                # Fade out
                script_lines.append(f"            task.delay({layer_dur * 0.6}, function()")
                script_lines.append("                if crack and crack.Parent then")
                script_lines.append(f"                    local fadeTween = TweenService:Create(crack, TweenInfo.new({layer_dur * 0.4}, Enum.EasingStyle.Quad, Enum.EasingDirection.In), {{")
                script_lines.append("                        Transparency = 1")
                script_lines.append("                    }})")
                script_lines.append("                    fadeTween:Play()")
                script_lines.append("                    fadeTween.Completed:Connect(function() crack:Destroy() end)")
                script_lines.append("                end")
                script_lines.append("            end)")
                script_lines.append("        end")
                script_lines.append("    end)")
                script_lines.append("")

        # 6. Point Light
        elif layer.light or layer.type == 'point_light':
            l = layer.light
            if l:
                lr, lg, lb = hex_to_rgb(l.color)
                script_lines.append(f"    task.delay({start_t}, function()")
                script_lines.append("        local light = Instance.new('PointLight')")
                script_lines.append(f"        light.Range = {l.range}")
                script_lines.append(f"        light.Brightness = {l.brightness}")
                script_lines.append(f"        light.Color = Color3.fromRGB({lr}, {lg}, {lb})")
                script_lines.append(f"        light.Shadows = {'true' if l.shadows else 'false'}")
                script_lines.append(f"        light.Parent = {att_var}")
                script_lines.append("")
                script_lines.append(f"        local lightTween = TweenService:Create(light, TweenInfo.new({layer_dur}, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {{")
                script_lines.append("            Brightness = 0,")
                script_lines.append("            Range = 0")
                script_lines.append("        }})")
                script_lines.append("        lightTween:Play()")
                script_lines.append("    end)")
                script_lines.append("")

    # Auto Debris cleanup
    script_lines.extend([
        "    -- Nettoyage automatique du VFX après émission",
        f"    Debris:AddItem(vfxFolder, {duration + 1.5})",
        "    return vfxFolder",
        "end",
        "",
        "-- Joue l'effet visuel attaché à un personnage",
        f"function {clean_name}.PlayOnCharacter(character: Model): Model?",
        "    local hrp = character:FindFirstChild('HumanoidRootPart') or character:FindFirstChild('Torso')",
        "    if hrp and hrp:IsA('BasePart') then",
        f"        return {clean_name}.PlayAt(hrp.CFrame)",
        "    end",
        "    return nil",
        "end",
        "",
        f"return {clean_name}",
    ])

    return "\n".join(script_lines)
