import React, { useState } from 'react';
import { Calculator, Sparkles, ChevronDown, ChevronUp, Check, AlertCircle, ArrowRight, BookOpen } from 'lucide-react';
import {
  CONSTANTS,
  frequencyFromWavelength,
  energyJoulesFromWavelength,
  joulesToEv,
  evToJoules,
  wavelengthFromFrequency,
  formatScientific,
  getPerceivedColorName,
  wavelengthToRGB,
  getDetailedPhotonCalculationFromLambda,
} from '../../utils/physics';
import { MODULE_4_NUMERIC_DRILLS } from '../../data/questions';
import { useUserProgress } from '../../context/UserProgressContext';

export const QuantumCalculator: React.FC = () => {
  const { addXP, recordQuestionResult } = useUserProgress();

  // Calculator inputs
  const [inputMode, setInputMode] = useState<'lambda' | 'freq' | 'energy'>('lambda');
  const [lambdaInput, setLambdaInput] = useState<number>(550);
  const [freqInput, setFreqInput] = useState<number>(545); // in THz
  const [energyEvInput, setEnergyEvInput] = useState<number>(2.26); // in eV
  const [showDetailedSteps, setShowDetailedSteps] = useState<boolean>(true);

  // Practice Drills State
  const [currentDrillIndex, setCurrentDrillIndex] = useState<number>(0);
  const [userNumericAnswer, setUserNumericAnswer] = useState<string>('');
  const [drillSubmitted, setDrillSubmitted] = useState<boolean>(false);
  const [drillIsCorrect, setDrillIsCorrect] = useState<boolean | null>(null);
  const [drillShowHint, setDrillShowHint] = useState<boolean>(false);

  // Derived values based on active mode
  let effectiveLambda = lambdaInput;
  if (inputMode === 'freq') {
    const fHz = freqInput * 1e12;
    effectiveLambda = Math.max(10, Math.min(2000, Math.round(wavelengthFromFrequency(fHz))));
  } else if (inputMode === 'energy') {
    const eJ = evToJoules(energyEvInput);
    const lambdaM = (CONSTANTS.h * CONSTANTS.c) / eJ;
    effectiveLambda = Math.max(10, Math.min(2000, Math.round(lambdaM * 1e9)));
  }

  const freqHz = frequencyFromWavelength(effectiveLambda);
  const freqTHz = freqHz / 1e12;
  const energyJ = energyJoulesFromWavelength(effectiveLambda);
  const energyEV = joulesToEv(energyJ);
  const colorData = wavelengthToRGB(effectiveLambda);
  const colorName = getPerceivedColorName(effectiveLambda);
  const detailedBreakdown = getDetailedPhotonCalculationFromLambda(effectiveLambda);

  // Drill evaluation
  const currentDrill = MODULE_4_NUMERIC_DRILLS[currentDrillIndex];

  const handleDrillSubmit = () => {
    if (!userNumericAnswer.trim()) return;
    const parsedVal = parseFloat(userNumericAnswer.replace(',', '.'));
    if (isNaN(parsedVal)) return;

    const correctVal = Number(currentDrill.correctAnswer);
    const tolerance = currentDrill.tolerance || 1;
    const passed = Math.abs(parsedVal - correctVal) <= tolerance;

    setDrillSubmitted(true);
    setDrillIsCorrect(passed);
    recordQuestionResult(currentDrill.id, passed);
    if (passed) {
      addXP(30, 'Calcul numérique validé !');
    }
  };

  const handleNextDrill = () => {
    if (currentDrillIndex < MODULE_4_NUMERIC_DRILLS.length - 1) {
      setCurrentDrillIndex(currentDrillIndex + 1);
      setUserNumericAnswer('');
      setDrillSubmitted(false);
      setDrillIsCorrect(null);
      setDrillShowHint(false);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-700/60 shadow-xl space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Calculator className="text-cyan-400" size={20} />
          <h3 className="text-lg font-semibold text-white tracking-wide">
            Laboratoire de Calcul Photonique & Quantique
          </h3>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Convertis instantanément, visualise la rédaction type bac et entraîne-toi sur des calculs numériques
        </p>
      </div>

      {/* Physics Constants Reference Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 text-xs font-mono">
        <div className="flex items-center justify-between">
          <span className="text-slate-400">c (célérité) :</span>
          <span className="text-cyan-300 font-bold">2,998 × 10⁸ m·s⁻¹</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-400">h (Planck) :</span>
          <span className="text-purple-300 font-bold">6,626 × 10⁻³⁴ J·s</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-400">1 eV (électronvolt) :</span>
          <span className="text-amber-300 font-bold">1,602 × 10⁻¹⁹ J</span>
        </div>
      </div>

      {/* Calculator Main Section */}
      <div className="space-y-6 bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            1. Choisis ta grandeur d'entrée :
          </span>

          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setInputMode('lambda')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition ${
                inputMode === 'lambda'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              λ (Longueur d'onde)
            </button>
            <button
              onClick={() => setInputMode('freq')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition ${
                inputMode === 'freq'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              f (Fréquence)
            </button>
            <button
              onClick={() => setInputMode('energy')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition ${
                inputMode === 'energy'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              E (Énergie en eV)
            </button>
          </div>
        </div>

        {/* Input slider / field */}
        {inputMode === 'lambda' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">Valeur de la longueur d'onde λ :</span>
              <span className="text-cyan-400 text-base font-bold">{lambdaInput} nm</span>
            </div>
            <input
              type="range"
              min={300}
              max={900}
              step={1}
              value={lambdaInput}
              onChange={(e) => setLambdaInput(Number(e.target.value))}
              className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>
        )}

        {inputMode === 'freq' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">Fréquence f (en THz = 10¹² Hz) :</span>
              <span className="text-cyan-400 text-base font-bold">{freqInput} THz</span>
            </div>
            <input
              type="range"
              min={330}
              max={1000}
              step={5}
              value={freqInput}
              onChange={(e) => setFreqInput(Number(e.target.value))}
              className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>
        )}

        {inputMode === 'energy' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">Énergie du photon E (en eV) :</span>
              <span className="text-amber-400 text-base font-bold">{energyEvInput.toFixed(2)} eV</span>
            </div>
            <input
              type="range"
              min={1.3}
              max={4.2}
              step={0.05}
              value={energyEvInput}
              onChange={(e) => setEnergyEvInput(Number(e.target.value))}
              className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
          </div>
        )}

        {/* Results Live Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-mono">Longueur d'onde λ</span>
            <div className="text-base font-bold text-white font-mono mt-1">
              {effectiveLambda} nm
            </div>
            <span className="text-[10px] text-slate-400 font-mono">
              {(effectiveLambda * 1e-9).toExponential(2)} m
            </span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-mono">Fréquence f</span>
            <div className="text-base font-bold text-cyan-300 font-mono mt-1">
              {freqTHz.toFixed(1)} THz
            </div>
            <span className="text-[10px] text-slate-400 font-mono">
              {formatScientific(freqHz, 3)} Hz
            </span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-mono">Énergie E (Joules)</span>
            <div className="text-base font-bold text-purple-300 font-mono mt-1">
              {formatScientific(energyJ, 3)} J
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Unité S.I.</span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
            <span className="text-[11px] text-slate-400 font-mono">Énergie E (eV)</span>
            <div className="text-base font-bold text-amber-300 font-mono mt-1">
              {energyEV.toFixed(2)} eV
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: colorData.hex }}
              />
              <span className="text-[10px] text-slate-300 truncate">{colorName}</span>
            </div>
          </div>
        </div>

        {/* 6-Step Pedagogical Breakdown Toggle */}
        <div className="space-y-3 pt-2">
          <button
            onClick={() => setShowDetailedSteps(!showDetailedSteps)}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 transition"
          >
            <span className="flex items-center gap-2">
              <Sparkles size={16} className="text-cyan-400" />
              Rédaction type Baccalauréat en 6 étapes (Développement rigoureux)
            </span>
            {showDetailedSteps ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showDetailedSteps && (
            <div className="bg-slate-950/90 rounded-xl p-4 border border-cyan-500/30 space-y-3 text-xs leading-relaxed animate-in fade-in duration-200">
              <div className="space-y-1">
                <span className="font-bold text-cyan-400">1. Formules littérales :</span>
                <p className="font-mono text-slate-300 pl-3">{detailedBreakdown.formula}</p>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-cyan-400">2. Données physiques :</span>
                <ul className="list-disc list-inside text-slate-300 pl-3 font-mono space-y-0.5">
                  {Object.entries(detailedBreakdown.knownValues).map(([k, v]) => (
                    <li key={k}>
                      {k} = {v}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-cyan-400">3. Conversions d'unités indispensables :</span>
                <p className="font-mono text-amber-300 pl-3">
                  {detailedBreakdown.conversions.join(' ')}
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-cyan-400">4. Remplacement numérique :</span>
                <p className="font-mono text-slate-300 pl-3 whitespace-pre-line">
                  {detailedBreakdown.substitution}
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-cyan-400">5. Calcul brut :</span>
                <p className="font-mono text-slate-400 pl-3">{detailedBreakdown.rawResult}</p>
              </div>

              <div className="space-y-1 bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="font-bold text-emerald-400">6. Résultat final & chiffres significatifs :</span>
                <p className="font-mono font-bold text-white whitespace-pre-line my-1">
                  {detailedBreakdown.finalResult}
                </p>
                <p className="text-[11px] text-slate-400 italic">
                  {detailedBreakdown.significantFiguresExplanation}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Practice Drills with Real Numerical Evaluation */}
      <div className="space-y-4 bg-slate-950/80 p-5 rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="text-purple-400" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Exercice d'entraînement numérique (#{currentDrillIndex + 1}/{MODULE_4_NUMERIC_DRILLS.length})
            </span>
          </div>

          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-purple-300 border border-slate-800">
            Tolérance : ±{currentDrill.tolerance} {currentDrill.unit}
          </span>
        </div>

        <p className="text-sm text-slate-200 font-sans font-medium">
          {currentDrill.question}
        </p>

        {currentDrill.context && (
          <div className="text-xs text-slate-400 font-mono bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
            {currentDrill.context}
          </div>
        )}

        {/* Input & Validation Form */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <div className="relative flex items-center">
            <input
              type="text"
              disabled={drillSubmitted}
              placeholder="Ex: 474"
              value={userNumericAnswer}
              onChange={(e) => setUserNumericAnswer(e.target.value)}
              className="bg-slate-900 text-sm font-mono text-white px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-400 w-36 disabled:opacity-60"
            />
            {currentDrill.unit && (
              <span className="ml-2 font-mono text-xs text-slate-400 font-bold">
                {currentDrill.unit}
              </span>
            )}
          </div>

          {!drillSubmitted ? (
            <button
              disabled={!userNumericAnswer.trim()}
              onClick={handleDrillSubmit}
              className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-cyan-500 hover:bg-cyan-400 text-slate-950 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              Vérifier mon calcul
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setDrillSubmitted(false);
                  setUserNumericAnswer('');
                  setDrillIsCorrect(null);
                }}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition"
              >
                Recommencer
              </button>
              {currentDrillIndex < MODULE_4_NUMERIC_DRILLS.length - 1 && (
                <button
                  onClick={handleNextDrill}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center gap-1.5 transition"
                >
                  Exercice suivant
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          )}

          {!drillSubmitted && !drillShowHint && (
            <button
              onClick={() => setDrillShowHint(true)}
              className="text-xs text-slate-400 hover:text-amber-300 transition underline underline-offset-4"
            >
              Besoin d'un indice ?
            </button>
          )}
        </div>

        {drillShowHint && !drillSubmitted && (
          <div className="text-xs text-amber-300/90 bg-amber-950/30 p-2.5 rounded-lg border border-amber-800/40">
            💡 {currentDrill.hint}
          </div>
        )}

        {/* Drill Feedback */}
        {drillSubmitted && (
          <div
            className={`p-3.5 rounded-xl border space-y-1.5 text-xs animate-in fade-in duration-200 ${
              drillIsCorrect
                ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-200'
                : 'bg-rose-950/40 border-rose-500/60 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              {drillIsCorrect ? (
                <>
                  <Check className="text-emerald-400" size={16} />
                  <span>Calcul exact ! Très bonne maîtrise de la démarche.</span>
                </>
              ) : (
                <>
                  <AlertCircle className="text-rose-400" size={16} />
                  <span>Valeur incorrecte — Analyse de la solution :</span>
                </>
              )}
            </div>
            <p className="leading-relaxed font-mono">{currentDrill.explanation}</p>
          </div>
        )}
      </div>
    </div>
  );
};
