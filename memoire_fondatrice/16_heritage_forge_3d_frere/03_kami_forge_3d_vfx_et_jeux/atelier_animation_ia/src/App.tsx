import { AgentRemoteConsole } from './components/AgentRemoteConsole';
import { enhanceAnimationToAAA } from './utils/biomechanicalEngine';
import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Viewport3D } from './components/Viewport3D';
import { TimelineUI } from './components/TimelineUI';
import { SidebarPanel } from './components/SidebarPanel';
import { TechStackModal } from './components/TechStackModal';
import { AIAnimatorModal } from './components/AIAnimatorModal';
import { DiagnosticModal } from './components/DiagnosticModal';
import { AnimationProject, JointTrack, R6PartName, R6_PARTS, RigType, createEmptyProject } from './types/animation';
import { PRESET_ANIMATIONS } from './utils/presets';
import { exportToGLB, exportToRobloxLuaScript } from './utils/exporter';
import { syncAnimationTelemetry } from './utils/telemetry';
import confetti from 'canvas-confetti';

const PROJECT_STORAGE_KEY = 'roblox_anim_creator_project_v2';

function isValidProject(value: unknown): value is AnimationProject {
  if (!value || typeof value !== 'object') return false;
  const project = value as AnimationProject;
  if (typeof project.name !== 'string' || !project.name.trim() || project.name.length > 200 ||
      !Number.isFinite(project.duration) || project.duration <= 0 || project.duration > 3600 ||
      !Number.isFinite(project.fps) || project.fps < 1 || project.fps > 240 ||
      !project.tracks || typeof project.tracks !== 'object' || Array.isArray(project.tracks) ||
      Object.keys(project.tracks).length > 100) return false;
  return Object.values(project.tracks).every(track =>
    track && Array.isArray(track.keyframes) && track.keyframes.length <= 10000 &&
    track.keyframes.every(k =>
      Number.isFinite(k.time) && k.time >= 0 && k.time <= project.duration &&
      Array.isArray(k.position) && k.position.length === 3 && k.position.every(Number.isFinite) &&
      Array.isArray(k.rotation) && k.rotation.length === 3 && k.rotation.every(Number.isFinite)));
}

function loadSavedProject(): AnimationProject {
  try {
    const raw = localStorage.getItem(PROJECT_STORAGE_KEY);
    if (!raw) return PRESET_ANIMATIONS.tpose;
    const parsed: unknown = JSON.parse(raw);
    return isValidProject(parsed) ? parsed : PRESET_ANIMATIONS.tpose;
  } catch {
    return PRESET_ANIMATIONS.tpose;
  }
}

const projectButtonStyle: React.CSSProperties = { background: '#293548', border: '1px solid #475569', borderRadius: 6, padding: '6px 10px', color: '#f1f5f9', cursor: 'pointer', fontSize: 12 };

export const App: React.FC = () => {
  const [currentProject, setCurrentProject] = useState<AnimationProject>(loadSavedProject);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLooping, setIsLooping] = useState<boolean>(true);
  const [rigType, setRigType] = useState<RigType>(() => currentProject.rigType === 'R15' ? 'R15' : 'R6');
  const [selectedPart, setSelectedPart] = useState<string | null>('Right Arm');
  const [transformMode, setTransformMode] = useState<'translate' | 'rotate'>('rotate');
  const [snapAngle, setSnapAngle] = useState<number>(0);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [ikEnabled, setIkEnabled] = useState<boolean>(false);
  
  // Modal & History States
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [luaScriptContent, setLuaScriptContent] = useState<string>('');
  const [isTechStackModalOpen, setIsTechStackModalOpen] = useState<boolean>(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState<boolean>(false);
  const [isDiagnosticModalOpen, setIsDiagnosticModalOpen] = useState<boolean>(false);

  const handleToggleRigType = (newRig: RigType) => {
    setRigType(newRig);
    const empty = createEmptyProject(newRig === 'R15' ? "Nouvelle Animation R15" : "Nouvelle Animation R6", newRig);
    setCurrentProject(empty);
    setSelectedPart(newRig === 'R15' ? 'RightUpperArm' : 'Right Arm');
    pushToHistory(empty);
  };

  // Undo / Redo History Stack
  const [history, setHistory] = useState<AnimationProject[]>(() => [currentProject]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const importInputRef = useRef<HTMLInputElement>(null);
  const historyIndexRef = useRef(0);
  historyIndexRef.current = historyIndex;

  const downloadProjectJSON = () => {
    const blob = new Blob([JSON.stringify(currentProject, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentProject.name.replace(/[^a-z0-9_-]+/gi, '_') || 'animation'}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importProjectJSON = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw new Error('Fichier trop volumineux (5 Mo maximum).');
      const parsed: unknown = JSON.parse(await file.text());
      if (!isValidProject(parsed)) throw new Error('Format de projet invalide.');
      const project = parsed as AnimationProject;
      setRigType(project.rigType === 'R15' ? 'R15' : 'R6');
      setSelectedPart(Object.keys(project.tracks)[0] || null);
      setIsPlaying(false);
      setCurrentTime(0);
      pushToHistory(project);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Impossible de lire le projet.');
    } finally {
      event.target.value = '';
    }
  };

  // Playback timer tick with speed multiplier
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      const lastTick = { current: performance.now() };
      interval = setInterval(() => {
        const now = performance.now();
        const elapsed = Math.min((now - lastTick.current) / 1000, 0.25);
        lastTick.current = now;
        setCurrentTime((prev) => {
          const next = prev + elapsed * playbackSpeed;
          if (next >= currentProject.duration) {
            if (isLooping) return 0;
            setIsPlaying(false);
            return currentProject.duration;
          }
          return Math.min(next, currentProject.duration);
        });
      }, 1000 / currentProject.fps);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentProject.duration, currentProject.fps, isLooping, playbackSpeed]);

  // Persist edits locally so a refresh does not erase the current animation.
  useEffect(() => {
    try {
      localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(currentProject));
    } catch (error) {
      console.warn('Sauvegarde locale indisponible :', error);
    }
  }, [currentProject]);

  // Auto-sync animation state with telemetry file for real-time AI inspection
  useEffect(() => {
    syncAnimationTelemetry(currentProject);
  }, [currentProject]);

  // Keyboard Shortcuts (K = Add Keyframe, Space = Play/Pause, Ctrl+Z = Undo, Ctrl+Y = Redo)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'Escape') {
        setIsExportModalOpen(false);
        setIsTechStackModalOpen(false);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        const step = (e.shiftKey ? 10 : 1) / currentProject.fps;
        setCurrentTime(t => Math.max(0, Math.min(currentProject.duration, t + (e.code === 'ArrowRight' ? step : -step))));
      } else if (e.code === 'KeyK') {
        handleAddKeyframe();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPart, currentTime, currentProject, history, historyIndex, isPlaying]);

  const handleTogglePlay = () => {
    setIsPlaying((prev) => {
      if (!prev) {
        // If starting playback and near the end or at a finished keyframe, restart cleanly from 0
        if (currentTime >= currentProject.duration - 0.08) {
          setCurrentTime(0);
        }
      }
      return !prev;
    });
  };

  const pushToHistory = (newProject: AnimationProject) => {
    setHistory((prev) => {
      const updated = prev.slice(0, historyIndexRef.current + 1);
      const next = [...updated, newProject].slice(-100);
      historyIndexRef.current = next.length - 1;
      setHistoryIndex(historyIndexRef.current);
      return next;
    });
    setCurrentProject(newProject);
  };

  const handleMoveKeyframe = (part: string, from: number, to: number) => {
    const track = currentProject.tracks[part];
    if (!track || !Number.isFinite(to) || from === to) return;
    const destination = Math.max(0, Math.min(currentProject.duration, Math.round(to * currentProject.fps) / currentProject.fps));
    // Prevent overlapping keys and keep each track sorted for correct interpolation.
    if (track.keyframes.some(k => Math.abs(k.time - destination) < 0.00001 && Math.abs(k.time - from) > 0.00001)) return;
    const updated = track.keyframes.map(k => Math.abs(k.time - from) < 0.00001 ? { ...k, time: destination } : k)
      .sort((a, b) => a.time - b.time);
    pushToHistory({ ...currentProject, tracks: { ...currentProject.tracks, [part]: { ...track, keyframes: updated } } });
    setCurrentTime(destination);
    setSelectedPart(part);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIdx = historyIndex - 1;
      setHistoryIndex(prevIdx);
      setCurrentProject(history[prevIdx]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      setCurrentProject(history[nextIdx]);
    }
  };

  // Pose Capturer Ref from Viewport3D
  const poseCapturerRef = useRef<(() => Record<string, { position: [number, number, number], rotation: [number, number, number], quaternion: [number, number, number, number] }>) | null>(null);

  const handleAddKeyframe = () => {
    const targetTime = currentTime;
    const liveTransforms = poseCapturerRef.current ? poseCapturerRef.current() : null;

    // Only keyframe the selected part (or all if none selected)
    const partsToKeyframe: string[] = selectedPart ? [selectedPart] : Object.keys(currentProject.tracks);

    const updatedTracks = { ...currentProject.tracks };

    partsToKeyframe.forEach((part: string) => {
      const track = updatedTracks[part] || { jointName: part, keyframes: [] };
      
      let currentPos: [number, number, number] = [0, 0, 0];
      let currentRot: [number, number, number] = [0, 0, 0];
      let currentQuat: [number, number, number, number] | undefined = undefined;

      if (liveTransforms && liveTransforms[part]) {
        currentPos = liveTransforms[part].position;
        currentRot = liveTransforms[part].rotation;
        currentQuat = liveTransforms[part].quaternion;
      }

      let newKeyframes = [...track.keyframes];

      // If adding a keyframe at t > 0 and no keyframe exists at t = 0, automatically ensure base neutral keyframe at t = 0!
      if (!newKeyframes.some((k) => Math.abs(k.time - 0) < 0.04) && targetTime > 0.05) {
        newKeyframes.push({
          time: 0,
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          quaternion: [0, 0, 0, 1],
          easing: 'easeInOut'
        });
      }

      const existingIdx = newKeyframes.findIndex((k) => Math.abs(k.time - targetTime) < 0.04);
      if (existingIdx >= 0) {
        newKeyframes[existingIdx] = {
          ...newKeyframes[existingIdx],
          time: targetTime,
          position: currentPos,
          rotation: currentRot,
          quaternion: currentQuat || newKeyframes[existingIdx].quaternion
        };
      } else {
        newKeyframes.push({
          time: targetTime,
          position: currentPos,
          rotation: currentRot,
          quaternion: currentQuat,
          easing: 'easeInOut'
        });
      }

      newKeyframes.sort((a, b) => a.time - b.time);
      updatedTracks[part] = { ...track, keyframes: newKeyframes };
    });

    const nextProject = {
      ...currentProject,
      tracks: updatedTracks
    };
    pushToHistory(nextProject);
  };

  const handleDeleteKeyframe = (part: string, time: number) => {
    setCurrentProject((prev) => {
      const track = prev.tracks[part];
      if (!track) return prev;
      return {
        ...prev,
        tracks: {
          ...prev.tracks,
          [part]: {
            ...track,
            keyframes: track.keyframes.filter((k) => Math.abs(k.time - time) >= 0.01)
          }
        }
      };
    });
  };

  const handleUpdateTransform = (part: string, pos: [number, number, number], rot: [number, number, number], quat?: [number, number, number, number]) => {
    const targetTime = Number(currentTime.toFixed(3));

    setCurrentProject((prevProj) => {
      const track = prevProj.tracks[part] || { jointName: part, keyframes: [] };
      let newKeyframes = [...track.keyframes];

      // Dynamically auto-expand duration if user works beyond current duration limit
      let projectDuration = prevProj.duration;
      if (targetTime > projectDuration) {
        projectDuration = Math.ceil(targetTime * 10) / 10;
      }

      // If keyframe exists within 0.08s, overwrite it cleanly
      const existingIdx = newKeyframes.findIndex((k) => Math.abs(k.time - targetTime) < 0.08);

      if (existingIdx >= 0) {
        newKeyframes[existingIdx] = {
          ...newKeyframes[existingIdx],
          time: targetTime,
          position: pos,
          rotation: rot,
          quaternion: quat || newKeyframes[existingIdx].quaternion
        };
      } else {
        newKeyframes.push({
          time: targetTime,
          position: pos,
          rotation: rot,
          quaternion: quat,
          easing: 'easeInOut'
        });
      }

      newKeyframes.sort((a, b) => a.time - b.time);

      const nextProject: AnimationProject = {
        ...prevProj,
        duration: projectDuration,
        tracks: {
          ...prevProj.tracks,
          [part]: { ...track, keyframes: newKeyframes }
        }
      };

      setHistory((prevH) => {
        const updated = prevH.slice(0, historyIndex + 1);
        return [...updated, nextProject];
      });
      setHistoryIndex((prevIdx) => prevIdx + 1);

      return nextProject;
    });
  };

  const handleAutoAnimatePose = () => {
    const liveTransforms = poseCapturerRef.current ? poseCapturerRef.current() : null;
    const currentDur = currentProject.duration || 2.0;
    const midPoint = Number((currentDur / 2).toFixed(2));
    const targetTime = Number(currentTime.toFixed(3));
    const activePartsList = Object.keys(currentProject.tracks);

    // Clone all existing tracks so NO previous animation is EVER lost!
    const updatedTracks: Record<string, JointTrack> = {};
    activePartsList.forEach((part) => {
      const existingTrack = currentProject.tracks[part];
      updatedTracks[part] = {
        jointName: part,
        keyframes: existingTrack?.keyframes ? [...existingTrack.keyframes] : []
      };
    });

    activePartsList.forEach((part: string) => {
      let customPos: [number, number, number] = [0, 0, 0];
      let customRot: [number, number, number] = [0, 0, 0];
      let customQuat: [number, number, number, number] | undefined = undefined;

      if (liveTransforms && liveTransforms[part]) {
        customPos = liveTransforms[part].position;
        customRot = liveTransforms[part].rotation;
        customQuat = liveTransforms[part].quaternion;
      }

      const hasMovement =
        Math.abs(customRot[0]) > 0.5 ||
        Math.abs(customRot[1]) > 0.5 ||
        Math.abs(customRot[2]) > 0.5 ||
        Math.abs(customPos[0]) > 0.05 ||
        Math.abs(customPos[1]) > 0.05 ||
        Math.abs(customPos[2]) > 0.05;

      const track = updatedTracks[part];
      let kfs = [...track.keyframes];

      if (hasMovement) {
        // Determine the pose timestamp
        const keyTime = (targetTime > 0.05 && targetTime < currentDur - 0.05) ? targetTime : midPoint;
        
        // Build or update complete fluid loop: Rest (0s) -> Pose (keyTime) -> Rest (currentDur)
        // 1. Ensure rest at 0s
        const idx0 = kfs.findIndex((k) => Math.abs(k.time - 0) < 0.04);
        if (idx0 >= 0) {
          kfs[idx0] = { time: 0, position: [0, 0, 0], rotation: [0, 0, 0], quaternion: [0, 0, 0, 1], easing: 'easeInOut' };
        } else {
          kfs.push({ time: 0, position: [0, 0, 0], rotation: [0, 0, 0], quaternion: [0, 0, 0, 1], easing: 'easeInOut' });
        }

        // 2. Set user pose at keyTime
        const idxKey = kfs.findIndex((k) => Math.abs(k.time - keyTime) < 0.08);
        if (idxKey >= 0) {
          kfs[idxKey] = {
            ...kfs[idxKey],
            time: keyTime,
            position: customPos,
            rotation: customRot,
            quaternion: customQuat || kfs[idxKey].quaternion,
            easing: 'easeInOut'
          };
        } else {
          kfs.push({
            time: keyTime,
            position: customPos,
            rotation: customRot,
            quaternion: customQuat,
            easing: 'easeInOut'
          });
        }

        // 3. Ensure return to rest at currentDur for a 100% seamless, continuous, smooth loop
        const idxEnd = kfs.findIndex((k) => Math.abs(k.time - currentDur) < 0.04);
        if (idxEnd >= 0) {
          kfs[idxEnd] = { time: currentDur, position: [0, 0, 0], rotation: [0, 0, 0], quaternion: [0, 0, 0, 1], easing: 'easeInOut' };
        } else {
          kfs.push({ time: currentDur, position: [0, 0, 0], rotation: [0, 0, 0], quaternion: [0, 0, 0, 1], easing: 'easeInOut' });
        }

        kfs.sort((a, b) => a.time - b.time);
        updatedTracks[part].keyframes = kfs;
      } else if (kfs.length === 0) {
        // Unmoved parts keep base rest pose
        updatedTracks[part].keyframes = [
          { time: 0, position: [0, 0, 0], rotation: [0, 0, 0], quaternion: [0, 0, 0, 1], easing: 'easeInOut' },
          { time: currentDur, position: [0, 0, 0], rotation: [0, 0, 0], quaternion: [0, 0, 0, 1], easing: 'easeInOut' }
        ];
      }
    });

    const nextProj: AnimationProject = {
      ...currentProject,
      tracks: updatedTracks
    };

    pushToHistory(nextProj);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleFlipDirection = () => {
    const flippedTracks: any = {};
    const activePartsList = Object.keys(currentProject.tracks);

    activePartsList.forEach((part: string) => {
      const track = currentProject.tracks[part];
      if (!track || !track.keyframes) return;

      const flippedKfs = track.keyframes.map((k) => {
        const pos: [number, number, number] = [
          -k.position[0],
          k.position[1],
          -k.position[2]
        ];

        const rot: [number, number, number] = [
          -k.rotation[0],
          -k.rotation[1],
          -k.rotation[2]
        ];

        const euler = new THREE.Euler(
          THREE.MathUtils.degToRad(rot[0]),
          THREE.MathUtils.degToRad(rot[1]),
          THREE.MathUtils.degToRad(rot[2]),
          'XYZ'
        );
        const quat = new THREE.Quaternion().setFromEuler(euler);

        return {
          ...k,
          position: pos,
          rotation: rot,
          quaternion: [quat.x, quat.y, quat.z, quat.w] as [number, number, number, number]
        };
      });

      flippedTracks[part] = {
        jointName: part,
        keyframes: flippedKfs
      };
    });

    const nextProj: AnimationProject = {
      ...currentProject,
      tracks: flippedTracks
    };

    pushToHistory(nextProj);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleNewBlankAnimation = () => {
    const blankProj = createEmptyProject("Nouvelle Animation", rigType);
    pushToHistory(blankProj);
    setCurrentProject(blankProj);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const handleLoadPreset = (key: string) => {
    if (PRESET_ANIMATIONS[key]) {
      pushToHistory(structuredClone(PRESET_ANIMATIONS[key]));
      setCurrentTime(0);
      setIsPlaying(true);
    }
  };

  const handleResetPose = () => {
    setCurrentProject((prev) => {
      const resetTracks: any = {};
      Object.keys(prev.tracks).forEach((part: string) => {
        resetTracks[part] = {
          jointName: part,
          keyframes: [
            { time: 0, position: [0, 0, 0], rotation: [0, 0, 0], quaternion: [0, 0, 0, 1], easing: 'easeInOut' }
          ]
        };
      });
      return { ...prev, tracks: resetTracks };
    });
    setCurrentTime(0);
  };

  const handleExportGLB = () => {
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.8 } });
    exportToGLB(new THREE.Scene(), currentProject);
  };

  const handleExportLua = () => {
    const scriptText = exportToRobloxLuaScript(currentProject);
    setLuaScriptContent(scriptText);
    setIsExportModalOpen(true);
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.8 } });
  };

  const [isCopied, setIsCopied] = useState<boolean>(false);

  const copyLuaToClipboard = () => {
    navigator.clipboard.writeText(luaScriptContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Get current selected part position and rotation values
  const currentPartTrack = selectedPart ? currentProject.tracks[selectedPart] : null;
  let currentRot: [number, number, number] = [0, 0, 0];
  let currentPos: [number, number, number] = [0, 0, 0];
  if (currentPartTrack && currentPartTrack.keyframes.length > 0) {
    const kf = currentPartTrack.keyframes.find((k) => Math.abs(k.time - currentTime) < 0.05) || currentPartTrack.keyframes[0];
    currentRot = kf.rotation;
    currentPos = kf.position;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100vw', height: '100vh', backgroundColor: '#0f1319', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px', background: '#171f2d', borderBottom: '1px solid #334155', color: '#e2e8f0', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto', fontSize: 13 }}>🎬 {currentProject.name} · {rigType} · {currentProject.fps} FPS</strong>
        <input ref={importInputRef} type="file" accept=".json,application/json" onChange={importProjectJSON} style={{ display: 'none' }} aria-label="Importer un projet JSON" />
        <button onClick={() => importInputRef.current?.click()} style={projectButtonStyle}>📂 Importer JSON</button>
        <button onClick={downloadProjectJSON} style={projectButtonStyle}>💾 Exporter JSON</button>
        <button onClick={handleUndo} disabled={historyIndex === 0} style={projectButtonStyle} title="Ctrl+Z">↶ Annuler</button>
        <button onClick={handleRedo} disabled={historyIndex >= history.length - 1} style={projectButtonStyle} title="Ctrl+Y">↷ Rétablir</button>
      </div>
      {/* Top Main Section (3D Viewport + Sidebar) */}
      <div style={{ display: 'flex', flex: 1, position: 'relative', overflow: 'hidden' }}>
        {/* Main 3D Viewport */}
        <div style={{ flex: 1, height: '100%', position: 'relative', overflow: 'hidden' }}>
          <Viewport3D
            currentProject={currentProject}
            currentTime={currentTime}
            isPlaying={isPlaying}
            selectedPart={selectedPart}
            onSelectPart={setSelectedPart}
            onUpdateTransform={handleUpdateTransform}
            transformMode={transformMode}
            snapAngle={snapAngle}
            showGrid={showGrid}
            ikEnabled={ikEnabled}
            onRegisterPoseCapturer={(capturer) => { poseCapturerRef.current = capturer; }}
          />
        </div>

        {/* Right Sidebar Panel */}
        <SidebarPanel
          currentProject={currentProject}
          onLoadPreset={handleLoadPreset}
          selectedPart={selectedPart}
          onSelectPart={setSelectedPart}
          transformMode={transformMode}
          onSetTransformMode={setTransformMode}
          snapAngle={snapAngle}
          onSetSnapAngle={setSnapAngle}
          onExportGLB={handleExportGLB}
          onExportLua={handleExportLua}
          currentRotation={currentRot}
          currentPosition={currentPos}
          duration={currentProject.duration}
          onSetDuration={(d) => pushToHistory({ ...currentProject, duration: d })}
          fps={currentProject.fps}
          onSetFps={(f) => pushToHistory({ ...currentProject, fps: f })}
          onOpenTechStackModal={() => setIsTechStackModalOpen(true)}
          onResetPose={handleResetPose}
          onNewBlankAnimation={handleNewBlankAnimation}
          onOpenAIModal={() => setIsAIModalOpen(true)}
          onOpenDiagnosticModal={() => setIsDiagnosticModalOpen(true)}
          rigType={rigType}
          onToggleRigType={handleToggleRigType}
        />
      </div>

      {/* Bottom Timeline */}
      <TimelineUI
        currentProject={currentProject}
        currentTime={currentTime}
        onTimeChange={setCurrentTime}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        selectedPart={selectedPart}
        onSelectPart={setSelectedPart}
        onAddKeyframe={handleAddKeyframe}
        onDeleteKeyframe={handleDeleteKeyframe}
        onMoveKeyframe={handleMoveKeyframe}
        isLooping={isLooping}
        onToggleLoop={() => setIsLooping((p) => !p)}
        onAutoAnimatePose={handleAutoAnimatePose}
        onFlipDirection={handleFlipDirection}
        playbackSpeed={playbackSpeed}
        onChangePlaybackSpeed={setPlaybackSpeed}
      />

      {/* Premium Lua Export Modal */}
      {isExportModalOpen && (
        <div 
          onClick={() => setIsExportModalOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            boxSizing: 'border-box'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#141923',
              border: '1px solid #1f293d',
              borderRadius: '12px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
              width: '100%',
              maxWidth: '560px',
              maxHeight: '85vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxSizing: 'border-box'
            }}
          >
            {/* Header */}
            <div style={{ padding: '16px', borderBottom: '1px solid #1f293d', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1a2232' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                <h2 style={{ fontSize: '15px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>Exportation Script Roblox Studio</h2>
              </div>
              <button 
                onClick={() => setIsExportModalOpen(false)} 
                style={{ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: 'rgba(255,255,255,0.08)', color: '#9ca3af', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                ✕
              </button>
            </div>
            
            {/* Body */}
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', flex: 1 }}>
              <p style={{ fontSize: '12px', color: '#d1d5db', margin: 0, lineHeight: 1.5 }}>
                Copiez ce script et collez-le dans la <strong style={{ color: '#ffffff' }}>Command Bar</strong> de Roblox Studio (onglet View → Command Bar) puis faites <kbd style={{ backgroundColor: '#2a3346', padding: '2px 6px', borderRadius: '4px', color: '#ffffff', fontSize: '11px' }}>Entrée</kbd> :
              </p>

              {/* Code Box Container */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0a0d14', padding: '8px 12px', borderRadius: '8px 8px 0 0', border: '1px solid #1f293d', borderBottom: 'none' }}>
                  <span style={{ fontSize: '11px', fontFamily: 'monospace', color: '#10b981', fontWeight: 'bold' }}>Script Luau (100% Roblox Studio)</span>
                  <button 
                    onClick={copyLuaToClipboard}
                    style={{
                      backgroundColor: isCopied ? '#34d399' : '#10b981',
                      color: '#000000',
                      fontWeight: 'bold',
                      padding: '5px 14px',
                      borderRadius: '6px',
                      border: 'none',
                      fontSize: '12px',
                      cursor: 'pointer',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
                      transition: 'all 0.2s'
                    }}
                  >
                    {isCopied ? '✓ Copié !' : '📋 Copier le Script'}
                  </button>
                </div>
                <textarea 
                  readOnly 
                  value={luaScriptContent}
                  style={{
                    width: '100%',
                    height: '160px',
                    backgroundColor: '#0a0d14',
                    fontSize: '11px',
                    fontFamily: 'monospace',
                    color: '#d1d5db',
                    padding: '12px',
                    borderRadius: '0 0 8px 8px',
                    border: '1px solid #1f293d',
                    outline: 'none',
                    resize: 'none',
                    boxSizing: 'border-box',
                    lineHeight: 1.5
                  }}
                />
              </div>
            </div>
            
            {/* Footer */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid #1f293d', backgroundColor: '#1a2232', display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setIsExportModalOpen(false)} 
                style={{ backgroundColor: '#00a2ff', color: '#ffffff', fontWeight: 'bold', padding: '8px 20px', borderRadius: '6px', border: 'none', fontSize: '12px', cursor: 'pointer' }}
              >
                Fermer (Échap)
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Quad-Tech Stack Architecture Modal */}
      <TechStackModal 
        isOpen={isTechStackModalOpen} 
        onClose={() => setIsTechStackModalOpen(false)} 
      />

      {/* AI Prompt-to-Animation Studio Modal */}
      <AIAnimatorModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        rigType={rigType}
        currentProject={currentProject}
        onApplyAnimation={(newAnim) => {
          const enhanced = enhanceAnimationToAAA(newAnim);
          if (enhanced.rigType && enhanced.rigType !== rigType) {
            setRigType(enhanced.rigType);
          }
          setCurrentProject(enhanced);
          pushToHistory(enhanced);
          setCurrentTime(0);
          setIsPlaying(true);
          setIsAIModalOpen(false);
          confetti({
            particleCount: 90,
            spread: 75,
            origin: { y: 0.6 }
          });
        }}
      />

      {/* Live AI Telemetry & Diagnostic Modal */}
      <DiagnosticModal
        isOpen={isDiagnosticModalOpen}
        onClose={() => setIsDiagnosticModalOpen(false)}
        currentProject={currentProject}
      />
    
      {/* Agent Remote Console for real-time control & AAA triggering */}
      <AgentRemoteConsole
        currentProject={currentProject}
        onApplyAnimation={(anim) => {
          if (anim.rigType && anim.rigType !== rigType) {
            setRigType(anim.rigType);
          }
          setCurrentProject(anim);
          pushToHistory(anim);
          setIsPlaying(true);
        }}
        rigType={rigType}
        onTogglePlay={handleTogglePlay}
        isPlaying={isPlaying}
        onSetTime={setCurrentTime}
      />
    </div>
  );
};