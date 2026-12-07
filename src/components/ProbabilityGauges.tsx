import React from 'react';
import { PredictionResult } from '../utils/mlEngine';
import { Team } from '../data/premierLeagueData';
import { OddsFormat } from './Header';
import { Flame, TrendingUp, AlertCircle, Award, Target } from 'lucide-react';

interface ProbabilityGaugesProps {
  prediction: PredictionResult;
  homeTeam: Team;
  awayTeam: Team;
  oddsFormat: OddsFormat;
  onRunSimulation?: () => void;
  isSimulating?: boolean;
}

export const ProbabilityGauges: React.FC<ProbabilityGaugesProps> = ({
  prediction,
  homeTeam,
  awayTeam,
  oddsFormat,
  onRunSimulation,
  isSimulating,
}) => {
  const { homeWinProb, drawProb, awayWinProb, fairOdds, expectedGoalsHome, expectedGoalsAway, totalExpectedGoals, keyFactors } = prediction;

  // Format odds representation
  const formatOdd = (probability: number, decimalOdd: number): string => {
    if (oddsFormat === 'percent') {
      return `${probability.toFixed(1)}%`;
    }
    if (oddsFormat === 'decimal') {
      return `${decimalOdd.toFixed(2)}`;
    }
    if (oddsFormat === 'american') {
      if (probability >= 50) {
        const val = Math.round((100 * probability) / (100 - probability));
        return `-${val}`;
      } else {
        const val = Math.round((100 * (100 - probability)) / probability);
        return `+${val}`;
      }
    }
    // fractional representation
    const dec = decimalOdd - 1;
    if (dec >= 2) return `${Math.round(dec)}/1`;
    if (dec >= 1) return `${Math.round(dec * 2)}/2`;
    return `${Math.round(dec * 10)}/10`;
  };

  // Determine favorite
  let verdictTitle = 'Partido Sumamente Equilibrado';
  let verdictColor = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
  let verdictLeader = null;

  if (homeWinProb >= awayWinProb + 25) {
    verdictTitle = `Favorito Dominante: ${homeTeam.nombreCorto}`;
    verdictColor = 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30';
    verdictLeader = homeTeam;
  } else if (homeWinProb >= awayWinProb + 10) {
    verdictTitle = `Ventaja Estadística: ${homeTeam.nombreCorto}`;
    verdictColor = 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30';
    verdictLeader = homeTeam;
  } else if (awayWinProb >= homeWinProb + 25) {
    verdictTitle = `Favorito Dominante: ${awayTeam.nombreCorto}`;
    verdictColor = 'text-rose-300 bg-rose-500/15 border-rose-500/30';
    verdictLeader = awayTeam;
  } else if (awayWinProb >= homeWinProb + 10) {
    verdictTitle = `Ventaja Estadística: ${awayTeam.nombreCorto}`;
    verdictColor = 'text-rose-300 bg-rose-500/15 border-rose-500/30';
    verdictLeader = awayTeam;
  }

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-7 shadow-xl space-y-6">
      {/* Top Banner: Status & Confidence */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Modelo Predictivo Poisson Dixon-Coles
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              10,000 Simulaciones
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            Probabilidades de Ganador
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${verdictColor}`}>
            <Award className="w-4 h-4" />
            {verdictTitle}
          </span>
          {onRunSimulation && (
            <button
              onClick={onRunSimulation}
              disabled={isSimulating}
              className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition disabled:opacity-50"
            >
              <Flame className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
              {isSimulating ? 'Simulando...' : 'Re-Simular'}
            </button>
          )}
        </div>
      </div>

      {/* Main Tri-Bar Probability Cards */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        {/* Home Win Card */}
        <div className="relative group bg-slate-950/80 rounded-xl p-3 sm:p-5 border border-cyan-500/30 hover:border-cyan-400/60 transition overflow-hidden shadow-lg shadow-cyan-500/5">
          <div className="absolute top-0 left-0 h-1 bg-cyan-400 w-full" />
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center justify-between">
            <span className="truncate">{homeTeam.nombreCorto}</span>
            <span className="text-[10px] font-mono bg-cyan-950/60 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-800">
              1
            </span>
          </div>

          <div className="mt-3">
            <div className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {homeWinProb.toFixed(1)}%
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
              <span>Cuota Justa:</span>
              <span className="font-mono font-bold text-cyan-300">
                {formatOdd(homeWinProb, fairOdds.home)}
              </span>
            </div>
          </div>

          {/* Mini progress bar */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-cyan-300 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, homeWinProb)}%` }}
            />
          </div>
        </div>

        {/* Draw Card */}
        <div className="relative group bg-slate-950/80 rounded-xl p-3 sm:p-5 border border-slate-700/60 hover:border-slate-500 transition overflow-hidden shadow-lg">
          <div className="absolute top-0 left-0 h-1 bg-amber-400/80 w-full" />
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center justify-between">
            <span>Empate</span>
            <span className="text-[10px] font-mono bg-amber-950/60 text-amber-300 px-1.5 py-0.5 rounded border border-amber-800">
              X
            </span>
          </div>

          <div className="mt-3">
            <div className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {drawProb.toFixed(1)}%
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
              <span>Cuota Justa:</span>
              <span className="font-mono font-bold text-amber-300">
                {formatOdd(drawProb, fairOdds.draw)}
              </span>
            </div>
          </div>

          {/* Mini progress bar */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, drawProb)}%` }}
            />
          </div>
        </div>

        {/* Away Win Card */}
        <div className="relative group bg-slate-950/80 rounded-xl p-3 sm:p-5 border border-rose-500/30 hover:border-rose-400/60 transition overflow-hidden shadow-lg shadow-rose-500/5">
          <div className="absolute top-0 left-0 h-1 bg-rose-400 w-full" />
          <div className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center justify-between">
            <span className="truncate">{awayTeam.nombreCorto}</span>
            <span className="text-[10px] font-mono bg-rose-950/60 text-rose-300 px-1.5 py-0.5 rounded border border-rose-800">
              2
            </span>
          </div>

          <div className="mt-3">
            <div className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {awayWinProb.toFixed(1)}%
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
              <span>Cuota Justa:</span>
              <span className="font-mono font-bold text-rose-300">
                {formatOdd(awayWinProb, fairOdds.away)}
              </span>
            </div>
          </div>

          {/* Mini progress bar */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-rose-500 to-rose-300 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, awayWinProb)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Proportional Tri-Bar Breakdown */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-slate-400 font-medium">
          <span className="text-cyan-400 font-semibold">{homeTeam.nombreCorto}: {homeWinProb.toFixed(1)}%</span>
          <span className="text-amber-400 font-semibold">Empate: {drawProb.toFixed(1)}%</span>
          <span className="text-rose-400 font-semibold">{awayTeam.nombreCorto}: {awayWinProb.toFixed(1)}%</span>
        </div>
        <div className="w-full h-3 bg-slate-950 rounded-full flex overflow-hidden p-0.5 border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-l-full transition-all duration-700"
            style={{ width: `${homeWinProb}%` }}
            title={`Victoria ${homeTeam.nombreCorto}: ${homeWinProb}%`}
          />
          <div
            className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-700"
            style={{ width: `${drawProb}%` }}
            title={`Empate: ${drawProb}%`}
          />
          <div
            className="h-full bg-gradient-to-r from-rose-600 to-rose-400 rounded-r-full transition-all duration-700"
            style={{ width: `${awayWinProb}%` }}
            title={`Victoria ${awayTeam.nombreCorto}: ${awayWinProb}%`}
          />
        </div>
      </div>

      {/* Expected Goals (Poisson Parameters λ y μ) Bar */}
      <div className="bg-slate-950/60 rounded-xl p-4 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Parámetros de Goles Esperados (Poisson λ / μ)
            </div>
            <div className="text-sm font-semibold text-slate-200">
              Proyección Total del Encuentro:{' '}
              <span className="text-purple-300 font-mono font-bold text-base">
                {totalExpectedGoals.toFixed(2)} goles
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-6 text-sm">
          <div className="text-right">
            <div className="text-xs text-slate-400">λ ({homeTeam.codigo} Local)</div>
            <div className="font-mono font-extrabold text-cyan-400 text-lg">
              {expectedGoalsHome.toFixed(2)}
            </div>
          </div>
          <span className="text-slate-600 font-bold text-lg">:</span>
          <div className="text-left">
            <div className="text-xs text-slate-400">μ ({awayTeam.codigo} Visita)</div>
            <div className="font-mono font-extrabold text-rose-400 text-lg">
              {expectedGoalsAway.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Decision Support Key Drivers */}
      {keyFactors.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-purple-400" /> Factores Clave del Modelo (Decision Support)
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {keyFactors.map((factor, idx) => (
              <div
                key={idx}
                className="bg-slate-950/70 border border-slate-800/90 rounded-lg p-2.5 text-xs flex items-start gap-2"
              >
                <AlertCircle
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    factor.impact === 'home'
                      ? 'text-cyan-400'
                      : factor.impact === 'away'
                      ? 'text-rose-400'
                      : 'text-amber-400'
                  }`}
                />
                <div>
                  <div className="font-bold text-slate-200">{factor.title}</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">{factor.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
