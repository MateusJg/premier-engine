import React, { useState } from 'react';
import { X, Copy, Check, Share2, Award, Sparkles } from 'lucide-react';
import { Team } from '../data/premierLeagueData';
import { PredictionResult } from '../utils/mlEngine';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  homeTeam: Team;
  awayTeam: Team;
  prediction: PredictionResult;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  homeTeam,
  awayTeam,
  prediction,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const dossierText = `
🏆 PREMPREDICT ML REPORT - PREMIER LEAGUE 2026/27
⚽ ${homeTeam.nombre} vs ${awayTeam.nombre} (${homeTeam.estadio})
📊 PROBABILIDADES MATEMÁTICAS (10,000 SIMULACIONES MONTE CARLO):
  - Victoria ${homeTeam.nombreCorto}: ${prediction.homeWinProb.toFixed(1)}% (Cuota Justa: ${prediction.fairOdds.home})
  - Empate: ${prediction.drawProb.toFixed(1)}% (Cuota Justa: ${prediction.fairOdds.draw})
  - Victoria ${awayTeam.nombreCorto}: ${prediction.awayWinProb.toFixed(1)}% (Cuota Justa: ${prediction.fairOdds.away})

🎯 GOLES ESPERADOS (POISSON λ / μ):
  - ${homeTeam.codigo}: ${prediction.expectedGoalsHome} xG | ${awayTeam.codigo}: ${prediction.expectedGoalsAway} xG
  - Total Proyectado: ${prediction.totalExpectedGoals} goles

🔥 TOP MARCADORES MÁS PROBABLES:
${prediction.mostProbableScores.slice(0, 3).map((s, i) => `  ${i + 1}. ${s.homeGoals}-${s.awayGoals} (${s.probability.toFixed(1)}%)`).join('\n')}

📈 MERCADOS DERIVADOS:
  - Más de 2.5 Goles: ${prediction.overUnder.over25}%
  - Ambos Marcan (BTTS): ${prediction.bothTeamsToScore.yes}%
  - Doble Oportunidad 1X: ${(prediction.homeWinProb + prediction.drawProb).toFixed(1)}%
`.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(dossierText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2 text-cyan-400">
          <Share2 className="w-5 h-5" />
          <h3 className="font-bold text-lg text-white">Dossier de Decisión Predictiva</h3>
        </div>

        <p className="text-xs text-slate-400">
          Resumen cuantitativo del partido listo para compartir en informes o guardar en bitácora personal.
        </p>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 whitespace-pre-line max-h-64 overflow-y-auto">
          {dossierText}
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-slate-500 font-mono">Modelo Dixon-Coles & Monte Carlo</span>
          <button
            onClick={handleCopy}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-md transition"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? '¡Copiado al portapapeles!' : 'Copiar Dossier'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
