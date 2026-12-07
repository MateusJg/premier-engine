import React, { useState } from 'react';
import { ScoreProbability } from '../utils/mlEngine';
import { Team } from '../data/premierLeagueData';
import { Grid, Sparkles, Crosshair } from 'lucide-react';

interface ScoreMatrixHeatmapProps {
  scoreGrid: number[][]; // 6x6 probabilities
  mostProbableScores: ScoreProbability[];
  homeTeam: Team;
  awayTeam: Team;
}

export const ScoreMatrixHeatmap: React.FC<ScoreMatrixHeatmapProps> = ({
  scoreGrid,
  mostProbableScores,
  homeTeam,
  awayTeam,
}) => {
  const [hoveredCell, setHoveredCell] = useState<{ h: number; a: number; prob: number } | null>(null);

  // Find maximum cell probability for color normalization
  let maxProb = 0;
  for (let r = 0; r < scoreGrid.length; r++) {
    for (let c = 0; c < scoreGrid[r].length; c++) {
      if (scoreGrid[r][c] > maxProb) maxProb = scoreGrid[r][c];
    }
  }

  // Calculate opacity/color intensity
  const getCellBg = (prob: number) => {
    const ratio = Math.min(1, prob / (maxProb || 1));
    if (ratio < 0.15) return 'bg-slate-900/60 text-slate-400';
    if (ratio < 0.35) return 'bg-purple-950/40 text-purple-300 border-purple-800/40';
    if (ratio < 0.65) return 'bg-purple-900/50 text-purple-200 border-purple-700/60 font-semibold';
    if (ratio < 0.85) return 'bg-purple-700/60 text-white border-purple-500 font-bold';
    return 'bg-gradient-to-tr from-purple-600 to-indigo-500 text-white font-extrabold border-cyan-400 shadow-md shadow-purple-500/20';
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <Grid className="w-4 h-4" /> Matriz de Probabilidad Exacta Dixon-Coles
            </span>
          </div>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Mapa de Calor de Marcadores (0 a 5+ Goles)
          </h3>
        </div>

        {hoveredCell ? (
          <div className="px-3 py-1 rounded-lg bg-slate-800 border border-purple-500/40 text-xs font-mono text-purple-300 flex items-center gap-1.5 animate-pulse">
            <Crosshair className="w-3.5 h-3.5" />
            <span>
              {homeTeam.codigo} {hoveredCell.h} - {hoveredCell.a} {awayTeam.codigo} &rarr; <strong>{hoveredCell.prob.toFixed(1)}%</strong>
            </span>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Pasa el cursor por las celdas para inspeccionar</span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Heatmap Matrix (Left) */}
        <div className="lg:col-span-7 overflow-x-auto pb-2">
          <div className="min-w-[320px]">
            {/* Header: Away Team Goals Axis */}
            <div className="flex items-center justify-center text-xs font-bold text-rose-400 mb-1">
              Goles {awayTeam.nombreCorto} (Visitante &rarr;)
            </div>

            <div className="flex">
              {/* Vertical label: Home Goals Axis */}
              <div className="w-6 flex items-center justify-center -rotate-90 text-xs font-bold text-cyan-400 whitespace-nowrap">
                Goles {homeTeam.codigo}
              </div>

              <div className="flex-1">
                {/* Column indices */}
                <div className="grid grid-cols-6 gap-1.5 mb-1.5 text-center text-xs font-mono text-slate-400">
                  <span>0</span>
                  <span>1</span>
                  <span>2</span>
                  <span>3</span>
                  <span>4</span>
                  <span>5+</span>
                </div>

                {/* Rows */}
                <div className="space-y-1.5">
                  {scoreGrid.map((row, hGoals) => (
                    <div key={hGoals} className="flex items-center gap-1.5">
                      <span className="w-4 text-xs font-mono text-slate-400 text-center">{hGoals}</span>
                      <div className="grid grid-cols-6 gap-1.5 flex-1">
                        {row.map((prob, aGoals) => {
                          const isTop = mostProbableScores.slice(0, 3).some((s) => s.homeGoals === hGoals && s.awayGoals === aGoals);

                          return (
                            <button
                              key={aGoals}
                              onMouseEnter={() => setHoveredCell({ h: hGoals, a: aGoals, prob })}
                              onMouseLeave={() => setHoveredCell(null)}
                              className={`h-10 rounded-lg text-xs font-mono flex flex-col items-center justify-center border transition-all transform hover:scale-105 relative ${getCellBg(
                                prob
                              )}`}
                            >
                              {isTop && (
                                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-cyan-400 ring-2 ring-slate-900" />
                              )}
                              <span>{prob.toFixed(1)}%</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Most Probable Scores Ranking (Right) */}
        <div className="lg:col-span-5 bg-slate-950/70 rounded-xl p-4 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> Marcadores Más Probables
            </span>
            <span className="text-[11px] font-mono text-slate-400">Cuota Ponderada</span>
          </div>

          <div className="space-y-2">
            {mostProbableScores.slice(0, 5).map((score, index) => {
              const decimalOdd = (100 / (score.probability || 1)).toFixed(2);
              const isHomeWin = score.homeGoals > score.awayGoals;
              const isDraw = score.homeGoals === score.awayGoals;

              return (
                <div
                  key={index}
                  className="bg-slate-900/80 rounded-lg p-2.5 border border-slate-800/80 flex items-center justify-between hover:border-slate-700 transition"
                >
                  <div className="flex items-center space-x-3">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 text-[11px] font-bold flex items-center justify-center">
                      #{index + 1}
                    </span>
                    <div className="font-mono text-sm font-black text-white flex items-center gap-1.5">
                      <span className={isHomeWin ? 'text-cyan-400' : isDraw ? 'text-amber-400' : 'text-slate-300'}>
                        {score.homeGoals}
                      </span>
                      <span className="text-slate-500">-</span>
                      <span className={!isHomeWin && !isDraw ? 'text-rose-400' : isDraw ? 'text-amber-400' : 'text-slate-300'}>
                        {score.awayGoals}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {isHomeWin ? `Victoria ${homeTeam.nombreCorto}` : isDraw ? 'Empate' : `Victoria ${awayTeam.nombreCorto}`}
                    </span>
                  </div>

                  <div className="text-right">
                    <div className="font-mono font-bold text-xs text-purple-300">
                      {score.probability.toFixed(1)}%
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">
                      Cuota ~{decimalOdd}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
