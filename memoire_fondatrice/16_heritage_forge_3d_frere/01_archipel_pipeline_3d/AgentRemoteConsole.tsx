import React, { useState, useEffect } from 'react';
import { Terminal, Zap, Play, Pause, RotateCcw, Check, Sparkles, ChevronUp, ChevronDown, ShieldAlert, Radio } from 'lucide-react';
import { AnimationProject, RigType } from '../types/animation';
import { AAA_MASTER_ANIMATIONS, enhanceAnimationToAAA } from '../utils/biomechanicalEngine';

interface AgentRemoteConsoleProps {
  currentProject: AnimationProject;
  onApplyAnimation: (anim: AnimationProject) => void;
  rigType: RigType;
  onTogglePlay: () => void;
  isPlaying: boolean;
  onSetTime: (t: number) => void;
}

export const AgentRemoteConsole: React.FC<AgentRemoteConsoleProps> = ({
  currentProject,
  onApplyAnimation,
  rigType,
  onTogglePlay,
  isPlaying,
  onSetTime
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [logs, setLogs] = useState<string[]>(['Pont de commande à distance agent initialisé']);
  const [isPolling, setIsPolling] = useState(true);
  const [lastCommandTime, setLastCommandTime] = useState<string>('En attente...');

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [`[${time}] ${msg}`, ...prev.slice(0, 15)]);
    setLastCommandTime(time);
  };

  // Heartbeat & Command Polling
  useEffect(() => {
    if (!isPolling) return;

    const interval = setInterval(async () => {
      try {
        // 1. Send status heartbeat
        await fetch('/api/agent-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            animationName: currentProject.name,
            duration: currentProject.duration,
            fps: currentProject.fps,
            rigType,
            isPlaying,
            trackCount: Object.keys(currentProject.tracks).length
          })
        }).catch(() => {});

        // 2. Poll for pending commands from agent terminal
        const res = await fetch('/api/agent-command');
        if (res.ok) {
          const data = await res.json();
          if (data.commands && Array.isArray(data.commands) && data.commands.length > 0) {
            data.commands.forEach((cmd: any) => {
              addLog(`Reçu: ${cmd.action} ${cmd.type || ''}`);

              if (cmd.action === 'load_aaa') {
                const generator = AAA_MASTER_ANIMATIONS[cmd.type];
                if (generator) {
                  const anim = generator(rigType);
                  onApplyAnimation(anim);
                  onSetTime(0);
                  addLog(`Animation AAA chargée: ${anim.name}`);
                }
              } else if (cmd.action === 'enhance_current') {
                const enhanced = enhanceAnimationToAAA(currentProject);
                onApplyAnimation(enhanced);
                addLog(`Amélioration biomécanique AAA appliquée !`);
              } else if (cmd.action === 'play') {
                if (!isPlaying) onTogglePlay();
                addLog('Lecture démarrée');
              } else if (cmd.action === 'pause') {
                if (isPlaying) onTogglePlay();
                addLog('Pause');
              } else if (cmd.action === 'set_time' && Number.isFinite(cmd.time)) {
                onSetTime(cmd.time);
                addLog(`Scrub temps: ${cmd.time}s`);
              } else if (cmd.action === 'load_custom' && cmd.data) {
                onApplyAnimation(cmd.data);
                addLog(`Animation custom injectée: ${cmd.data.name}`);
              }
            });
          }
        }
      } catch (e) {
        // Ignore network hiccups
      }
    }, 400);

    return () => clearInterval(interval);
  }, [currentProject, rigType, isPlaying, isPolling, onApplyAnimation, onTogglePlay, onSetTime]);

  const triggerAAAMaster = (key: string) => {
    const generator = AAA_MASTER_ANIMATIONS[key];
    if (generator) {
      const anim = generator(rigType);
      onApplyAnimation(anim);
      onSetTime(0);
      addLog(`Déclenché: ${anim.name}`);
    }
  };

  const handleEnhanceCurrent = () => {
    const enhanced = enhanceAnimationToAAA(currentProject);
    onApplyAnimation(enhanced);
    addLog('Biomécanique AAA appliquée sur la pose actuelle');
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '210px',
        left: '20px',
        zIndex: 9999,
        fontFamily: 'monospace',
        width: isOpen ? '340px' : '220px',
        backgroundColor: '#0a0e17ee',
        border: '1px solid #10b98155',
        borderRadius: '12px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.7), 0 0 20px rgba(16, 185, 129, 0.15)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        overflow: 'hidden',
        transition: 'all 0.2s ease-in-out'
      }}
    >
      {/* Header */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: '8px 12px',
          backgroundColor: '#10b98118',
          borderBottom: isOpen ? '1px solid #10b98133' : 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          userSelect: 'none'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 8px #10b981' }} />
          <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#10b981', letterSpacing: '0.5px' }}>
            AGENT DEV CONSOLE
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '10px', color: '#6ee7b7' }}>LIVE</span>
          {isOpen ? <ChevronDown style={{ width: '13px', height: '13px', color: '#10b981' }} /> : <ChevronUp style={{ width: '13px', height: '13px', color: '#10b981' }} />}
        </div>
      </div>

      {/* Body */}
      {isOpen && (
        <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Quick Trigger Buttons */}
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 'bold' }}>
              Animations Studio AAA (Sans IA) :
            </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              <button
                onClick={() => triggerAAAMaster('katana_triple_combo')}
                style={{
                  padding: '6px 8px',
                  borderRadius: '6px',
                  backgroundColor: '#131b29',
                  border: '1px solid #233147',
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                ⚔️ Katana 3-Hit (3.8s)
              </button>
              <button
                onClick={() => triggerAAAMaster('parkour_vault_roll')}
                style={{
                  padding: '6px 8px',
                  borderRadius: '6px',
                  backgroundColor: '#131b29',
                  border: '1px solid #233147',
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                🤸 Parkour Roll (4.2s)
              </button>
              <button
                onClick={() => triggerAAAMaster('warhammer_slam')}
                style={{
                  padding: '6px 8px',
                  borderRadius: '6px',
                  backgroundColor: '#131b29',
                  border: '1px solid #233147',
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                🔨 Smash Marteau (3.5s)
              </button>
              <button
                onClick={() => triggerAAAMaster('kamehameha_blast')}
                style={{
                  padding: '6px 8px',
                  borderRadius: '6px',
                  backgroundColor: '#131b29',
                  border: '1px solid #233147',
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                ⚡ Kamehameha (3.6s)
              </button>
            </div>
          </div>

          {/* Supercharge Current Animation Button */}
          <button
            onClick={handleEnhanceCurrent}
            style={{
              padding: '7px 10px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #059669 0%, #0284c7 100%)',
              border: 'none',
              color: '#ffffff',
              fontSize: '11px',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.4)'
            }}
          >
            <Sparkles style={{ width: '13px', height: '13px' }} />
            <span>Booster Animation Actuelle (AAA)</span>
          </button>

          {/* Real-time Agent Log */}
          <div>
            <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px', display: 'flex', justifyContent: 'space-between' }}>
              <span>Logs de commande distante :</span>
              <span>{lastCommandTime}</span>
            </div>
            <div
              style={{
                backgroundColor: '#05070d',
                border: '1px solid #151d2c',
                borderRadius: '6px',
                padding: '6px 8px',
                height: '70px',
                overflowY: 'auto',
                fontSize: '10px',
                color: '#10b981',
                lineHeight: 1.4
              }}
            >
              {logs.map((log, i) => (
                <div key={i}>{log}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
