import React, { useState } from 'react';
import { Terminal, Copy, Check, Activity, RefreshCw } from 'lucide-react';
import { AnimationProject } from '../types/animation';
import { generateDiagnosticReport, syncAnimationTelemetry } from '../utils/telemetry';

interface DiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: AnimationProject;
}

export const DiagnosticModal: React.FC<DiagnosticModalProps> = ({
  isOpen,
  onClose,
  currentProject
}) => {
  const [copied, setCopied] = useState(false);
  const report = generateDiagnosticReport(currentProject);
  const jsonString = JSON.stringify(report, null, 2);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleForceSync = () => {
    syncAnimationTelemetry(currentProject);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(8px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#111622',
          border: '1px solid #2a3346',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '750px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8)',
          overflow: 'hidden'
        }}
      >
        {/* Header */}
        <div style={{ padding: '16px', borderBottom: '1px solid #1f293d', backgroundColor: '#161c28', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity style={{ width: '18px', height: '18px', color: '#00a2ff' }} />
            <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
              Diagnostic & Télémétrie IA (/get current animation)
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: 'rgba(255,255,255,0.08)', color: '#9ca3af', border: 'none', cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto', flex: 1 }}>
          <div style={{ backgroundColor: 'rgba(0,162,255,0.08)', border: '1px solid rgba(0,162,255,0.2)', borderRadius: '8px', padding: '12px' }}>
            <p style={{ margin: 0, fontSize: '13px', color: '#d1d5db', lineHeight: 1.5 }}>
              💡 <strong>Synchronisation Automatique Active</strong> : Le fichier <code style={{ color: '#00a2ff' }}>current_animation_state.json</code> est mis à jour en direct à chaque modification. Dès que tu demandes à l'IA d'analyser l'animation en cours, elle peut inspecter instantanément les coordonnées réelles !
            </p>
          </div>

          {/* Quick Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
            <div style={{ backgroundColor: '#0d1117', border: '1px solid #1f293d', padding: '10px', borderRadius: '8px' }}>
              <div style={{ fontSize: '11px', color: '#9ca3af' }}>Projet</div>
              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#ffffff', marginTop: '2px' }}>{report.summary.name}</div>
            </div>
            <div style={{ backgroundColor: '#0d1117', border: '1px solid #1f293d', padding: '10px', borderRadius: '8px' }}>
              <div style={{ fontSize: '11px', color: '#9ca3af' }}>Durée / FPS</div>
              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#10b981', marginTop: '2px' }}>{report.summary.duration}s @ {report.summary.fps} FPS</div>
            </div>
            <div style={{ backgroundColor: '#0d1117', border: '1px solid #1f293d', padding: '10px', borderRadius: '8px' }}>
              <div style={{ fontSize: '11px', color: '#9ca3af' }}>Total Clés</div>
              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#00a2ff', marginTop: '2px' }}>{report.summary.totalKeyframes} clés</div>
            </div>
            <div style={{ backgroundColor: '#0d1117', border: '1px solid #1f293d', padding: '10px', borderRadius: '8px' }}>
              <div style={{ fontSize: '11px', color: '#9ca3af' }}>Bras Droit (Pic)</div>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#c084fc', marginTop: '2px' }}>{report.limbAnalysis.rightArmFacing}</div>
            </div>
          </div>

          {/* Code Viewer */}
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0a0d14', padding: '8px 12px', borderRadius: '8px 8px 0 0', border: '1px solid #1f293d', borderBottom: 'none' }}>
              <span style={{ fontSize: '11px', fontFamily: 'monospace', color: '#9ca3af' }}>current_animation_state.json</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={handleForceSync}
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    color: '#d1d5db',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: '1px solid #2a3346',
                    fontSize: '11px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <RefreshCw style={{ width: '12px', height: '12px' }} />
                  <span>Re-Sync Disque</span>
                </button>
                <button
                  onClick={handleCopy}
                  style={{
                    backgroundColor: copied ? '#10b981' : '#00a2ff',
                    color: '#ffffff',
                    fontWeight: 'bold',
                    padding: '4px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    fontSize: '11px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  {copied ? <Check style={{ width: '12px', height: '12px' }} /> : <Copy style={{ width: '12px', height: '12px' }} />}
                  <span>{copied ? 'Copié !' : 'Copier JSON'}</span>
                </button>
              </div>
            </div>
            <textarea
              readOnly
              value={jsonString}
              style={{
                width: '100%',
                height: '240px',
                backgroundColor: '#0a0d14',
                fontSize: '11px',
                fontFamily: 'monospace',
                color: '#d1d5db',
                padding: '12px',
                borderRadius: '0 0 8px 8px',
                border: '1px solid #1f293d',
                outline: 'none',
                resize: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid #1f293d', backgroundColor: '#161c28', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{ backgroundColor: '#00a2ff', color: '#ffffff', fontWeight: 'bold', padding: '8px 20px', borderRadius: '6px', border: 'none', fontSize: '12px', cursor: 'pointer' }}
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
