import React from 'react';
import { Play, Pause, Square, Plus, Trash2, Repeat, ChevronLeft, ChevronRight, SkipBack, SkipForward, Zap, RefreshCw } from 'lucide-react';
import { AnimationProject, R6PartName, R6_PARTS } from '../types/animation';

interface TimelineProps {
  currentProject: AnimationProject;
  currentTime: number;
  onTimeChange: (time: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  selectedPart: string | null;
  onSelectPart: (part: string | null) => void;
  onAddKeyframe: () => void;
  onDeleteKeyframe: (part: string, time: number) => void;
  onMoveKeyframe: (part: string, from: number, to: number) => void;
  isLooping: boolean;
  onToggleLoop: () => void;
  onAutoAnimatePose: () => void;
  onFlipDirection?: () => void;
  playbackSpeed: number;
  onChangePlaybackSpeed: (speed: number) => void;
}

export const TimelineUI: React.FC<TimelineProps> = ({
  currentProject,
  currentTime,
  onTimeChange,
  isPlaying,
  onTogglePlay,
  selectedPart,
  onSelectPart,
  onAddKeyframe,
  onDeleteKeyframe,
  onMoveKeyframe,
  isLooping,
  onToggleLoop,
  onAutoAnimatePose,
  onFlipDirection,
  playbackSpeed,
  onChangePlaybackSpeed
}) => {
  const duration = currentProject.duration;
  const fps = currentProject.fps;
  const totalFrames = Math.round(duration * fps);
  const currentFrame = Math.round(currentTime * fps);

  // Drag a diamond to retime a keyframe. Commit only on release so undo is one step.
  const startKeyframeDrag = (e: React.PointerEvent<HTMLDivElement>, part: string, from: number) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const element = e.currentTarget;
    const timeline = element.parentElement?.parentElement;
    if (!timeline) return;
    const rect = timeline.getBoundingClientRect();
    const startX = e.clientX;
    let destination = from;
    const move = (event: PointerEvent) => {
      if (Math.abs(event.clientX - startX) < 3) return;
      const seconds = ((event.clientX - rect.left) / rect.width) * duration;
      destination = Math.max(0, Math.min(duration, Math.round(seconds * fps) / fps));
      element.style.left = `${destination / duration * 100}%`;
      element.title = `${part} : ${destination.toFixed(3)}s`;
    };
    const finish = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      element.style.left = `${from / duration * 100}%`;
      if (Math.abs(destination - from) > 0.0001) onMoveKeyframe(part, from, destination);
      else { onTimeChange(from); onSelectPart(part); }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  };

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    onTimeChange(ratio * duration);
  };

  return (
    <div style={{ height: '260px', backgroundColor: '#0a0d14', borderTop: '1px solid #2a3346', display: 'flex', flexDirection: 'column', width: '100%', boxShadow: '0 -10px 30px rgba(0,0,0,0.5)', zIndex: 100, userSelect: 'none', position: 'relative' }}>
      {/* 1. Header Toolbar Controls */}
      <div style={{ height: '48px', padding: '0 16px', borderBottom: '1px solid #2a3346', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#141923' }}>
        {/* Left Side: Playback Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => onTimeChange(0)}
            title="Début (Touche Début)"
            style={{ backgroundColor: 'rgba(255,255,255,0.06)', color: '#d1d5db', border: '1px solid #2a3346', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <SkipBack style={{ width: '16px', height: '16px' }} />
          </button>

          <button
            onClick={onTogglePlay}
            style={{
              backgroundColor: isPlaying ? '#f59e0b' : '#00a2ff',
              color: isPlaying ? '#000000' : '#ffffff',
              fontWeight: 'bold',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              boxShadow: isPlaying ? '0 0 12px rgba(245,158,11,0.5)' : '0 0 12px rgba(0,162,255,0.4)',
              transition: 'all 0.2s'
            }}
          >
            {isPlaying ? <Pause style={{ width: '16px', height: '16px', fill: 'currentColor' }} /> : <Play style={{ width: '16px', height: '16px', fill: 'currentColor' }} />}
            <span>{isPlaying ? 'Pause' : 'Lecture'}</span>
          </button>

          <button
            onClick={() => onTimeChange(duration)}
            title="Fin (Touche Fin)"
            style={{ backgroundColor: 'rgba(255,255,255,0.06)', color: '#d1d5db', border: '1px solid #2a3346', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <SkipForward style={{ width: '16px', height: '16px' }} />
          </button>

          <button
            onClick={onToggleLoop}
            title={isLooping ? 'Boucle Active' : 'Boucle Désactivée'}
            style={{
              backgroundColor: isLooping ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.06)',
              color: isLooping ? '#60a5fa' : '#9ca3af',
              border: isLooping ? '1px solid #3b82f6' : '1px solid #2a3346',
              borderRadius: '6px',
              padding: '6px 10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Repeat style={{ width: '16px', height: '16px' }} />
          </button>

          <div style={{ height: '20px', width: '1px', backgroundColor: '#2a3346', margin: '0 4px' }} />

          {/* MAGIC AUTO-ANIMATE BUTTON */}
          <button
            onClick={onAutoAnimatePose}
            title="Convertit instantanément ta pose actuelle en une vraie animation fluide !"
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#ffffff',
              fontWeight: 'bold',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 18px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              boxShadow: '0 0 16px rgba(16,185,129,0.5)',
              transition: 'all 0.2s'
            }}
          >
            <span>✨ Animer cette Pose</span>
          </button>

          {/* FLIP DIRECTION (180°) BUTTON */}
          {onFlipDirection && (
            <button
              onClick={onFlipDirection}
              title="Inverse l'animation à 180° (bascule la direction face / dos)"
              style={{
                backgroundColor: 'rgba(168, 85, 247, 0.15)',
                color: '#c084fc',
                fontWeight: 'bold',
                border: '1px solid rgba(168, 85, 247, 0.35)',
                borderRadius: '6px',
                padding: '6px 12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                transition: 'all 0.2s'
              }}
            >
              <RefreshCw style={{ width: '14px', height: '14px' }} />
              <span>🔄 Inverser Direction (180°)</span>
            </button>
          )}

          {/* Regular Add Keyframe Button */}
          <button
            onClick={onAddKeyframe}
            style={{
              backgroundColor: 'rgba(255,255,255,0.08)',
              color: '#d1d5db',
              fontWeight: 'bold',
              border: '1px solid #2a3346',
              borderRadius: '6px',
              padding: '6px 14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              transition: 'all 0.2s'
            }}
          >
            <Plus style={{ width: '14px', height: '14px', strokeWidth: 3 }} />
            <span>+ Clé Manuelle (K)</span>
          </button>

          {/* Speed Selector Controls */}
          <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '6px', border: '1px solid #2a3346', padding: '3px 6px', gap: '3px', marginLeft: '4px' }}>
            <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 'bold', padding: '0 4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Zap style={{ width: '13px', height: '13px', color: '#f59e0b' }} />
              Vitesse :
            </span>
            {[0.25, 0.5, 1, 1.5, 2, 3].map((s) => (
              <button
                key={s}
                onClick={() => onChangePlaybackSpeed(s)}
                title={`Vitesse ${s}x`}
                style={{
                  backgroundColor: playbackSpeed === s ? '#00a2ff' : 'transparent',
                  color: playbackSpeed === s ? '#ffffff' : '#9ca3af',
                  fontWeight: playbackSpeed === s ? 'bold' : 'normal',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '3px 7px',
                  cursor: 'pointer',
                  fontSize: '11px',
                  transition: 'all 0.15s',
                  boxShadow: playbackSpeed === s ? '0 0 8px rgba(0,162,255,0.5)' : 'none'
                }}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Exact Frame / Time Status Counter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ backgroundColor: '#0d1117', border: '1px solid #2a3346', borderRadius: '6px', padding: '4px 10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#00a2ff', fontWeight: 'bold', fontSize: '13px', fontFamily: 'monospace' }}>
              F{currentFrame}
            </span>
            <span style={{ color: '#4b5563', fontSize: '11px' }}>/</span>
            <span style={{ color: '#9ca3af', fontSize: '12px', fontFamily: 'monospace' }}>
              {currentTime.toFixed(2)}s
            </span>
            <span style={{ color: '#4b5563', fontSize: '11px' }}>•</span>
            <span style={{ color: '#6b7280', fontSize: '11px', fontFamily: 'monospace' }}>
              {duration.toFixed(1)}s ({fps} FPS)
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Tracks & Ruler Container */}
      <div style={{ flex: 1, display: 'flex', overflowY: 'auto', backgroundColor: '#0e121a' }}>
        
        {/* Left Track Names Sidebar */}
        <div style={{ width: '180px', borderRight: '1px solid #2a3346', backgroundColor: '#141923', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
          <div style={{ height: '24px', borderBottom: '1px solid #2a3346', backgroundColor: '#161c28', padding: '0 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Pistes ({currentProject.rigType || 'R6'}) ({Object.keys(currentProject.tracks).length} Membres)
            </span>
          </div>

          {Object.keys(currentProject.tracks).map((part) => {
            const isSelected = selectedPart === part;
            return (
              <div
                key={part}
                onClick={() => onSelectPart(part)}
                style={{
                  height: '28px',
                  borderBottom: '1px solid #1f293d',
                  backgroundColor: isSelected ? 'rgba(0, 162, 255, 0.15)' : 'transparent',
                  color: isSelected ? '#00a2ff' : '#d1d5db',
                  padding: '0 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: isSelected ? 'bold' : 'normal',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s'
                }}
              >
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: isSelected ? '#00a2ff' : '#4b5563' }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{part}</span>
              </div>
            );
          })}
        </div>

        {/* Right Keyframes Timeline Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflowX: 'hidden' }}>
          
          {/* Top Ruler Bar */}
          <div
            onClick={handleTimelineClick}
            style={{
              height: '24px',
              borderBottom: '1px solid #2a3346',
              backgroundColor: '#161c28',
              position: 'relative',
              cursor: 'pointer'
            }}
          >
            {/* Frame Tick Marks */}
            {Array.from({ length: totalFrames + 1 }).map((_, f) => {
              if (f % 6 !== 0) return null;
              const leftPct = (f / totalFrames) * 100;
              const isMajor = f % 12 === 0;
              return (
                <div
                  key={f}
                  style={{
                    position: 'absolute',
                    left: `${leftPct}%`,
                    top: 0,
                    bottom: 0,
                    width: '1px',
                    backgroundColor: isMajor ? '#3b475d' : '#232d3f',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '2px 0'
                  }}
                >
                  <span style={{ fontSize: '9px', color: isMajor ? '#9ca3af' : '#4b5563', paddingLeft: '3px', fontFamily: 'monospace' }}>
                    {f}F
                  </span>
                  <div style={{ height: isMajor ? '6px' : '3px', width: '1px', backgroundColor: isMajor ? '#60a5fa' : '#3b475d' }} />
                </div>
              );
            })}

            {/* Playhead Marker on Ruler */}
            <div
              style={{
                position: 'absolute',
                left: `${(currentTime / duration) * 100}%`,
                top: 0,
                bottom: 0,
                width: '2px',
                backgroundColor: '#00a2ff',
                boxShadow: '0 0 8px #00a2ff',
                zIndex: 30
              }}
            >
              <div
                style={{
                  width: '10px',
                  height: '10px',
                  backgroundColor: '#00a2ff',
                  transform: 'translateX(-4px) rotate(45deg)',
                  position: 'absolute',
                  top: '-4px'
                }}
              />
            </div>
          </div>

          {/* Tracks Keyframes Rows */}
          <div
            onClick={handleTimelineClick}
            style={{ flex: 1, position: 'relative', cursor: 'pointer' }}
          >
            {/* Background Grid Lines */}
            {Array.from({ length: totalFrames + 1 }).map((_, f) => {
              if (f % 12 !== 0) return null;
              const leftPct = (f / totalFrames) * 100;
              return (
                <div
                  key={f}
                  style={{
                    position: 'absolute',
                    left: `${leftPct}%`,
                    top: 0,
                    bottom: 0,
                    width: '1px',
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    pointerEvents: 'none'
                  }}
                />
              );
            })}

            {/* Render Rows for each Part (R6 or R15) */}
            {Object.keys(currentProject.tracks).map((part) => {
              const isSelected = selectedPart === part;
              const track = currentProject.tracks[part];
              const keyframes = track?.keyframes || [];

              return (
                <div
                  key={part}
                  style={{
                    height: '28px',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    backgroundColor: isSelected ? 'rgba(0, 162, 255, 0.06)' : 'transparent',
                    position: 'relative'
                  }}
                >
                  {/* Diamonds for Keyframes */}
                  {keyframes.map((k, idx) => {
                    const leftPct = (k.time / duration) * 100;
                    const isNearCurrent = Math.abs(k.time - currentTime) < 0.04;

                    return (
                      <div
                        key={idx}
                        onPointerDown={(e) => startKeyframeDrag(e, part, k.time)}
                        onClick={(e) => {
                          e.stopPropagation();
                          onTimeChange(k.time);
                          onSelectPart(part);
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onDeleteKeyframe(part, k.time);
                        }}
                        title={`Glisser pour déplacer • ${part} à ${k.time.toFixed(2)}s • Clic droit : supprimer`}
                        style={{
                          position: 'absolute',
                          left: `${leftPct}%`,
                          top: '50%',
                          width: isNearCurrent ? '12px' : '9px',
                          height: isNearCurrent ? '12px' : '9px',
                          backgroundColor: isNearCurrent ? '#f59e0b' : '#00a2ff',
                          borderRadius: '2px',
                          transform: 'translate(-50%, -50%) rotate(45deg)',
                          boxShadow: isNearCurrent ? '0 0 10px #f59e0b' : '0 0 6px rgba(0, 162, 255, 0.6)',
                          cursor: 'grab',
                          touchAction: 'none',
                          zIndex: 10,
                          transition: 'all 0.1s'
                        }}
                      />
                    );
                  })}
                </div>
              );
            })}

            {/* Vertical Playhead Cursor Line across all tracks */}
            <div
              style={{
                position: 'absolute',
                left: `${(currentTime / duration) * 100}%`,
                top: 0,
                bottom: 0,
                width: '2px',
                backgroundColor: '#00a2ff',
                boxShadow: '0 0 10px #00a2ff',
                pointerEvents: 'none',
                zIndex: 20
              }}
            />
          </div>

        </div>

      </div>
    </div>
  );
};
