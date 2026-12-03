import React from 'react';
import { Download, Code, Sparkles, Move, RotateCw, RefreshCw, Plus, Layers, Zap, Bot, Activity } from 'lucide-react';
import { AnimationProject, R6PartName, R6_PARTS } from '../types/animation';
import { PRESET_ANIMATIONS } from '../utils/presets';

interface SidebarProps {
  currentProject: AnimationProject;
  onLoadPreset: (presetKey: string) => void;
  selectedPart: string | null;
  onSelectPart: (part: any) => void;
  transformMode: 'translate' | 'rotate';
  onSetTransformMode: (mode: 'translate' | 'rotate') => void;
  snapAngle: number;
  onSetSnapAngle: (angle: number) => void;
  onExportGLB: () => void;
  onExportLua: () => void;
  currentRotation: [number, number, number];
  currentPosition: [number, number, number];
  duration: number;
  onSetDuration: (d: number) => void;
  fps: number;
  onSetFps: (f: number) => void;
  onOpenTechStackModal: () => void;
  onResetPose: () => void;
  onNewBlankAnimation: () => void;
  onOpenAIModal: () => void;
  onOpenDiagnosticModal?: () => void;
  rigType: 'R6' | 'R15';
  onToggleRigType: (rig: 'R6' | 'R15') => void;
}

export const SidebarPanel: React.FC<SidebarProps> = ({
  currentProject,
  onLoadPreset,
  selectedPart,
  onSelectPart,
  transformMode,
  onSetTransformMode,
  snapAngle,
  onSetSnapAngle,
  onExportGLB,
  onExportLua,
  currentRotation,
  currentPosition,
  duration,
  onSetDuration,
  fps,
  onSetFps,
  onOpenTechStackModal,
  onResetPose,
  onNewBlankAnimation,
  onOpenAIModal,
  onOpenDiagnosticModal,
  rigType,
  onToggleRigType
}) => {
  return (
    <div
      style={{
        width: '330px',
        height: '100%',
        backgroundColor: '#121721',
        borderLeft: '1px solid #232c3d',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        color: '#e5e7eb',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}
    >
      {/* 1. Header Toolbar */}
      <div
        style={{
          padding: '14px 16px',
          borderBottom: '1px solid #232c3d',
          backgroundColor: '#171e2c',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Rig Type Toggle Switch */}
          <div style={{ display: 'flex', backgroundColor: '#0e141f', padding: '2px', borderRadius: '7px', border: '1px solid #2a3346' }}>
            <button
              onClick={() => onToggleRigType('R6')}
              style={{
                backgroundColor: rigType === 'R6' ? '#00a2ff' : 'transparent',
                color: '#ffffff',
                border: 'none',
                borderRadius: '5px',
                padding: '4px 8px',
                fontSize: '11px',
                fontWeight: '900',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: rigType === 'R6' ? '0 0 10px rgba(0,162,255,0.5)' : 'none'
              }}
            >
              R6
            </button>
            <button
              onClick={() => onToggleRigType('R15')}
              style={{
                backgroundColor: rigType === 'R15' ? '#00a2ff' : 'transparent',
                color: '#ffffff',
                border: 'none',
                borderRadius: '5px',
                padding: '4px 8px',
                fontSize: '11px',
                fontWeight: '900',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: rigType === 'R15' ? '0 0 10px rgba(0,162,255,0.5)' : 'none'
              }}
            >
              R15
            </button>
          </div>
          <div>
            <h1 style={{ fontSize: '13px', fontWeight: 'bold', color: '#ffffff', margin: 0, letterSpacing: '0.3px' }}>
              Roblox Studio Anim
            </h1>
            <div style={{ fontSize: '10px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
              60 FPS • C++ • Rust • Luau
            </div>
          </div>
        </div>

        <button
          onClick={onOpenTechStackModal}
          style={{
            padding: '5px 9px',
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid #2a3346',
            borderRadius: '6px',
            fontSize: '11px',
            color: '#9ca3af',
            cursor: 'pointer'
          }}
          title="Voir la structure technique"
        >
          Tech
        </button>
      </div>

      {/* 2. Main Controls Scrollable Section */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '18px', flex: 1 }}>
        
        {/* Studio IA Prompt Section */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(147, 51, 234, 0.12) 0%, rgba(6, 182, 212, 0.12) 100%)',
          border: '1px solid rgba(168, 85, 247, 0.3)',
          borderRadius: '10px',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 'bold', color: '#c084fc', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <Bot style={{ width: '15px', height: '15px', color: '#a855f7' }} />
              <span>Studio IA (Prompt)</span>
            </div>
            <span style={{ fontSize: '9px', fontWeight: 'bold', backgroundColor: 'rgba(168, 85, 247, 0.25)', color: '#d8b4fe', padding: '2px 6px', borderRadius: '10px', border: '1px solid rgba(168, 85, 247, 0.4)' }}>
              Gemini • GPT • Claude
            </span>
          </div>
          <button
            onClick={onOpenAIModal}
            style={{
              padding: '9px 12px',
              background: 'linear-gradient(135deg, #9333ea 0%, #4f46e5 50%, #06b6d4 100%)',
              border: 'none',
              borderRadius: '8px',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: '0 4px 15px rgba(147, 51, 234, 0.35)',
              transition: 'all 0.15s'
            }}
          >
            <Sparkles style={{ width: '14px', height: '14px' }} />
            <span>⚡ Générer une Anim par IA</span>
          </button>

          {onOpenDiagnosticModal && (
            <button
              onClick={onOpenDiagnosticModal}
              style={{
                padding: '6px 10px',
                backgroundColor: 'rgba(0, 162, 255, 0.1)',
                border: '1px solid rgba(0, 162, 255, 0.25)',
                borderRadius: '6px',
                color: '#60a5fa',
                fontWeight: '600',
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.15s'
              }}
              title="Inspecter les coordonnées et synchroniser l'animation en direct avec l'assistant"
            >
              <Activity style={{ width: '13px', height: '13px' }} />
              <span>🔍 Diagnostic & Télémétrie (/get)</span>
            </button>
          )}
        </div>

        {/* Presets Section */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles style={{ width: '14px', height: '14px', color: '#f59e0b' }} />
              <span>Animations Préréglées</span>
            </label>
            <button
              onClick={onNewBlankAnimation}
              style={{
                fontSize: '11px',
                backgroundColor: 'rgba(0,162,255,0.15)',
                color: '#00a2ff',
                border: '1px solid rgba(0,162,255,0.3)',
                padding: '3px 8px',
                borderRadius: '6px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '3px'
              }}
              title="Créer une animation vierge (0s)"
            >
              <Plus style={{ width: '12px', height: '12px' }} />
              + Vierge
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            {Object.entries(PRESET_ANIMATIONS).map(([key, p]) => (
              <button
                key={key}
                onClick={() => onLoadPreset(key)}
                style={{
                  padding: '9px 8px',
                  backgroundColor: '#192231',
                  border: '1px solid #263347',
                  borderRadius: '7px',
                  color: '#e5e7eb',
                  fontSize: '11px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.15s',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {p.name.replace('R6 ', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Transform Mode (Rotation / Position) */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Move style={{ width: '14px', height: '14px', color: '#00a2ff' }} />
              <span>Outil 3D (Gizmo)</span>
            </label>
            <button
              onClick={onResetPose}
              style={{
                fontSize: '11px',
                color: '#f59e0b',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontWeight: 'bold'
              }}
              title="Remettre le bonhomme en pose T droite"
            >
              <RefreshCw style={{ width: '11px', height: '11px' }} />
              Reset Pose
            </button>
          </div>

          <div style={{ display: 'flex', gap: '6px', backgroundColor: '#171e2c', padding: '4px', borderRadius: '8px', border: '1px solid #232c3d' }}>
            <button
              onClick={() => onSetTransformMode('rotate')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: transformMode === 'rotate' ? '#00a2ff' : 'transparent',
                color: transformMode === 'rotate' ? '#ffffff' : '#9ca3af',
                fontWeight: 'bold',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                boxShadow: transformMode === 'rotate' ? '0 2px 8px rgba(0,162,255,0.4)' : 'none',
                transition: 'all 0.15s'
              }}
            >
              <RotateCw style={{ width: '13px', height: '13px' }} />
              <span>Rotation</span>
            </button>
            <button
              onClick={() => onSetTransformMode('translate')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: transformMode === 'translate' ? '#00a2ff' : 'transparent',
                color: transformMode === 'translate' ? '#ffffff' : '#9ca3af',
                fontWeight: 'bold',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                boxShadow: transformMode === 'translate' ? '0 2px 8px rgba(0,162,255,0.4)' : 'none',
                transition: 'all 0.15s'
              }}
            >
              <Move style={{ width: '13px', height: '13px' }} />
              <span>Position</span>
            </button>
          </div>
        </div>

        {/* Snap Angle Slider */}
        <div style={{ backgroundColor: '#171e2c', padding: '12px', borderRadius: '8px', border: '1px solid #232c3d' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase' }}>
              Accrochage Angle (Snap)
            </label>
            <span style={{ fontSize: '12px', color: '#00a2ff', fontWeight: 'bold', fontFamily: 'monospace' }}>
              {snapAngle}°
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="90"
            step="5"
            value={snapAngle}
            onChange={(e) => onSetSnapAngle(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#00a2ff', cursor: 'pointer' }}
          />
        </div>

        {/* Selected Part & READ-ONLY Transform Display */}
        <div style={{ backgroundColor: '#171e2c', padding: '12px', borderRadius: '8px', border: '1px solid #232c3d' }}>
          <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>
            Membre ({rigType}) Sélectionné
          </label>
          <select
            value={selectedPart || ''}
            onChange={(e) => onSelectPart(e.target.value || null)}
            style={{
              width: '100%',
              backgroundColor: '#121721',
              border: '1px solid #2a3346',
              borderRadius: '6px',
              padding: '8px 10px',
              fontSize: '12px',
              color: '#ffffff',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="">-- Aucun Membre Sélectionné --</option>
            {Object.keys(currentProject.tracks).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {/* READ-ONLY XYZ Angle Display (No direct editing, non-touchable) */}
          {selectedPart && (
            <div style={{ marginTop: '12px' }}>
              <div style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '6px', fontWeight: 'bold' }}>
                Angles Actuels (Lecture Seule) :
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                {['X', 'Y', 'Z'].map((axis, i) => (
                  <div
                    key={axis}
                    style={{
                      backgroundColor: '#121721',
                      padding: '6px 4px',
                      borderRadius: '6px',
                      border: '1px solid #232c3d',
                      textAlign: 'center',
                      userSelect: 'none'
                    }}
                  >
                    <span style={{ fontSize: '10px', color: '#9ca3af', fontWeight: 'bold' }}>{axis}: </span>
                    <span style={{ fontSize: '12px', color: '#00a2ff', fontWeight: 'bold', fontFamily: 'monospace' }}>
                      {Math.round(currentRotation[i])}°
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Project Duration & FPS Settings */}
        <div style={{ backgroundColor: '#171e2c', padding: '12px', borderRadius: '8px', border: '1px solid #232c3d' }}>
          <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '10px', display: 'block' }}>
            Paramètres Animation
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '11px', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>Durée (sec)</span>
              <input
                type="number"
                step="0.1"
                min="0.5"
                max="10"
                value={duration}
                onChange={(e) => onSetDuration(Number(e.target.value))}
                style={{
                  width: '100%',
                  backgroundColor: '#121721',
                  border: '1px solid #2a3346',
                  borderRadius: '6px',
                  padding: '6px 8px',
                  color: '#ffffff',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <span style={{ fontSize: '11px', color: '#9ca3af', display: 'block', marginBottom: '4px' }}>FPS (60 Par Défaut)</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {[30, 60].map((f) => (
                  <button
                    key={f}
                    onClick={() => onSetFps(f)}
                    style={{
                      flex: 1,
                      backgroundColor: fps === f ? '#00a2ff' : '#121721',
                      color: fps === f ? '#ffffff' : '#9ca3af',
                      fontWeight: fps === f ? 'bold' : 'normal',
                      border: '1px solid #2a3346',
                      borderRadius: '5px',
                      padding: '5px 0',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontFamily: 'monospace'
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Export Section (Bottom Fixed) */}
      <div
        style={{
          padding: '16px',
          borderTop: '1px solid #232c3d',
          backgroundColor: '#171e2c',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}
      >
        <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Exportation Finale
        </label>

        {/* Main Roblox Studio Luau Export Button */}
        <button
          onClick={onExportLua}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#ffffff',
            fontWeight: 'bold',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 16px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '13px',
            boxShadow: '0 4px 15px rgba(16,185,129,0.35)',
            transition: 'all 0.2s'
          }}
        >
          <Code style={{ width: '18px', height: '18px' }} />
          <span>Script Roblox Studio (Luau)</span>
        </button>

        {/* Secondary GLB Export Button */}
        <button
          onClick={onExportGLB}
          style={{
            width: '100%',
            backgroundColor: '#121721',
            color: '#9ca3af',
            border: '1px solid #2a3346',
            borderRadius: '8px',
            padding: '8px 16px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: '500',
            transition: 'all 0.15s'
          }}
        >
          <Download style={{ width: '14px', height: '14px' }} />
          <span>Exporter 3D GLB (Blender)</span>
        </button>
      </div>
    </div>
  );
};
