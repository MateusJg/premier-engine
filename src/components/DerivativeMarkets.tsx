import React from 'react';
import { PredictionResult } from '../utils/mlEngine';
import { Team } from '../data/premierLeagueData';
import { BarChart3, ShieldCheck, CheckSquare, Target } from 'lucide-react';

interface DerivativeMarketsProps {
  prediction: PredictionResult;
  homeTeam: Team;
  awayTeam: Team;
}

export const DerivativeMarkets: React.FC<DerivativeMarketsProps> = ({
  prediction,
  homeTeam,
  awayTeam,
}) => {
  const { overUnder, bothTeamsToScore, cleanSheetHome, cleanSheetAway, homeWinProb, drawProb, awayWinProb } = prediction;

  // Double chance calculations
  const dc1X = Math.min(99.9, Number((homeWinProb + drawProb).toFixed(1)));
  const dc12 = Math.min(99.9, Number((homeWinProb + awayWinProb).toFixed(1)));
  const dcX2 = Math.min(99.9, Number((drawProb + awayWinProb).toFixed(1)));

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4" /> Mercados Derivados Estadísticos
          </span>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Goles Totales, Ambos Anotan y Doble Oportunidad
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Over / Under Goals */}
        <div className="bg-slate-950/70 rounded-xl p-4 border border-slate-800/80 space-y-3">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Target className="w-4 h-4 text-purple-400" /> Líneas de Goles (Over/Under)
          </div>

          <div className="space-y-3 text-xs">
            {/* Over/Under 1.5 */}
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Más de 1.5 Goles</span>
                <span className="font-mono font-bold text-cyan-300">{overUnder.over15}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${overUnder.over15}%` }}
                />
              </div>
            </div>

            {/* Over/Under 2.5 (Gold Standard) */}
            <div className="bg-slate-900/80 p-2 rounded-lg border border-purple-500/30">
              <div className="flex justify-between text-slate-200 mb-1 font-semibold">
                <span>Más de 2.5 Goles (Línea Estándar)</span>
                <span className="font-mono font-bold text-purple-300">{overUnder.over25}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-purple-500 to-indigo-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${overUnder.over25}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>Menos de 2.5 Goles:</span>
                <span className="font-mono text-slate-300">{overUnder.under25}%</span>
              </div>
            </div>

            {/* Over/Under 3.5 */}
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Más de 3.5 Goles</span>
                <span className="font-mono font-bold text-indigo-300">{overUnder.over35}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${overUnder.over35}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Both Teams To Score (BTTS) & Clean Sheets */}
        <div className="bg-slate-950/70 rounded-xl p-4 border border-slate-800/80 space-y-4">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <CheckSquare className="w-4 h-4 text-emerald-400" /> Ambos Equipos Anotan (BTTS)
          </div>

          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="bg-slate-900/90 rounded-lg p-3 border border-emerald-500/30">
              <div className="text-[11px] text-slate-400 uppercase font-semibold">Sí (Both Score)</div>
              <div className="text-xl font-extrabold text-emerald-400 mt-1 font-mono">
                {bothTeamsToScore.yes}%
              </div>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                Cuota ~{(100 / (bothTeamsToScore.yes || 1)).toFixed(2)}
              </div>
            </div>

            <div className="bg-slate-900/90 rounded-lg p-3 border border-slate-800">
              <div className="text-[11px] text-slate-400 uppercase font-semibold">No</div>
              <div className="text-xl font-extrabold text-slate-300 mt-1 font-mono">
                {bothTeamsToScore.no}%
              </div>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                Cuota ~{(100 / (bothTeamsToScore.no || 1)).toFixed(2)}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80 space-y-2">
            <div className="text-xs font-semibold text-slate-300 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" /> Portería a Cero (Clean Sheet)
            </div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>{homeTeam.nombreCorto}:</span>
              <span className="font-mono font-bold text-cyan-300">{cleanSheetHome}%</span>
            </div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>{awayTeam.nombreCorto}:</span>
              <span className="font-mono font-bold text-rose-300">{cleanSheetAway}%</span>
            </div>
          </div>
        </div>

        {/* Double Chance (Doble Oportunidad) */}
        <div className="bg-slate-950/70 rounded-xl p-4 border border-slate-800/80 space-y-3">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-cyan-400" /> Doble Oportunidad Ponderada
          </div>

          <div className="space-y-2.5 text-xs">
            {/* 1X */}
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-white">1X: {homeTeam.codigo} o Empate</div>
                <div className="text-[10px] text-slate-400">Local no pierde</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold text-sm text-cyan-400">{dc1X}%</div>
                <div className="text-[10px] text-slate-500 font-mono">Cuota ~{(100 / dc1X).toFixed(2)}</div>
              </div>
            </div>

            {/* 12 */}
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-white">12: {homeTeam.codigo} o {awayTeam.codigo}</div>
                <div className="text-[10px] text-slate-400">Cualquiera gana (Sin Empate)</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold text-sm text-purple-400">{dc12}%</div>
                <div className="text-[10px] text-slate-500 font-mono">Cuota ~{(100 / dc12).toFixed(2)}</div>
              </div>
            </div>

            {/* X2 */}
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-white">X2: Empate o {awayTeam.codigo}</div>
                <div className="text-[10px] text-slate-400">Visitante no pierde</div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold text-sm text-rose-400">{dcX2}%</div>
                <div className="text-[10px] text-slate-500 font-mono">Cuota ~{(100 / dcX2).toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
