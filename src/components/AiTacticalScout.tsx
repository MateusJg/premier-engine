import React, { useState } from 'react';
import { Bot, Sparkles, Copy, Check, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';
import { Team } from '../data/premierLeagueData';
import { PredictionResult, SimulationParameters } from '../utils/mlEngine';

interface AiTacticalScoutProps {
  homeTeam: Team;
  awayTeam: Team;
  prediction: PredictionResult;
  parameters: SimulationParameters;
  homePlayerOverrides: Record<string, 'disponible' | 'duda' | 'baja'>;
  awayPlayerOverrides: Record<string, 'disponible' | 'duda' | 'baja'>;
}

export const AiTacticalScout: React.FC<AiTacticalScoutProps> = ({
  homeTeam,
  awayTeam,
  prediction,
  parameters,
  homePlayerOverrides,
  awayPlayerOverrides,
}) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [source, setSource] = useState<string | null>(null);

  // Compile notes regarding absences for prompt
  const getAbsenceSummary = () => {
    const homeAbsences = homeTeam.plantilla
      .filter((p) => homePlayerOverrides[p.id] === 'baja' || homePlayerOverrides[p.id] === 'duda')
      .map((p) => `${p.nombre} (${homePlayerOverrides[p.id] || p.estado})`);

    const awayAbsences = awayTeam.plantilla
      .filter((p) => awayPlayerOverrides[p.id] === 'baja' || awayPlayerOverrides[p.id] === 'duda')
      .map((p) => `${p.nombre} (${awayPlayerOverrides[p.id] || p.estado})`);

    const parts = [];
    if (homeAbsences.length > 0) parts.push(`Local (${homeTeam.nombreCorto}): ${homeAbsences.join(', ')}`);
    if (awayAbsences.length > 0) parts.push(`Visitante (${awayTeam.nombreCorto}): ${awayAbsences.join(', ')}`);
    return parts.join(' | ') || 'Ambos equipos con plantilla completa disponible.';
  };

  const handleFetchAiScout = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/ai-scout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          homeTeam: {
            nombre: homeTeam.nombre,
            nombreCorto: homeTeam.nombreCorto,
            estadio: homeTeam.estadio,
            ratingElo: homeTeam.ratingElo,
            xGPromedio: homeTeam.xGPromedio,
            xGAPromedio: homeTeam.xGAPromedio,
            posesionPromedio: homeTeam.posesionPromedio,
          },
          awayTeam: {
            nombre: awayTeam.nombre,
            nombreCorto: awayTeam.nombreCorto,
            ciudad: awayTeam.ciudad,
            ratingElo: awayTeam.ratingElo,
            xGPromedio: awayTeam.xGPromedio,
            xGAPromedio: awayTeam.xGAPromedio,
            posesionPromedio: awayTeam.posesionPromedio,
          },
          probabilities: {
            homeWinProb: prediction.homeWinProb,
            drawProb: prediction.drawProb,
            awayWinProb: prediction.awayWinProb,
          },
          expectedGoals: {
            home: prediction.expectedGoalsHome,
            away: prediction.expectedGoalsAway,
          },
          mostProbableScores: prediction.mostProbableScores.slice(0, 3),
          lineupNotes: getAbsenceSummary(),
          parameters: {
            homeAdvantageWeight: parameters.homeAdvantageWeight,
            tacticalTempo: parameters.tacticalTempo,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Error al conectar con el servidor de análisis');
      }

      const data = await response.json();
      setAnalysis(data.analysis || 'Informe no disponible');
      setSource(data.source || 'gemini');
    } catch (err: any) {
      console.error('Error fetching AI analysis:', err);
      // Fallback
      setAnalysis(
        `### 🎯 Veredicto Táctico Rápido
Con base en los ${parameters.monteCarloIterations.toLocaleString()} escenarios analizados, la balanza favorece a **${
          prediction.homeWinProb > prediction.awayWinProb ? homeTeam.nombre : awayTeam.nombre
        }** con un **${Math.max(prediction.homeWinProb, prediction.awayWinProb).toFixed(1)}%** de probabilidad. El diferencial de goles esperados (${
          prediction.expectedGoalsHome
        } vs ${prediction.expectedGoalsAway}) pronostica un partido con tendencia a ${
          prediction.totalExpectedGoals > 2.6 ? 'ritmo alto y ocasiones en ambas áreas' : 'control defensivo riguroso'
        }.`
      );
      setSource('algorithmic_fallback');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!analysis) return;
    navigator.clipboard.writeText(analysis);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <Bot className="w-4 h-4 text-purple-400" /> Asistente Táctico & Scout Cuantitativo
            </span>
            {source && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
                {source.includes('gemini') ? 'Gemini 3.8 Flash' : 'Motor Heurístico'}
              </span>
            )}
          </div>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Dossier Táctico & Veredicto de Decisión
          </h3>
        </div>

        <button
          onClick={handleFetchAiScout}
          disabled={isLoading}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-500/20 transition disabled:opacity-50 cursor-pointer"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Sintetizando variables...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-cyan-300" />
              <span>{analysis ? 'Actualizar Análisis IA' : 'Generar Informe Táctico IA'}</span>
            </>
          )}
        </button>
      </div>

      {/* Analysis Content Display */}
      {analysis ? (
        <div className="relative bg-slate-950/80 rounded-xl p-5 border border-slate-800 space-y-3">
          <button
            onClick={handleCopy}
            className="absolute top-4 right-4 p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
            title="Copiar texto del informe"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          <div className="prose prose-invert max-w-none text-xs sm:text-sm text-slate-300 leading-relaxed space-y-3">
            {analysis.split('\n\n').map((paragraph, index) => {
              if (paragraph.startsWith('### ') || paragraph.startsWith('## ') || paragraph.startsWith('1. ') || paragraph.startsWith('2. ') || paragraph.startsWith('3. ') || paragraph.startsWith('4. ')) {
                return (
                  <div key={index} className="font-bold text-white pt-2 border-t border-slate-800/60 first:border-none first:pt-0">
                    {paragraph.replace(/^###?\s*/, '')}
                  </div>
                );
              }
              return (
                <p key={index} className="text-slate-300 text-xs sm:text-sm">
                  {paragraph}
                </p>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-slate-950/40 rounded-xl p-8 border border-dashed border-slate-800 text-center space-y-2">
          <Sparkles className="w-8 h-8 text-purple-400/60 mx-auto" />
          <h4 className="text-sm font-semibold text-slate-300">
            Informe Táctico disponible bajo demanda
          </h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Haz clic en <strong>"Generar Informe Táctico IA"</strong> para que Gemini 3.8 Flash procese el choque de estilos, las ausencias de {homeTeam.nombreCorto} y {awayTeam.nombreCorto}, y determine la recomendación matemática más rentable.
          </p>
        </div>
      )}
    </div>
  );
};
