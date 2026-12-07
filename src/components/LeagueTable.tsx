import React, { useState, useMemo } from 'react';
import { Table, ArrowUpDown, ChevronRight, TrendingUp, HelpCircle, ExternalLink, Sparkles, RefreshCw, Trophy, ShieldAlert } from 'lucide-react';
import { Team } from '../data/premierLeagueData';
import { simulateSeasonProjections, SeasonProjectionResult } from '../utils/seasonSimulation';

interface LeagueTableProps {
  teams: Team[];
  onSelectTeamForAnalysis: (team: Team, asHome: boolean) => void;
  displayMode: 'elo' | 'fuerza';
  onOpenGlossary?: () => void;
  onOpenUpdateResults?: () => void;
}

export const LeagueTable: React.FC<LeagueTableProps> = ({
  teams,
  onSelectTeamForAnalysis,
  displayMode,
  onOpenGlossary,
  onOpenUpdateResults,
}) => {
  const [viewMode, setViewMode] = useState<'current' | 'projection'>('current');
  const [sortBy, setSortBy] = useState<'puntos' | 'diferenciaGoles' | 'ratingElo' | 'xGPromedio'>('puntos');
  const [sortAsc, setSortAsc] = useState(false);
  const [simSeed, setSimSeed] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);

  const sortedTeams = useMemo(() => {
    return [...teams].sort((a, b) => {
      let diff = 0;
      if (sortBy === 'puntos') {
        diff = b.puntos - a.puntos;
        if (diff === 0) diff = b.diferenciaGoles - a.diferenciaGoles;
        if (diff === 0) diff = b.golesFavor - a.golesFavor;
        if (diff === 0) diff = a.posicionTabla - b.posicionTabla;
      } else if (sortBy === 'diferenciaGoles') {
        diff = b.diferenciaGoles - a.diferenciaGoles;
        if (diff === 0) diff = b.golesFavor - a.golesFavor;
      } else if (sortBy === 'ratingElo') {
        diff = b.ratingElo - a.ratingElo;
      } else if (sortBy === 'xGPromedio') {
        diff = b.xGPromedio - a.xGPromedio;
      }
      return sortAsc ? -diff : diff;
    });
  }, [teams, sortBy, sortAsc]);

  // Season Monte Carlo projection (memoized on simSeed)
  const seasonProjection: SeasonProjectionResult = useMemo(() => {
    return simulateSeasonProjections(teams, 800);
  }, [teams, simSeed]);

  const handleRerunSimulation = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setSimSeed((prev) => prev + 1);
      setIsSimulating(false);
    }, 300);
  };

  const handleSort = (field: 'puntos' | 'diferenciaGoles' | 'ratingElo' | 'xGPromedio') => {
    if (sortBy === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(field);
      setSortAsc(false);
    }
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <Table className="w-4 h-4" /> Clasificación Oficial & Estadísticas Avanzadas
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Actualizada hasta Fecha 6
            </span>
          </div>
          <h2 className="text-xl font-black text-white mt-0.5 flex items-center gap-2">
            {viewMode === 'current'
              ? 'Tabla de Posiciones Premier League (Jornada 6 / 38)'
              : 'Proyección Final de Temporada (Monte Carlo 800 Simulaciones)'}
          </h2>
        </div>

        {/* Mode Toggle: Current vs Projection */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setViewMode('current')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                viewMode === 'current'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Tabla Real (Fecha 6)
            </button>
            <button
              onClick={() => setViewMode('projection')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                viewMode === 'projection'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Proyección Final</span>
            </button>
          </div>

          {onOpenUpdateResults && (
            <button
              onClick={onOpenUpdateResults}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/30 transition cursor-pointer"
              title="Registrar marcadores de partidos para actualizar la tabla y puntos en vivo"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Actualizar Resultados</span>
            </button>
          )}

          {onOpenGlossary && (
            <button
              onClick={onOpenGlossary}
              className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-cyan-400 hover:text-white flex items-center gap-1 text-xs"
              title="Explicación de Elo y xG"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Glosario</span>
            </button>
          )}
        </div>
      </div>

      {/* VIEW MODE 1: CURRENT STANDINGS */}
      {viewMode === 'current' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span>Ordenar por:</span>
              <button
                onClick={() => handleSort('puntos')}
                className={`px-2.5 py-1 rounded-lg border font-medium ${
                  sortBy === 'puntos' ? 'bg-purple-600/30 text-purple-300 border-purple-500' : 'bg-slate-800 border-slate-700'
                }`}
              >
                Puntos
              </button>
              <button
                onClick={() => handleSort('ratingElo')}
                className={`px-2.5 py-1 rounded-lg border font-medium ${
                  sortBy === 'ratingElo' ? 'bg-purple-600/30 text-purple-300 border-purple-500' : 'bg-slate-800 border-slate-700'
                }`}
              >
                {displayMode === 'fuerza' ? 'Fuerza' : 'Elo'}
              </button>
              <button
                onClick={() => handleSort('xGPromedio')}
                className={`px-2.5 py-1 rounded-lg border font-medium ${
                  sortBy === 'xGPromedio' ? 'bg-purple-600/30 text-purple-300 border-purple-500' : 'bg-slate-800 border-slate-700'
                }`}
              >
                xG (Goles Esperados)
              </button>
            </div>

            <span className="text-[11px] text-slate-500 italic">
              * Desempate oficial: Puntos &rarr; Diferencia de Gol &rarr; Goles a Favor
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-950/60">
                  <th className="py-3 px-2 text-center w-8">#</th>
                  <th className="py-3 px-3">Club</th>
                  <th className="py-3 px-2 text-center">PJ</th>
                  <th className="py-3 px-2 text-center">G</th>
                  <th className="py-3 px-2 text-center">E</th>
                  <th className="py-3 px-2 text-center">P</th>
                  <th className="py-3 px-2 text-center">GF</th>
                  <th className="py-3 px-2 text-center">GC</th>
                  <th className="py-3 px-2 text-center">DG</th>
                  <th className="py-3 px-3 text-center bg-slate-950/80 text-white">PTS</th>
                  <th className="py-3 px-3 text-center text-purple-300">
                    {displayMode === 'fuerza' ? 'Fuerza' : 'Elo'}
                  </th>
                  <th className="py-3 px-3 text-center text-cyan-300">xG / xGA</th>
                  <th className="py-3 px-4 text-center">Forma (5)</th>
                  <th className="py-3 px-3 text-right">Simular</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sortedTeams.map((team, index) => {
                  const isTop4 = index < 4;
                  const isEuropa = index === 4 || index === 5;
                  const isRelegation = index >= 17;

                  return (
                    <tr
                      key={team.id}
                      className="hover:bg-slate-800/40 transition-colors group"
                    >
                      <td className="py-3 px-2 text-center font-mono font-bold">
                        <span
                          className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-xs ${
                            isTop4
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                              : isEuropa
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : isRelegation
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                              : 'text-slate-400'
                          }`}
                        >
                          {index + 1}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-2">
                          <div
                            className="w-3.5 h-3.5 rounded-full shrink-0 shadow-sm"
                            style={{ backgroundColor: team.colores.primario }}
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-slate-100 truncate group-hover:text-purple-300 transition">
                              {team.nombre}
                            </div>
                            <div className="text-[10px] text-slate-500 flex items-center space-x-1.5">
                              <span>{team.estadio}</span>
                              {team.sportballUrl && (
                                <>
                                  <span>&middot;</span>
                                  <a
                                    href={team.sportballUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-purple-400 hover:text-purple-300 flex items-center gap-0.5 hover:underline"
                                    title="Ver plantilla en SportBall"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <span>SportBall</span>
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-2 text-center font-mono text-slate-400">{team.partidosJugados}</td>
                      <td className="py-3 px-2 text-center font-mono text-emerald-400 font-medium">{team.victorias}</td>
                      <td className="py-3 px-2 text-center font-mono text-amber-400 font-medium">{team.empates}</td>
                      <td className="py-3 px-2 text-center font-mono text-rose-400 font-medium">{team.derrotas}</td>
                      <td className="py-3 px-2 text-center font-mono text-slate-300">{team.golesFavor}</td>
                      <td className="py-3 px-2 text-center font-mono text-slate-400">{team.golesContra}</td>
                      <td className="py-3 px-2 text-center font-mono font-bold">
                        {team.diferenciaGoles > 0 ? `+${team.diferenciaGoles}` : team.diferenciaGoles}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-black text-white text-sm bg-slate-950/40">
                        {team.puntos}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-purple-300">
                        {displayMode === 'fuerza' ? `${team.fuerzaGeneral}/100` : team.ratingElo}
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-[11px]">
                        <span className="text-cyan-300" title={`xG Generado: ${team.xGPromedio} por partido`}>
                          {team.xGPromedio}
                        </span>
                        <span className="text-slate-500"> / </span>
                        <span className="text-rose-300" title={`xGA Concedido: ${team.xGAPromedio} por partido`}>
                          {team.xGAPromedio}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center space-x-1">
                          {team.ultimosPartidos.map((match, mIdx) => (
                            <span
                              key={mIdx}
                              title={`${match.resultado === 'V' ? 'Victoria' : match.resultado === 'E' ? 'Empate' : 'Derrota'} vs ${match.rival} (${match.golesFavor}-${match.golesContra})`}
                              className={`w-5 h-5 rounded flex items-center justify-center font-bold text-[10px] ${
                                match.resultado === 'V'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  : match.resultado === 'E'
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                              }`}
                            >
                              {match.resultado}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          <button
                            onClick={() => onSelectTeamForAnalysis(team, true)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-cyan-600 hover:text-white text-[11px] font-semibold text-slate-300 transition"
                            title={`Analizar a ${team.nombreCorto} como Local`}
                          >
                            Local
                          </button>
                          <button
                            onClick={() => onSelectTeamForAnalysis(team, false)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-rose-600 hover:text-white text-[11px] font-semibold text-slate-300 transition"
                            title={`Analizar a ${team.nombreCorto} como Visitante`}
                          >
                            Visita
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800">
            <div className="flex items-center space-x-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Champions League (1-4)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Europa League (5-6)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Descenso (18-20)
              </span>
            </div>
            <div>
              xG = Goles esperados generados &middot; xGA = Ocasiones concedidas al rival
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODE 2: MONTE CARLO SEASON PROJECTION */}
      {viewMode === 'projection' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <div>
              <span className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Modelo Estocástico de Torneo
              </span>
              <p className="text-xs text-slate-300 mt-0.5">
                Simula las <strong>{seasonProjection.jornadasRestantes} jornadas restantes</strong> (320 partidos) 800 veces aplicando las distribuciones de Poisson ajustadas por Elo, factor de localía y xG.
              </p>
            </div>

            <button
              onClick={handleRerunSimulation}
              disabled={isSimulating}
              className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-2 shadow-md transition disabled:opacity-50 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
              <span>{isSimulating ? 'Simulando...' : 'Re-ejecutar 800 Simulaciones'}</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-950/60">
                  <th className="py-3 px-2 text-center w-8">Proy.</th>
                  <th className="py-3 px-3">Club</th>
                  <th className="py-3 px-2 text-center">PTS Hoy</th>
                  <th className="py-3 px-3 text-center bg-slate-950/80 text-cyan-300">PTS Proyectados</th>
                  <th className="py-3 px-2 text-center">Rango Est.</th>
                  <th className="py-3 px-3 text-center text-amber-300">
                    <span className="flex items-center justify-center gap-1">
                      <Trophy className="w-3 h-3 text-amber-400" /> % Título
                    </span>
                  </th>
                  <th className="py-3 px-3 text-center text-cyan-300">% Top 4 (UCL)</th>
                  <th className="py-3 px-3 text-center text-indigo-300">% Europa (UEL)</th>
                  <th className="py-3 px-3 text-center text-rose-400">
                    <span className="flex items-center justify-center gap-1">
                      <ShieldAlert className="w-3 h-3 text-rose-400" /> % Descenso
                    </span>
                  </th>
                  <th className="py-3 px-3 text-right">Simular</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {seasonProjection.proyecciones.map((proj, idx) => {
                  const originalTeam = teams.find((t) => t.id === proj.id) || teams[0];
                  const isTop4 = idx < 4;
                  const isRelegation = idx >= 17;

                  return (
                    <tr key={proj.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-2 text-center font-mono font-bold">
                        <span
                          className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-xs ${
                            isTop4
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                              : isRelegation
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                              : 'text-slate-400'
                          }`}
                        >
                          {idx + 1}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-2">
                          <div
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: originalTeam.colores.primario }}
                          />
                          <div>
                            <div className="font-bold text-slate-100">{proj.nombre}</div>
                            <div className="text-[10px] text-slate-500">
                              Pos actual: #{proj.posicionActual} &middot; PJ: {proj.partidosJugados}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-2 text-center font-mono text-slate-400">
                        {proj.puntosActuales}
                      </td>

                      <td className="py-3 px-3 text-center font-mono font-black text-cyan-300 text-sm bg-slate-950/40">
                        {proj.puntosProyectadosMedia}
                      </td>

                      <td className="py-3 px-2 text-center font-mono text-[11px] text-slate-400">
                        {proj.puntosMinimosEst} - {proj.puntosMaximosEst}
                      </td>

                      {/* Title % Bar */}
                      <td className="py-3 px-3 text-center font-mono font-bold">
                        {proj.probCampeon > 0 ? (
                          <div className="space-y-1">
                            <span className="text-amber-300">{proj.probCampeon}%</span>
                            <div className="w-16 mx-auto bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-amber-400 h-full rounded-full"
                                style={{ width: `${Math.min(100, proj.probCampeon)}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-600">&lt;0.1%</span>
                        )}
                      </td>

                      {/* Champions Top 4 % Bar */}
                      <td className="py-3 px-3 text-center font-mono font-bold">
                        {proj.probChampions > 0 ? (
                          <div className="space-y-1">
                            <span className="text-cyan-300">{proj.probChampions}%</span>
                            <div className="w-16 mx-auto bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-cyan-400 h-full rounded-full"
                                style={{ width: `${Math.min(100, proj.probChampions)}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-600">&lt;0.1%</span>
                        )}
                      </td>

                      {/* Europa League % */}
                      <td className="py-3 px-3 text-center font-mono font-semibold text-indigo-300">
                        {proj.probEuropa > 0 ? `${proj.probEuropa}%` : '<0.1%'}
                      </td>

                      {/* Relegation % */}
                      <td className="py-3 px-3 text-center font-mono font-bold">
                        {proj.probDescenso > 0 ? (
                          <div className="space-y-1">
                            <span className="text-rose-400">{proj.probDescenso}%</span>
                            <div className="w-16 mx-auto bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-rose-500 h-full rounded-full"
                                style={{ width: `${Math.min(100, proj.probDescenso)}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-600">&lt;0.1%</span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => onSelectTeamForAnalysis(originalTeam, true)}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-cyan-600 hover:text-white text-[11px] font-semibold text-slate-300 transition"
                          title={`Analizar a ${proj.nombreCorto}`}
                        >
                          Simular
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
