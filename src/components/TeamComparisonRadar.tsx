import React from 'react';
import { SlidersHorizontal, Swords, Zap, Shield, Flame, Activity } from 'lucide-react';
import { Team } from '../data/premierLeagueData';

interface TeamComparisonRadarProps {
  homeTeam: Team;
  awayTeam: Team;
  displayMode?: 'elo' | 'fuerza';
}

export const TeamComparisonRadar: React.FC<TeamComparisonRadarProps> = ({
  homeTeam,
  awayTeam,
  displayMode = 'elo',
}) => {
  const metrics = [
    {
      label: 'Índice Ofensivo (0-100)',
      homeVal: homeTeam.indiceAtaque,
      awayVal: awayTeam.indiceAtaque,
      unit: 'pts',
      better: homeTeam.indiceAtaque >= awayTeam.indiceAtaque ? 'home' : 'away',
    },
    {
      label: 'Solidez Defensiva (0-100)',
      homeVal: homeTeam.indiceDefensa,
      awayVal: awayTeam.indiceDefensa,
      unit: 'pts',
      better: homeTeam.indiceDefensa >= awayTeam.indiceDefensa ? 'home' : 'away',
    },
    {
      label: displayMode === 'fuerza' ? 'Fuerza General (0-100)' : 'Rating Elo Histórico Ponderado',
      homeVal: displayMode === 'fuerza' ? homeTeam.fuerzaGeneral : homeTeam.ratingElo,
      awayVal: displayMode === 'fuerza' ? awayTeam.fuerzaGeneral : awayTeam.ratingElo,
      unit: displayMode === 'fuerza' ? 'pts' : 'elo',
      better: homeTeam.ratingElo >= awayTeam.ratingElo ? 'home' : 'away',
    },
    {
      label: 'Goles Esperados a Favor (xG)',
      homeVal: homeTeam.xGPromedio,
      awayVal: awayTeam.xGPromedio,
      unit: 'xG',
      better: homeTeam.xGPromedio >= awayTeam.xGPromedio ? 'home' : 'away',
    },
    {
      label: 'xGA Concedido (Ocasiones del Rival - Menor es mejor)',
      homeVal: homeTeam.xGAPromedio,
      awayVal: awayTeam.xGAPromedio,
      unit: 'xGA',
      better: homeTeam.xGAPromedio <= awayTeam.xGAPromedio ? 'home' : 'away',
    },
    {
      label: 'Posesión Media de Balón',
      homeVal: homeTeam.posesionPromedio,
      awayVal: awayTeam.posesionPromedio,
      unit: '%',
      better: homeTeam.posesionPromedio >= awayTeam.posesionPromedio ? 'home' : 'away',
    },
    {
      label: 'Efectividad de Remates al Arco',
      homeVal: homeTeam.eficienciaTiro,
      awayVal: awayTeam.eficienciaTiro,
      unit: '%',
      better: homeTeam.eficienciaTiro >= awayTeam.eficienciaTiro ? 'home' : 'away',
    },
  ];

  // Key Player matchup (Top rated player from each)
  const homeStar = [...homeTeam.plantilla].sort((a, b) => b.rating - a.rating)[0];
  const awayStar = [...awayTeam.plantilla].sort((a, b) => b.rating - a.rating)[0];

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4" /> Radiografía Comparativa & Estadísticas Avanzadas
          </span>
          <h2 className="text-xl font-black text-white mt-0.5">
            {homeTeam.nombreCorto} vs {awayTeam.nombreCorto}
          </h2>
        </div>
        <div className="text-xs font-mono bg-slate-950 px-3 py-1 rounded-lg border border-slate-800 text-slate-400">
          Diferencial {displayMode === 'fuerza' ? 'Fuerza' : 'Elo'}:{' '}
          <strong className={homeTeam.ratingElo > awayTeam.ratingElo ? 'text-cyan-400' : 'text-rose-400'}>
            {displayMode === 'fuerza'
              ? `${Math.abs(homeTeam.fuerzaGeneral - awayTeam.fuerzaGeneral)} pts`
              : `${Math.abs(homeTeam.ratingElo - awayTeam.ratingElo)} pts`}
          </strong>
        </div>
      </div>

      {/* Star Player Duel Spotlight */}
      {homeStar && awayStar && (
        <div className="bg-slate-950/80 rounded-xl p-4 border border-purple-500/30 relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
              <Swords className="w-4 h-4 text-purple-400" /> Duelo de Figuras Clave
            </span>
            <span className="text-[10px] font-mono text-slate-400">Impacto Decisivo en Minutos Ponderados</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Home Star */}
            <div className="bg-slate-900/80 p-3 rounded-lg border border-cyan-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-white">{homeStar.nombre}</div>
                  <div className="text-[11px] text-cyan-400">{homeTeam.nombreCorto} &middot; #{homeStar.dorsal} {homeStar.posicion}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-lg font-black text-cyan-300">{homeStar.rating}</div>
                  <div className="text-[10px] text-slate-500 uppercase">Rating</div>
                </div>
              </div>
              <div className="flex justify-between text-xs text-slate-400 mt-2 pt-2 border-t border-slate-800">
                <span>Goles: <strong className="text-white">{homeStar.goles}</strong></span>
                <span>Asistencias: <strong className="text-white">{homeStar.asistencias}</strong></span>
                <span>Min/P: <strong className="text-white">{homeStar.minutosPromedio}'</strong></span>
              </div>
            </div>

            {/* Away Star */}
            <div className="bg-slate-900/80 p-3 rounded-lg border border-rose-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-white">{awayStar.nombre}</div>
                  <div className="text-[11px] text-rose-400">{awayTeam.nombreCorto} &middot; #{awayStar.dorsal} {awayStar.posicion}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-lg font-black text-rose-300">{awayStar.rating}</div>
                  <div className="text-[10px] text-slate-500 uppercase">Rating</div>
                </div>
              </div>
              <div className="flex justify-between text-xs text-slate-400 mt-2 pt-2 border-t border-slate-800">
                <span>Goles: <strong className="text-white">{awayStar.goles}</strong></span>
                <span>Asistencias: <strong className="text-white">{awayStar.asistencias}</strong></span>
                <span>Min/P: <strong className="text-white">{awayStar.minutosPromedio}'</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-side Attribute Bars */}
      <div className="space-y-4">
        {metrics.map((metric, idx) => {
          // Calculate proportional percentage between both values
          const total = Number(metric.homeVal) + Number(metric.awayVal) || 1;
          const homePct = Math.round((Number(metric.homeVal) / total) * 100);
          const awayPct = 100 - homePct;

          return (
            <div key={idx} className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className={`font-mono font-bold ${metric.better === 'home' ? 'text-cyan-400' : 'text-slate-400'}`}>
                  {metric.homeVal} {metric.unit}
                </span>

                <span className="font-bold text-slate-300 text-center">{metric.label}</span>

                <span className={`font-mono font-bold ${metric.better === 'away' ? 'text-rose-400' : 'text-slate-400'}`}>
                  {metric.awayVal} {metric.unit}
                </span>
              </div>

              {/* Comparative Dual Progress Bar */}
              <div className="w-full h-2.5 bg-slate-900 rounded-full flex overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    metric.better === 'home' ? 'bg-cyan-400' : 'bg-cyan-700/60'
                  }`}
                  style={{ width: `${homePct}%` }}
                />
                <div
                  className={`h-full transition-all duration-500 ${
                    metric.better === 'away' ? 'bg-rose-400' : 'bg-rose-700/60'
                  }`}
                  style={{ width: `${awayPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
