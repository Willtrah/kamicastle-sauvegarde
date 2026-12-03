import React from 'react';
import { Cpu, ShieldCheck, Code2, Layers, CheckCircle2 } from 'lucide-react';

interface TechStackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TechStackModal: React.FC<TechStackModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div 
      onClick={onClose}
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
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxSizing: 'border-box'
        }}
      >
        {/* Modal Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid #1f293d', backgroundColor: '#1a2232', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ padding: '2px 8px', borderRadius: '12px', backgroundColor: 'rgba(0, 162, 255, 0.2)', color: '#00a2ff', fontSize: '11px', fontFamily: 'monospace', fontWeight: 'bold' }}>
                QUAD-TECH FUSION
              </span>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>Architecture & Moteurs Fusionnés</h2>
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '4px 0 0 0' }}>
              Combinaison native de 4 technologies : C++, Rust, Luau et TypeScript.
            </p>
          </div>
          <button 
            onClick={onClose} 
            style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.08)', color: '#9ca3af', border: 'none', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            ✕
          </button>
        </div>

        {/* Modal Content */}
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto', flex: 1 }}>
          {/* Tech Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {/* C++ Card */}
            <div style={{ backgroundColor: '#0a0d14', padding: '16px', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#60a5fa', fontWeight: 'bold', fontSize: '14px' }}>
                  <Cpu className="w-5 h-5" />
                  <span>C++ Core Engine</span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 8px 0', lineHeight: 1.4 }}>
                Calculs matriciels et SLERP Quaternion natifs compilés avec <code style={{ color: '#ffffff' }}>clang++</code>.
              </p>
              <div style={{ backgroundColor: 'rgba(0,0,0,0.5)', padding: '6px 8px', borderRadius: '4px', fontSize: '10px', fontFamily: 'monospace', color: '#93c5fd' }}>
                Fichier : <span style={{ color: '#ffffff' }}>cpp/main.cpp</span> (Actif)
              </div>
            </div>

            {/* Rust Card */}
            <div style={{ backgroundColor: '#0a0d14', padding: '16px', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fbbf24', fontWeight: 'bold', fontSize: '14px' }}>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Rust Backend Core</span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 8px 0', lineHeight: 1.4 }}>
                Sécurité mémoire, validation des trajectoires compilées avec <code style={{ color: '#ffffff' }}>cargo</code>.
              </p>
              <div style={{ backgroundColor: 'rgba(0,0,0,0.5)', padding: '6px 8px', borderRadius: '4px', fontSize: '10px', fontFamily: 'monospace', color: '#fcd34d' }}>
                Fichier : <span style={{ color: '#ffffff' }}>crates/anim_engine/src/lib.rs</span>
              </div>
            </div>

            {/* Luau Card */}
            <div style={{ backgroundColor: '#0a0d14', padding: '16px', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399', fontWeight: 'bold', fontSize: '14px' }}>
                  <Code2 className="w-5 h-5" />
                  <span>Luau Plugin Roblox</span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 8px 0', lineHeight: 1.4 }}>
                Plugin officiel Roblox Studio pour injecter les animations directement.
              </p>
              <div style={{ backgroundColor: 'rgba(0,0,0,0.5)', padding: '6px 8px', borderRadius: '4px', fontSize: '10px', fontFamily: 'monospace', color: '#6ee7b7' }}>
                Fichier : <span style={{ color: '#ffffff' }}>lua/RobloxAnimImporter.lua</span>
              </div>
            </div>

            {/* TypeScript Card */}
            <div style={{ backgroundColor: '#0a0d14', padding: '16px', borderRadius: '12px', border: '1px solid rgba(6, 182, 212, 0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#22d3ee', fontWeight: 'bold', fontSize: '14px' }}>
                  <Layers className="w-5 h-5" />
                  <span>TypeScript 3D Studio</span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p style={{ fontSize: '11px', color: '#9ca3af', margin: '0 0 8px 0', lineHeight: 1.4 }}>
                Interface studio 3D interactive, Three.js WebGL et timeline en temps réel.
              </p>
              <div style={{ backgroundColor: 'rgba(0,0,0,0.5)', padding: '6px 8px', borderRadius: '4px', fontSize: '10px', fontFamily: 'monospace', color: '#67e8f9' }}>
                Fichier : <span style={{ color: '#ffffff' }}>src/components/Viewport3D.tsx</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #1f293d', backgroundColor: '#1a2232', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{ backgroundColor: '#00a2ff', color: '#ffffff', fontWeight: 'bold', padding: '8px 24px', borderRadius: '8px', border: 'none', fontSize: '12px', cursor: 'pointer' }}
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
