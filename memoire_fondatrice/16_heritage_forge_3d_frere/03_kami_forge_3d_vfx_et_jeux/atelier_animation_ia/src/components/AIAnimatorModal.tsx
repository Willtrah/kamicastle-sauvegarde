import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Key, Bot, Play, CheckCircle2, AlertCircle, Eye, EyeOff, 
  MessageSquarePlus, Send, Image as ImageIcon, X, Paperclip, User, RefreshCw,
  Clock, Swords, Flame, Activity
} from 'lucide-react';
import { 
  AIServiceConfig, 
  getSavedAIConfig, 
  saveAIConfig, 
  generateAIAnimation, 
  fetchAvailableModels, 
  AIProvider,
  AIChatMessage,
  getSavedAIChatHistory,
  saveAIChatHistory,
  clearAIChatHistory
} from '../services/aiAnimationService';
import { AI_PROMPT_SUGGESTIONS } from '../utils/aiPrompts';
import { AnimationProject } from '../types/animation';

interface AIAnimatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyAnimation: (anim: AnimationProject) => void;
  rigType?: 'R6' | 'R15';
  currentProject?: AnimationProject;
}

export const AIAnimatorModal: React.FC<AIAnimatorModalProps> = ({
  isOpen,
  onClose,
  onApplyAnimation,
  rigType = 'R6',
  currentProject
}) => {
  const [config, setConfig] = useState<AIServiceConfig>(getSavedAIConfig());
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [isDetectingModels, setIsDetectingModels] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<AIChatMessage[]>([]);
  const [selectedImage, setSelectedImage] = useState<{ base64: string; mimeType: string; previewUrl: string } | null>(null);
  const [activePromptCategory, setActivePromptCategory] = useState<string>(AI_PROMPT_SUGGESTIONS[0].category);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelDetectionIdRef = useRef(0);

  const loadModelsForProvider = async (provider: AIProvider, apiKey: string, baseUrl = config.baseUrl || '/ollama') => {
    const requestId = ++modelDetectionIdRef.current;
    setIsDetectingModels(true);
    try {
      const models = await fetchAvailableModels(provider, apiKey, baseUrl);
      if (requestId !== modelDetectionIdRef.current) return;
      setAvailableModels(models);
      setErrorMsg(null);
      if (models.length > 0) {
        const currentStillValid = config.model && models.includes(config.model);
        const bestModel = currentStillValid ? config.model : models[0];
        const newConfig = { ...config, provider, apiKey, baseUrl, model: bestModel };
        setConfig(newConfig);
        saveAIConfig(newConfig);
      }
    } catch (e: any) {
      if (requestId !== modelDetectionIdRef.current) return;
      setAvailableModels([]);
      setErrorMsg(e?.message || `Impossible de détecter les modèles ${provider}.`);
    } finally {
      if (requestId === modelDetectionIdRef.current) setIsDetectingModels(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const saved = getSavedAIConfig();
      setConfig(saved);
      setErrorMsg(null);
      const history = getSavedAIChatHistory(rigType);
      setChatHistory(history);
    }
  }, [isOpen, rigType]);

  useEffect(() => {
    if (!isOpen) return;
    if (config.provider !== 'ollama' && config.apiKey.trim().length < 8) {
      modelDetectionIdRef.current += 1;
      setAvailableModels([]);
      setIsDetectingModels(false);
      return;
    }
    const timer = window.setTimeout(() => {
      loadModelsForProvider(config.provider, config.apiKey, config.baseUrl);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [isOpen, config.provider, config.apiKey, config.baseUrl]);

  useEffect(() => {
    if (isOpen && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isGenerating]);

  const handleProviderChange = (provider: AIProvider) => {
    const newConfig: AIServiceConfig = {
      ...config,
      provider,
      model: undefined
    };
    setConfig(newConfig);
    saveAIConfig(newConfig);
  };

  const handleApiKeyChange = (apiKey: string) => {
    const newConfig: AIServiceConfig = { ...config, apiKey };
    setConfig(newConfig);
    saveAIConfig(newConfig);
  };

  const handleBaseUrlChange = (baseUrl: string) => {
    const newConfig = { ...config, baseUrl };
    setConfig(newConfig);
    saveAIConfig(newConfig);
  };

  const handleQualityPassChange = (qualityPass: boolean) => {
    const newConfig = { ...config, qualityPass };
    setConfig(newConfig);
    saveAIConfig(newConfig);
  };

  const handleModelChange = (model: string) => {
    const newConfig: AIServiceConfig = { ...config, model };
    setConfig(newConfig);
    saveAIConfig(newConfig);
  };

  const handleStyleChange = (styleMode: AIServiceConfig['styleMode']) => {
    const newConfig = { ...config, styleMode };
    setConfig(newConfig);
    saveAIConfig(newConfig);
  };

  const handleDurationChange = (targetDuration: number | undefined) => {
    const newConfig = { ...config, targetDuration };
    setConfig(newConfig);
    saveAIConfig(newConfig);
  };

  const handleNewDiscussion = () => {
    clearAIChatHistory(rigType);
    setChatHistory([]);
    setPrompt('');
    setSelectedImage(null);
    setErrorMsg(null);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Veuillez sélectionner un fichier image valide (.png, .jpg, .webp, .gif).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Url = e.target?.result as string;
      setSelectedImage({
        base64: base64Url,
        mimeType: file.type || 'image/png',
        previewUrl: base64Url
      });
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          handleFileSelect(file);
          break;
        }
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleFileSelect(file);
    }
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = (customPrompt || prompt).trim();
    if (!textToSend && !selectedImage) return;

    if (config.provider !== 'ollama' && !config.apiKey.trim()) {
      setShowSettings(true);
      setErrorMsg(`Veuillez renseigner votre clé API pour ${config.provider.toUpperCase()} dans les réglages.`);
      return;
    }

    const currentImg = selectedImage;
    const userMessage: AIChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend || 'Analyse cette image de référence et génère l\'animation correspondante.',
      timestamp: Date.now(),
      imageData: currentImg ? { base64: currentImg.base64, mimeType: currentImg.mimeType } : undefined
    };

    const newHistory = [...chatHistory, userMessage];
    setChatHistory(newHistory);
    saveAIChatHistory(newHistory, rigType);
    setPrompt('');
    setSelectedImage(null);
    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const lastAnim = chatHistory.slice().reverse().find(m => m.animation)?.animation;
      
      const { project, summary } = await generateAIAnimation(
        textToSend,
        config,
        setGenerationStep,
        rigType,
        chatHistory,
        lastAnim,
        currentImg ? { base64: currentImg.base64, mimeType: currentImg.mimeType } : undefined
      );

      const assistantMessage: AIChatMessage = {
        id: `asst-${Date.now()}`,
        role: 'assistant',
        content: summary,
        assistantSummary: summary,
        animation: project,
        timestamp: Date.now()
      };

      const updatedHistory = [...newHistory, assistantMessage];
      setChatHistory(updatedHistory);
      saveAIChatHistory(updatedHistory, rigType);

      onApplyAnimation(project);
    } catch (err: any) {
      console.error('Erreur génération IA:', err);
      setErrorMsg(err.message || 'Une erreur est survenue lors de la génération IA.');
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const QUICK_REFINEMENTS = [
    "⚡ Rends l'action plus explosive et rapide",
    "🦶 Stabilise les pieds au sol (anti-glissement)",
    "🏹 Accentue l'anticipation et l'arc d'attaque",
    "🥊 Accentue la torsion du torse et la contre-rotation",
    "💥 Ajoute un dépassement (overshoot) et un amorti lourd",
    "🔄 Perfectionne la boucle pour une répétition sans couture"
  ];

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
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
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
          backgroundColor: '#0c1017',
          border: '1px solid #1f2737',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.9), 0 0 40px rgba(16, 185, 129, 0.1)',
          width: '100%',
          maxWidth: '820px',
          height: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxSizing: 'border-box'
        }}
      >
        {/* 1. Header */}
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid #1f2737',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#121722'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
              }}
            >
              <Sparkles style={{ width: '18px', height: '18px', color: '#ffffff' }} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                  Studio d'Animation IA Roblox AAA
                </h2>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: '12px',
                    backgroundColor: rigType === 'R15' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                    color: rigType === 'R15' ? '#60a5fa' : '#34d399',
                    border: `1px solid ${rigType === 'R15' ? 'rgba(59, 130, 246, 0.4)' : 'rgba(16, 185, 129, 0.4)'}`,
                    fontSize: '10px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                >
                  Rig {rigType} • Moteur Biomecanique
                </span>
              </div>
              <p style={{ fontSize: '11px', color: '#94a3b8', margin: '2px 0 0 0' }}>
                Génération longue portée, chorégraphie multi-phases et lissage cinématique 60 FPS
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={handleNewDiscussion}
              title="Commencer une nouvelle animation"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#cbd5e1',
                fontSize: '11px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <MessageSquarePlus style={{ width: '14px', height: '14px', color: '#10b981' }} />
              <span>Nouveau</span>
            </button>

            <button
              onClick={() => setShowSettings(!showSettings)}
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                backgroundColor: showSettings ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.06)',
                border: showSettings ? '1px solid #10b981' : '1px solid rgba(255, 255, 255, 0.12)',
                color: showSettings ? '#34d399' : '#94a3b8',
                fontSize: '11px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Key style={{ width: '13px', height: '13px' }} />
              <span>{config.provider === 'ollama' ? 'Ollama' : config.provider.toUpperCase()}</span>
            </button>

            <button
              onClick={onClose}
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                color: '#9ca3af',
                border: 'none',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* 2. Mode Selectors (Style & Duration) */}
        <div
          style={{
            padding: '10px 20px',
            backgroundColor: '#0f141f',
            borderBottom: '1px solid #1c2433',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          {/* Style Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>
              Style :
            </span>
            {[
              { id: 'aaa_combat', label: '⚔️ Combat AAA' },
              { id: 'anime', label: '🔥 Anime Shōnen' },
              { id: 'realistic', label: '🧬 Réaliste' },
              { id: 'parkour', label: '🤸 Parkour' },
              { id: 'casual', label: '✨ Casual' }
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => handleStyleChange(st.id as any)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: config.styleMode === st.id ? '1px solid #10b981' : '1px solid #1f283a',
                  backgroundColor: config.styleMode === st.id ? 'rgba(16, 185, 129, 0.15)' : '#141a26',
                  color: config.styleMode === st.id ? '#34d399' : '#94a3b8',
                  fontSize: '11px',
                  fontWeight: config.styleMode === st.id ? 'bold' : 'normal',
                  cursor: 'pointer'
                }}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Duration Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock style={{ width: '12px', height: '12px' }} />
              Durée :
            </span>
            {[
              { val: undefined, label: 'Auto' },
              { val: 1.4, label: '1.4s (Rapide)' },
              { val: 3.2, label: '3.2s (Combo)' },
              { val: 5.0, label: '5.0s (Longue)' },
              { val: 8.0, label: '8.0s (Épique)' }
            ].map((d, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleDurationChange(d.val)}
                style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: config.targetDuration === d.val ? '1px solid #00a2ff' : '1px solid #1f283a',
                  backgroundColor: config.targetDuration === d.val ? 'rgba(0, 162, 255, 0.15)' : '#141a26',
                  color: config.targetDuration === d.val ? '#38bdf8' : '#94a3b8',
                  fontSize: '11px',
                  fontWeight: config.targetDuration === d.val ? 'bold' : 'normal',
                  cursor: 'pointer'
                }}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Collapsible Settings Drawer */}
        {showSettings && (
          <div
            style={{
              padding: '14px 20px',
              backgroundColor: '#0c1017',
              borderBottom: '1px solid #1f2737',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
              {(['gemini', 'openai', 'claude', 'ollama'] as AIProvider[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleProviderChange(p)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: config.provider === p ? '1px solid #10b981' : '1px solid #1f2737',
                    backgroundColor: config.provider === p ? 'rgba(16, 185, 129, 0.15)' : '#141a26',
                    color: config.provider === p ? '#ffffff' : '#94a3b8',
                    fontSize: '12px',
                    fontWeight: config.provider === p ? 'bold' : 'normal',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Bot style={{ width: '13px', height: '13px' }} />
                  <span style={{ textTransform: 'capitalize' }}>{p}</span>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <input
                  type={config.provider === 'ollama' || showApiKey ? 'text' : 'password'}
                  value={config.provider === 'ollama' ? (config.baseUrl || '/ollama') : config.apiKey}
                  onChange={(e) => config.provider === 'ollama' ? handleBaseUrlChange(e.target.value) : handleApiKeyChange(e.target.value)}
                  placeholder={config.provider === 'ollama' ? '/ollama' : `Clé API ${config.provider.toUpperCase()}...`}
                  onBlur={() => config.provider === 'ollama' && loadModelsForProvider('ollama', '', config.baseUrl)}
                  style={{
                    width: '100%',
                    padding: '8px 36px 8px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#141a26',
                    border: '1px solid #232c3d',
                    color: '#ffffff',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  style={{
                    position: 'absolute',
                    right: '8px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer'
                  }}
                >
                  {showApiKey ? <EyeOff style={{ width: '13px', height: '13px' }} /> : <Eye style={{ width: '13px', height: '13px' }} />}
                </button>
              </div>

              {isDetectingModels && (
                <span style={{ color: '#94a3b8', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <RefreshCw style={{ width: '12px', height: '12px' }} />
                  Vérification...
                </span>
              )}
              {availableModels.length > 0 && (
                <select
                  value={config.model || availableModels[0]}
                  onChange={(e) => handleModelChange(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#141a26',
                    border: '1px solid #232c3d',
                    color: '#34d399',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  {availableModels.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              )}
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#cbd5e1', fontSize: '11px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={config.qualityPass !== false}
                onChange={(e) => handleQualityPassChange(e.target.checked)}
                style={{ accentColor: '#10b981' }}
              />
              <span>Chorégraphie spatiale en 2 étapes (Recommandé pour qualité AAA)</span>
            </label>
          </div>
        )}

        {/* 4. Conversational Thread (Scrollable) */}
        <div
          style={{
            flex: 1,
            padding: '16px 20px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            backgroundColor: '#0a0d14'
          }}
        >
          {chatHistory.length === 0 ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                textAlign: 'center',
                color: '#64748b',
                gap: '16px',
                padding: '20px'
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(6, 182, 212, 0.2) 100%)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#34d399'
                }}
              >
                <Sparkles style={{ width: '30px', height: '30px' }} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#f1f5f9', margin: '0 0 6px 0' }}>
                  Chorégraphiez des Animations Roblox Complexes & Fluides ({rigType})
                </h3>
                <p style={{ fontSize: '12px', color: '#94a3b8', maxWidth: '520px', margin: 0, lineHeight: 1.5 }}>
                  Combos d'attaque, cascades acrobatiques, sorts anime ou mouvements de parkour. L'IA applique le codex officiel Roblox et les 12 principes de l'animation.
                </p>
              </div>

              {/* Category Tabs */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {AI_PROMPT_SUGGESTIONS.map((cat, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePromptCategory(cat.category)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '16px',
                      border: activePromptCategory === cat.category ? '1px solid #10b981' : '1px solid #1f2737',
                      backgroundColor: activePromptCategory === cat.category ? 'rgba(16, 185, 129, 0.2)' : '#121722',
                      color: activePromptCategory === cat.category ? '#34d399' : '#94a3b8',
                      fontSize: '11px',
                      fontWeight: activePromptCategory === cat.category ? 'bold' : 'normal',
                      cursor: 'pointer'
                    }}
                  >
                    {cat.category}
                  </button>
                ))}
              </div>

              {/* Suggestions Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '8px', width: '100%', maxWidth: '720px' }}>
                {(AI_PROMPT_SUGGESTIONS.find(c => c.category === activePromptCategory)?.prompts || []).map((promptStr, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(promptStr)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      backgroundColor: '#121722',
                      border: '1px solid #1f283a',
                      color: '#cbd5e1',
                      fontSize: '11px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      lineHeight: 1.4,
                      transition: 'all 0.15s',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#10b981';
                      e.currentTarget.style.backgroundColor = '#161e2c';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#1f283a';
                      e.currentTarget.style.backgroundColor = '#121722';
                    }}
                  >
                    <span style={{ color: '#ffffff', fontWeight: '600' }}>
                      {promptStr.split(' : ')[0]}
                    </span>
                    <span style={{ color: '#94a3b8', fontSize: '10px' }}>
                      {promptStr.split(' : ')[1] || promptStr}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {chatHistory.map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    gap: '6px'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      maxWidth: '84%',
                      flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
                    }}
                  >
                    <div
                      style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '8px',
                        backgroundColor: msg.role === 'user' ? '#1e293b' : '#064e3b',
                        border: `1px solid ${msg.role === 'user' ? '#334155' : '#10b981'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: msg.role === 'user' ? '#94a3b8' : '#34d399',
                        flexShrink: 0
                      }}
                    >
                      {msg.role === 'user' ? <User style={{ width: '15px', height: '15px' }} /> : <Sparkles style={{ width: '15px', height: '15px' }} />}
                    </div>

                    <div
                      style={{
                        padding: '12px 16px',
                        borderRadius: msg.role === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                        backgroundColor: msg.role === 'user' ? '#182030' : '#111722',
                        border: `1px solid ${msg.role === 'user' ? '#25324a' : '#1f2a3e'}`,
                        color: '#f8fafc',
                        fontSize: '13px',
                        lineHeight: 1.5,
                        boxShadow: '0 4px 14px rgba(0,0,0,0.25)'
                      }}
                    >
                      {msg.imageData && (
                        <div style={{ marginBottom: '8px' }}>
                          <img
                            src={msg.imageData.base64}
                            alt="Référence visuelle"
                            style={{
                              maxWidth: '220px',
                              maxHeight: '160px',
                              borderRadius: '8px',
                              border: '1px solid #334155',
                              objectFit: 'cover',
                              display: 'block'
                            }}
                          />
                        </div>
                      )}

                      {msg.content}

                      {msg.animation && (
                        <div
                          style={{
                            marginTop: '10px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            backgroundColor: '#0a0d14',
                            border: '1px solid #1f2737',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <CheckCircle2 style={{ width: '16px', height: '16px', color: '#10b981' }} />
                            <div>
                              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#ffffff' }}>
                                {msg.animation.name}
                              </div>
                              <div style={{ fontSize: '10px', color: '#94a3b8' }}>
                                {msg.animation.duration}s • {msg.animation.fps || 60} FPS • {Object.keys(msg.animation.tracks).length} pistes
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              if (msg.animation) onApplyAnimation(msg.animation);
                            }}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '6px',
                              backgroundColor: '#10b981',
                              border: 'none',
                              color: '#000000',
                              fontSize: '11px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px'
                            }}
                          >
                            <Play style={{ width: '11px', height: '11px', fill: '#000000' }} />
                            <span>Rejouer 3D</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isGenerating && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', maxWidth: '85%' }}>
                  <div
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '8px',
                      backgroundColor: '#064e3b',
                      border: '1px solid #10b981',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#34d399',
                      flexShrink: 0
                    }}
                  >
                    <RefreshCw style={{ width: '15px', height: '15px' }} />
                  </div>
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: '14px 14px 14px 2px',
                      backgroundColor: '#111722',
                      border: '1px solid #1f2a3e',
                      color: '#34d399',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                    <span>{generationStep || 'L\'IA calcule la chorégraphie biomécanique 60 FPS...'}</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </>
          )}
        </div>

        {/* 5. Error Alert */}
        {errorMsg && (
          <div
            style={{
              padding: '8px 16px',
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              borderTop: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertCircle style={{ width: '14px', height: '14px' }} />
              <span>{errorMsg}</span>
            </div>
            <button
              onClick={() => setErrorMsg(null)}
              style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '14px' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* 6. Refinement Suggestions */}
        {chatHistory.length > 0 && !isGenerating && (
          <div
            style={{
              padding: '6px 16px',
              backgroundColor: '#0a0d14',
              borderTop: '1px solid #1c2230',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              overflowX: 'auto',
              whiteSpace: 'nowrap'
            }}
          >
            <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', marginRight: '4px' }}>
              Ajustements :
            </span>
            {QUICK_REFINEMENTS.map((refin, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(refin)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '12px',
                  backgroundColor: '#121722',
                  border: '1px solid #1f283a',
                  color: '#94a3b8',
                  fontSize: '11px',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                {refin}
              </button>
            ))}
          </div>
        )}

        {/* 7. Attached Image Preview */}
        {selectedImage && (
          <div
            style={{
              padding: '8px 18px',
              backgroundColor: '#0c1017',
              borderTop: '1px solid #1c2230',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <div style={{ position: 'relative' }}>
              <img
                src={selectedImage.previewUrl}
                alt="Aperçu"
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '8px',
                  objectFit: 'cover',
                  border: '1px solid #10b981'
                }}
              />
              <button
                onClick={() => setSelectedImage(null)}
                style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  backgroundColor: '#ef4444',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>
              <div style={{ color: '#34d399', fontWeight: 'bold' }}>Image de référence attachée</div>
              <div>L'IA analysera la posture et les angles des membres de cette image.</div>
            </div>
          </div>
        )}

        {/* 8. Bottom Input Bar */}
        <div
          style={{
            padding: '12px 18px',
            backgroundColor: '#101520',
            borderTop: '1px solid #1c2433',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleFileSelect(e.target.files[0]);
              }
            }}
            accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
            style={{ display: 'none' }}
          />

          <div
            onPaste={handlePaste}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '8px',
              backgroundColor: '#161c29',
              border: '1px solid #253046',
              borderRadius: '12px',
              padding: '8px 12px'
            }}
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Ajouter une image ou glissez-la ici"
              style={{
                padding: '6px',
                borderRadius: '6px',
                backgroundColor: selectedImage ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
                border: selectedImage ? '1px solid #10b981' : 'none',
                color: selectedImage ? '#34d399' : '#94a3b8',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ImageIcon style={{ width: '18px', height: '18px' }} />
            </button>

            <textarea
              ref={textareaRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Décrivez votre animation (ex: Combo Katana 3 coups avec rotation, salto arrière, sort magique)..."
              disabled={isGenerating}
              rows={2}
              style={{
                flex: 1,
                backgroundColor: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#ffffff',
                fontSize: '13px',
                resize: 'none',
                fontFamily: 'inherit',
                lineHeight: 1.4
              }}
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={isGenerating || (!prompt.trim() && !selectedImage)}
              style={{
                backgroundColor: isGenerating || (!prompt.trim() && !selectedImage) ? '#242e42' : '#10b981',
                color: isGenerating || (!prompt.trim() && !selectedImage) ? '#64748b' : '#000000',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 16px',
                fontWeight: 'bold',
                fontSize: '12px',
                cursor: isGenerating || (!prompt.trim() && !selectedImage) ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>Générer</span>
              <Send style={{ width: '13px', height: '13px' }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
