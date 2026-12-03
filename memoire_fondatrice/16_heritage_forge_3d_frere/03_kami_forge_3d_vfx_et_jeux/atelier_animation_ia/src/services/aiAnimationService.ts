import { AnimationProject, R6_PARTS, R15_PARTS, RigType } from '../types/animation';
import { getRobloxSystemPrompt } from '../utils/aiPrompts';
import { normalizeKeyframes, repairKeyframe, sampleTrackAtTime } from '../utils/animationKinematics';

export type AIProvider = 'gemini' | 'openai' | 'claude' | 'ollama';

export interface AIServiceConfig {
  provider: AIProvider;
  apiKey: string;
  model?: string;
  baseUrl?: string;
  qualityPass?: boolean;
  styleMode?: 'aaa_combat' | 'anime' | 'realistic' | 'parkour' | 'casual';
  targetDuration?: number; // Optional user duration override
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  animation?: AnimationProject;
  assistantSummary?: string;
  imageData?: {
    base64: string;
    mimeType: string;
  };
}

export const STORAGE_KEY_AI_CONFIG = 'roblox_anim_ai_config_v1';
export const STORAGE_KEY_AI_CHAT_R6 = 'roblox_anim_ai_chat_r6_v1';
export const STORAGE_KEY_AI_CHAT_R15 = 'roblox_anim_ai_chat_r15_v1';

export function getSavedAIConfig(): AIServiceConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_AI_CONFIG);
    if (saved) {
      return { baseUrl: '/ollama', qualityPass: true, styleMode: 'aaa_combat', ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Erreur chargement config AI:', e);
  }
  return {
    provider: 'gemini',
    apiKey: '',
    model: 'gemini-2.5-flash',
    baseUrl: '/ollama',
    qualityPass: true,
    styleMode: 'aaa_combat'
  };
}

export function saveAIConfig(config: AIServiceConfig) {
  try {
    localStorage.setItem(STORAGE_KEY_AI_CONFIG, JSON.stringify(config));
  } catch (e) {
    console.error('Erreur sauvegarde config AI:', e);
  }
}

export function getSavedAIChatHistory(rig: RigType = 'R6'): AIChatMessage[] {
  try {
    const key = rig === 'R15' ? STORAGE_KEY_AI_CHAT_R15 : STORAGE_KEY_AI_CHAT_R6;
    const saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Erreur chargement historique chat AI:', e);
  }
  return [];
}

export function saveAIChatHistory(history: AIChatMessage[], rig: RigType = 'R6') {
  try {
    const key = rig === 'R15' ? STORAGE_KEY_AI_CHAT_R15 : STORAGE_KEY_AI_CHAT_R6;
    localStorage.setItem(key, JSON.stringify(history.slice(-30)));
  } catch (e) {
    console.error('Erreur sauvegarde historique chat AI:', e);
  }
}

export function clearAIChatHistory(rig: RigType = 'R6') {
  try {
    const key = rig === 'R15' ? STORAGE_KEY_AI_CHAT_R15 : STORAGE_KEY_AI_CHAT_R6;
    localStorage.removeItem(key);
  } catch (e) {
    console.error('Erreur suppression historique chat AI:', e);
  }
}

// Extract model list dynamically
export async function fetchAvailableModels(provider: AIProvider, apiKey: string, baseUrl = '/ollama'): Promise<string[]> {
  if (provider === 'gemini') return fetchGeminiModels(apiKey);
  if (provider === 'openai') return fetchOpenAIModels(apiKey);
  if (provider === 'claude') return fetchClaudeModels(apiKey);
  return fetchOllamaModels(baseUrl);
}

async function fetchGeminiModels(apiKey: string): Promise<string[]> {
  const key = apiKey.trim();
  if (!key) return [];
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
  if (!res.ok) throw new Error(`Clé Gemini refusée ou service indisponible (${res.status})`);
  const data = await res.json();
  const models = Array.isArray(data.models) ? data.models
    .filter((m: any) => m.supportedGenerationMethods?.includes('generateContent'))
    .map((m: any) => m.name.replace('models/', '')) : [];
  if (models.length === 0) throw new Error('Aucun modèle Gemini disponible avec cette clé.');
  return models;
}

async function fetchOpenAIModels(apiKey: string): Promise<string[]> {
  const key = apiKey.trim();
  if (!key) return [];
  const res = await fetch('https://api.openai.com/v1/models', {
    headers: { Authorization: `Bearer ${key}` }
  });
  if (!res.ok) throw new Error(`Clé OpenAI refusée ou service indisponible (${res.status})`);
  const data = await res.json();
  const allowed = ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'o1', 'o3-mini'];
  const models = Array.isArray(data.data) ? data.data
    .map((m: any) => m.id)
    .filter((id: string) => allowed.some((a) => id.startsWith(a))) : [];
  return models.length > 0 ? models : ['gpt-4o-mini', 'gpt-4o'];
}

async function fetchClaudeModels(apiKey: string): Promise<string[]> {
  const key = apiKey.trim();
  if (!key) return [];
  const res = await fetch('https://api.anthropic.com/v1/models?limit=100', {
    headers: {
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    }
  });
  if (!res.ok) throw new Error(`Clé Claude refusée ou service indisponible (${res.status})`);
  const data = await res.json();
  const models = Array.isArray(data.data) ? data.data
    .map((model: any) => model.id)
    .filter((id: any) => typeof id === 'string' && id.startsWith('claude-')) : [];
  return models.length > 0 ? models : ['claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022'];
}

async function fetchOllamaModels(baseUrl = '/ollama'): Promise<string[]> {
  const url = baseUrl.replace(/\/+$/, '') + '/api/tags';
  const res = await fetch(url);
  if (!res.ok) throw new Error('Ollama local injoignable.');
  const data = await res.json();
  return Array.isArray(data.models) ? data.models.map((m: any) => m.name) : [];
}

// Clean and resilient JSON parser from LLM response
function extractAndParseJSON(text: string): any {
  let clean = text.trim();
  if (clean.includes('```json')) {
    clean = clean.split('```json')[1].split('```')[0].trim();
  } else if (clean.includes('```')) {
    clean = clean.split('```')[1].split('```')[0].trim();
  } else {
    const firstBrace = clean.indexOf('{');
    const lastBrace = clean.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      clean = clean.substring(firstBrace, lastBrace + 1);
    }
  }
  // Strip trailing commas before closing braces/brackets
  clean = clean.replace(/,(\s*[}\]])/g, '$1');
  return JSON.parse(clean);
}

// Infer duration dynamically from prompt when not specified
export function inferActionDuration(prompt: string, userOverride?: number): number {
  if (userOverride && Number.isFinite(userOverride) && userOverride > 0.4) {
    return Math.min(15, userOverride);
  }
  const p = prompt.toLowerCase();
  if (/(\d+)\s*(s|sec|secondes?)/i.test(p)) {
    const match = p.match(/(\d+(\.\d+)?)\s*(s|sec|secondes?)/i);
    if (match && match[1]) {
      const parsed = parseFloat(match[1]);
      if (parsed >= 0.5 && parsed <= 15) return parsed;
    }
  }
  if (p.includes('épique') || p.includes('epique') || p.includes('8s') || p.includes('cinématique')) return 7.5;
  if (p.includes('longue') || p.includes('parkour') || p.includes('danse') || (/\bkata\b/i.test(p)) || p.includes('enchaînement')) return 5.0;
  if (p.includes('combo') || p.includes('3 coups') || p.includes('combinaison') || p.includes('acrobatie') || p.includes('salto')) return 3.2;
  if (p.includes('rapide') || p.includes('jab') || p.includes('esquive') || p.includes('slash')) return 1.4;
  return 2.6;
}

// Deterministic secondary-motion synthesis for joints omitted by an LLM.
// Only locomotion is synthesized: for other actions, neutral joints are safer
// than invented gestures that could contradict the choreography.
export function synthesizeMissingJoint(
  part: string, prompt: string, duration: number, rig: RigType
) {
  const locomotion = /\b(walk|walking|run|running|jog|sprint|marche|marcher|court|courir|course)\b/i.test(prompt);
  if (!locomotion) return null;
  const running = /\b(run|running|sprint|court|courir|course)\b/i.test(prompt);
  const cycles = Math.max(1, Math.round(duration * (running ? 2.5 : 1.5)));
  const samples = cycles * 8;
  const leg = /(?:Leg|Foot)/.test(part);
  const arm = /(?:Arm|Hand)/.test(part);
  const torso = /Torso/.test(part);
  const root = part === 'HumanoidRootNode';
  if (!leg && !arm && !torso && !root) return null;
  const side = /Left/.test(part) ? -1 : 1;
  const lowerLeg = /LowerLeg/.test(part);
  const upperLeg = /UpperLeg/.test(part) || (rig === 'R6' && leg);
  const upperArm = /UpperArm/.test(part) || (rig === 'R6' && arm);
  const lowerArm = /LowerArm/.test(part);
  const foot = /Foot/.test(part);
  const stride = running ? 48 : 28;
  const keyframes = Array.from({ length: samples + 1 }, (_, i) => {
    const t = duration * i / samples;
    const phase = 2 * Math.PI * cycles * i / samples;
    const wave = Math.sin(phase + (side < 0 ? Math.PI : 0));
    const swing = leg ? wave : -wave;
    const rotation: [number, number, number] = [
      upperLeg ? stride * swing : lowerLeg ? -Math.max(0, -wave) * (running ? 65 : 38)
      : upperArm ? stride * 0.65 * swing : lowerArm ? 18 + Math.max(0, swing) * 22
      : foot ? -wave * 12 : torso ? 2 * Math.sin(phase * 2) : 0,
      torso ? Math.sin(phase) * 4 : 0,
      torso ? Math.sin(phase) * 3 : 0
    ];
    const position: [number, number, number] = root
      ? [0, (running ? 0.09 : 0.045) * (1 - Math.cos(phase * 2)), 0]
      : [0, 0, 0];
    return repairKeyframe({ time: t, position, rotation, easing: 'sine' }, part, duration, rig);
  });
  return normalizeKeyframes(keyframes);
}

// Sanitizes raw AI output into a valid AnimationProject with clamped values and quaternions
function sanitizeAnimationProject(
  raw: any,
  userPrompt: string,
  rig: RigType = 'R6',
  targetDurationOverride?: number
): { project: AnimationProject; summary: string } {
  raw = raw && typeof raw === 'object' ? raw : {};
  const requestedDuration = Number(raw?.duration);
  const fallbackDuration = inferActionDuration(userPrompt, targetDurationOverride);
  const duration = targetDurationOverride && Number.isFinite(targetDurationOverride) && targetDurationOverride >= 0.5
    ? Math.min(15, targetDurationOverride)
    : Number.isFinite(requestedDuration) && requestedDuration >= 0.5
      ? Math.max(0.5, Math.min(15, requestedDuration)) : fallbackDuration;

  const requestedFps = Number(raw?.fps);
  const fps = Number.isFinite(requestedFps) ? Math.max(24, Math.min(120, Math.round(requestedFps))) : 60;
  const name = raw.name && typeof raw.name === 'string' ? raw.name : 'Animation IA AAA';
  const summary = raw.assistantSummary && typeof raw.assistantSummary === 'string' 
    ? raw.assistantSummary 
    : `Animation "${name}" (${duration}s à ${fps} FPS) générée avec biomécanique AAA.`;

  const sanitizedTracks: any = {};
  const partsList = rig === 'R15' ? R15_PARTS : R6_PARTS;

  partsList.forEach((part) => {
    const rawTrack = raw.tracks ? raw.tracks[part] : null;
    const rawKfs: any[] = rawTrack?.keyframes && Array.isArray(rawTrack.keyframes) ? rawTrack.keyframes : [];

    if (rawKfs.length === 0) {
      const synthesized = synthesizeMissingJoint(part, userPrompt, duration, rig);
      if (synthesized) {
        sanitizedTracks[part] = { jointName: part, keyframes: synthesized };
        return;
      }
      sanitizedTracks[part] = {
        jointName: part,
        keyframes: [
          { time: 0, position: [0, 0, 0], rotation: [0, 0, 0], quaternion: [0, 0, 0, 1], easing: 'easeInOut' },
          { time: duration, position: [0, 0, 0], rotation: [0, 0, 0], quaternion: [0, 0, 0, 1], easing: 'easeInOut' }
        ]
      };
      return;
    }

    const cleanedKfs = rawKfs.map((k) => repairKeyframe(k, part, duration, rig));

    // Ensure keyframe at t=0
    if (!cleanedKfs.some((k) => Math.abs(k.time) < 0.04)) {
      cleanedKfs.push({ time: 0, position: [0, 0, 0], rotation: [0, 0, 0], quaternion: [0, 0, 0, 1], easing: 'easeInOut' });
    }

    // Hold or recover last pose at t=duration
    if (!cleanedKfs.some((k) => Math.abs(k.time - duration) < 0.04)) {
      const lastAuthored = [...cleanedKfs].sort((a, b) => b.time - a.time)[0];
      cleanedKfs.push(repairKeyframe({ ...lastAuthored, time: duration }, part, duration, rig));
    }

    let normalizedKfs = normalizeKeyframes(cleanedKfs);

    // DENSITY ENHANCEMENT: If the animation is long (> 2s) and there are huge gaps (> 1.2s), fill in intermediate samples with SLERP
    if (duration >= 2.0 && normalizedKfs.length >= 2) {
      const filled: any[] = [];
      for (let i = 0; i < normalizedKfs.length - 1; i++) {
        filled.push(normalizedKfs[i]);
        const curr = normalizedKfs[i];
        const nxt = normalizedKfs[i + 1];
        const gap = nxt.time - curr.time;
        if (gap > 1.2) {
          const midTime = Number(((curr.time + nxt.time) / 2).toFixed(3));
          const sample = sampleTrackAtTime(normalizedKfs, midTime);
          filled.push({
            time: midTime,
            position: sample.position,
            rotation: sample.rotation,
            quaternion: sample.quaternion,
            easing: curr.easing || 'easeInOut'
          });
        }
      }
      filled.push(normalizedKfs[normalizedKfs.length - 1]);
      normalizedKfs = normalizeKeyframes(filled);
    }

    sanitizedTracks[part] = {
      jointName: part,
      keyframes: normalizedKfs
    };
  });

  return {
    project: {
      id: `ai-anim-${Date.now()}`,
      name,
      fps,
      duration,
      rigType: rig,
      tracks: sanitizedTracks
    },
    summary
  };
}

// Build conversational contextual prompt with style modifiers
function buildConversationalPrompt(
  newPrompt: string,
  history: AIChatMessage[] = [],
  currentAnim?: AnimationProject | null,
  hasImage = false,
  styleMode?: string
): string {
  let context = '';

  if (styleMode) {
    const styleDescriptions: Record<string, string> = {
      aaa_combat: "STYLE: Combat de Jeu AAA. Frappes percutantes, anticipations nettes, torsions du torse puissantes, postures basses et impact lourd.",
      anime: "STYLE: Anime Shōnen Héroïque. Poses clés très exagérées, pauses dynamiques (freeze frames), tractions rapides et dégagements spectaculaires.",
      realistic: "STYLE: Réaliste & Biomécanique. Transferts de poids subtils, inertie physique, respiration du torse et conservation de l'équilibre.",
      parkour: "STYLE: Parkour & Gymnastique. Continuité de la trajectoire, roulades de sécurité, compressions des genoux à la réception et élan fluide.",
      casual: "STYLE: Casual & Vivant. Gestuelle naturelle, balancement d'épaules et asymétrie humaine décontractée."
    };
    context += `\n[CHOREOGRAPHY DIRECTIVE: ${styleDescriptions[styleMode] || styleDescriptions.aaa_combat}]\n`;
  }

  if (history.length > 0) {
    context += '\n════════════════════════════════════════════════════════════════\nHISTORIQUE DE DIALOGUE (Contexte Itératif) :\n════════════════════════════════════════════════════════════════\n';
    history.slice(-6).forEach((msg) => {
      const roleLabel = msg.role === 'user' ? 'Utilisateur' : 'Assistant (Animation Précédente)';
      context += `[${roleLabel}]: ${msg.content || msg.assistantSummary || ''}\n`;
    });
  }

  if (currentAnim && currentAnim.tracks) {
    const compactTracks: any = {};
    Object.entries(currentAnim.tracks).forEach(([part, track]: [string, any]) => {
      compactTracks[part] = track.keyframes?.map((kf: any) => ({
        t: kf.time,
        pos: kf.position,
        rot: kf.rotation
      }));
    });
    context += `\nANIMATION ACTUELLE DE RÉFÉRENCE JSON:\n${JSON.stringify({ name: currentAnim.name, duration: currentAnim.duration, fps: currentAnim.fps, tracks: compactTracks })}\n`;
  }

  context += `\n════════════════════════════════════════════════════════════════\nINSTRUCTION / ACTION DEMANDÉE :\n"${newPrompt}"\n════════════════════════════════════════════════════════════════\n`;
  if (hasImage) {
    context += `[IMAGE DE RÉFÉRENCE FOURNIE]: Analysez minutieusement la pose, la ligne d'action et la gestuelle de l'image. Reproduisez fidèlement cette pose et intégrez-la dans la chorégraphie Roblox.`;
  }
  context += `Générez l'animation complète selon les 12 principes d'animation Roblox et le format JSON requis.\n`;

  return context;
}

// ════════════════════════════════════════════════════════════════════════════
// API CALLERS (Gemini, OpenAI, Claude, Ollama)
// ════════════════════════════════════════════════════════════════════════════

async function callGemini(
  apiKey: string,
  selectedModel: string,
  formattedPrompt: string,
  rig: RigType,
  imageData?: { base64: string; mimeType: string },
  systemPromptOverride?: string
): Promise<any> {
  const systemPrompt = systemPromptOverride || getRobloxSystemPrompt(rig);
  let validModels: string[] = [];
  try {
    const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey.trim()}`);
    if (listRes.ok) {
      const listData = await listRes.json();
      if (listData.models && Array.isArray(listData.models)) {
        validModels = listData.models
          .filter((m: any) => m.supportedGenerationMethods?.includes('generateContent'))
          .map((m: any) => m.name.replace('models/', ''));
      }
    }
  } catch (e) {
    console.warn('Erreur ListModels:', e);
  }

  const candidateModels = Array.from(new Set([
    selectedModel,
    ...validModels,
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'gemini-2.0-flash',
    'gemini-1.5-flash',
    'gemini-1.5-pro'
  ])).filter(Boolean);

  let lastError: any = null;

  for (const model of candidateModels) {
    if (validModels.length > 0 && !validModels.includes(model)) {
      continue;
    }

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`;

        const parts: any[] = [
          { text: `${systemPrompt}\n\n${formattedPrompt}` }
        ];

        if (imageData && imageData.base64) {
          parts.push({
            inlineData: {
              data: imageData.base64,
              mimeType: imageData.mimeType || 'image/jpeg'
            }
          });
        }

        const bodyPayload: any = {
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.65,
            maxOutputTokens: 16384
          }
        };

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyPayload)
        });

        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          const msg = errBody?.error?.message || `HTTP ${res.status}`;
          throw new Error(`[${model}] ${msg}`);
        }

        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error(`Réponse vide de ${model}`);
        return extractAndParseJSON(text);
      } catch (err: any) {
        lastError = err;
        await new Promise((r) => setTimeout(r, 600));
      }
    }
  }

  throw lastError || new Error('Échec des appels aux modèles Gemini.');
}

async function callOpenAI(
  apiKey: string,
  selectedModel: string,
  formattedPrompt: string,
  rig: RigType,
  imageData?: { base64: string; mimeType: string },
  systemPromptOverride?: string
): Promise<any> {
  const systemPrompt = systemPromptOverride || getRobloxSystemPrompt(rig);
  const userContent: any[] = [{ type: 'text', text: formattedPrompt }];

  if (imageData && imageData.base64) {
    userContent.push({
      type: 'image_url',
      image_url: { url: `data:${imageData.mimeType || 'image/jpeg'};base64,${imageData.base64}` }
    });
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: selectedModel || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent }
      ],
      temperature: 0.65,
      max_tokens: 8192
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Erreur OpenAI (${res.status})`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Réponse vide d\'OpenAI.');
  return extractAndParseJSON(text);
}

async function callClaude(
  apiKey: string,
  selectedModel: string,
  formattedPrompt: string,
  rig: RigType,
  imageData?: { base64: string; mimeType: string },
  systemPromptOverride?: string
): Promise<any> {
  const systemPrompt = systemPromptOverride || getRobloxSystemPrompt(rig);
  const userContent: any[] = [];

  if (imageData && imageData.base64) {
    userContent.push({
      type: 'image',
      source: {
        type: 'base64',
        media_type: imageData.mimeType || 'image/jpeg',
        data: imageData.base64
      }
    });
  }
  userContent.push({ type: 'text', text: formattedPrompt });

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey.trim(),
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: selectedModel || 'claude-3-5-sonnet-20241022',
      system: systemPrompt,
      messages: [{ role: 'user', content: userContent }],
      max_tokens: 8192,
      temperature: 0.65
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Erreur Claude (${res.status})`);
  }

  const data = await res.json();
  const text = data?.content?.[0]?.text;
  if (!text) throw new Error('Réponse vide de Claude.');
  return extractAndParseJSON(text);
}

async function callOllama(
  baseUrl: string,
  model: string,
  formattedPrompt: string,
  rig: RigType,
  imageData?: { base64: string; mimeType: string },
  systemPromptOverride?: string
): Promise<any> {
  const systemPrompt = systemPromptOverride || getRobloxSystemPrompt(rig);
  const url = baseUrl.replace(/\/+$/, '') + '/api/generate';
  const images = imageData?.base64 ? [imageData.base64] : undefined;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      system: systemPrompt,
      prompt: formattedPrompt,
      images,
      stream: false,
      options: { temperature: 0.65 }
    })
  });

  if (!res.ok) throw new Error(`Erreur Ollama (${res.status})`);
  const data = await res.json();
  if (!data?.response) throw new Error('Réponse vide d\'Ollama.');
  return extractAndParseJSON(data.response);
}

const MOTION_PLANNER_SYSTEM_PROMPT = `You are the Master Spatial Choreography Planner for Roblox Humanoid Rigs.
Do NOT output joint angles or animation tracks. Convert the requested action into a rich, structured, multi-phase motion plan in strict JSON.

Required schema:
{
  "summary": "Full description of the choreography and narrative arc",
  "actionCategory": "locomotion|stationary|airborne|combo|acrobatics|spell",
  "estimatedDuration": 3.5,
  "looping": false,
  "beats": [
    {
      "phaseIndex": 1,
      "name": "Phase name (e.g. Deep Anticipation & Coiling)",
      "timeNormalized": 0.0,
      "purpose": "Biomechanical description of this phase",
      "support": { "leftFoot": "planted|pivoting|stepping|airborne", "rightFoot": "planted|pivoting|stepping|airborne" },
      "centerOfMass": "Pelvis shift and height (crouch dip Y: -0.3, neutral 0, jump +1.2)",
      "pelvis": "Hip yaw rotation into strike",
      "torso": "Spinal contrapposto counter-twist",
      "headAndGaze": "Target focus point",
      "leftHandTarget": "Target location in 3D space",
      "rightHandTarget": "Target location in 3D space"
    }
  ]
}

Decompose complex actions into 4 to 8 distinct beats covering windup, strikes, combo transitions, climax, and recovery.
Output ONLY JSON.`;

function buildPlanExecutionPrompt(originalContext: string, motionPlan: any, rig: RigType): string {
  return `${originalContext}

CHORÉGRAPHIE SPATIO-TEMPORELLE VALIDÉE :
${JSON.stringify(motionPlan, null, 2)}

En vous appuyant sur cette planification faisant autorité, convertissez chaque phase en keyframes haute densité (60 FPS) pour le rig ${rig}.
Veillez à ce que le mouvement se propage de la chaîne cinématique (racine -> torse -> membres) et respecte les contraintes anatomiques Motor6D.
Générez le JSON final complet conforme au schéma requis.`;
}

async function callConfiguredProvider(
  config: AIServiceConfig,
  prompt: string,
  rig: RigType,
  imageData?: { base64: string; mimeType: string },
  systemPromptOverride?: string
): Promise<any> {
  if (config.provider === 'gemini') {
    if (!config.apiKey.trim()) throw new Error('Clé API Gemini requise.');
    return callGemini(config.apiKey, config.model || 'gemini-2.5-flash', prompt, rig, imageData, systemPromptOverride);
  }
  if (config.provider === 'openai') {
    if (!config.apiKey.trim()) throw new Error('Clé API OpenAI requise.');
    return callOpenAI(config.apiKey, config.model || 'gpt-4o-mini', prompt, rig, imageData, systemPromptOverride);
  }
  if (config.provider === 'claude') {
    if (!config.apiKey.trim()) throw new Error('Clé API Claude requise.');
    return callClaude(config.apiKey, config.model || 'claude-3-5-sonnet-20241022', prompt, rig, imageData, systemPromptOverride);
  }
  if (!config.model) throw new Error('Sélectionnez un modèle Ollama installé.');
  return callOllama(config.baseUrl || '/ollama', config.model, prompt, rig, imageData, systemPromptOverride);
}

// ════════════════════════════════════════════════════════════════════════════
// MAIN GENERATION PIPELINE
// ════════════════════════════════════════════════════════════════════════════

export async function generateAIAnimation(
  prompt: string,
  config: AIServiceConfig,
  onProgress?: (step: string) => void,
  rig: RigType = 'R6',
  history: AIChatMessage[] = [],
  currentAnim?: AnimationProject | null,
  imageData?: { base64: string; mimeType: string }
): Promise<{ project: AnimationProject; summary: string }> {
  if ((!prompt || prompt.trim().length < 2) && !imageData) {
    throw new Error('Veuillez formuler une instruction ou joindre une image de référence.');
  }

  const hasImage = !!imageData && !!imageData.base64;
  const isRefinement = history.length > 0 || !!currentAnim;

  if (onProgress) {
    if (hasImage) {
      onProgress(`📸 Analyse visuelle de l'image & extraction de pose ${rig}...`);
    } else if (isRefinement) {
      onProgress(`⚡ Analyse de vos retours & raffinement ${rig}...`);
    } else {
      onProgress(`🧠 Analyse biomécanique & dynamique ${rig}...`);
    }
  }

  const userText = prompt.trim() || "Analyse l'image ci-jointe et génère une animation Roblox fidèle à cette action.";
  const formattedPrompt = buildConversationalPrompt(userText, history, currentAnim, hasImage, config.styleMode);
  let rawJson: any;

  const providerLabel = config.provider === 'ollama' ? `Ollama local (${config.model || 'auto'})` : `${config.provider.toUpperCase()} (${config.model || 'auto'})`;

  if (config.qualityPass !== false) {
    if (onProgress) onProgress(`🎬 Planification de la chorégraphie spatiale via ${providerLabel}...`);
    const motionPlan = await callConfiguredProvider(config, userText, rig, imageData, MOTION_PLANNER_SYSTEM_PROMPT);
    if (onProgress) onProgress('✨ Synthèse haute densité des keyframes & chaînes cinématiques...');
    rawJson = await callConfiguredProvider(config, buildPlanExecutionPrompt(formattedPrompt, motionPlan, rig), rig);
  } else {
    if (onProgress) onProgress(`⚡ Génération directe via ${providerLabel}...`);
    rawJson = await callConfiguredProvider(config, formattedPrompt, rig, imageData);
  }

  if (onProgress) onProgress('🛡️ Validation des angles Motor6D & lissage cinématique...');
  return sanitizeAnimationProject(rawJson, userText, rig, config.targetDuration);
}
