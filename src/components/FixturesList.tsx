import React, { useState } from 'react';
import { Calendar, Clock, MapPin, ArrowRight, Zap, Globe2, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Team, Fixture, UPCOMING_FIXTURES } from '../data/premierLeagueData';
import { runMatchSimulation } from '../utils/mlEngine';

interface FixturesListProps {
  teams: Team[];
  onSelectFixture: (fixture: Fixture) => void;
  currentHomeId: string;
  currentAwayId: string;
  displayMode: 'elo' | 'fuerza';
  fixtures?: Fixture[];
  onOpenUpdateResults?: () => void;
}

export const FixturesList: React.FC<FixturesListProps> = ({
  teams,
  onSelectFixture,
  currentHomeId,
  currentAwayId,
  displayMode,
  fixtures = UPCOMING_FIXTURES,
  onOpenUpdateResults,
}) => {
  const [selectedJornada, setSelectedJornada] = useState<number>(7);
  const [timeZone, setTimeZone] = useState<'col' | 'uk'>('col'); // Default Colombia (user's locale)

  const availableJornadas = [
    { num: 7, label: 'Jornada 7', date: '17 - 19 Oct 2026', tag: 'Actual' },
    { num: 8, label: 'Jornada 8', date: '23 - 25 Oct 2026', tag: 'Próxima' },
    { num: 9, label: 'Jornada 9', date: '30 Oct - 2 Nov 2026', tag: '' },
    { num: 10, label: 'Jornada 10', date: '6 - 8 Nov 2026', tag: '' },
  ];

  const fixturesToShow = fixtures.filter((f) => f.jornada === selectedJornada);
  const playedCountInJornada = fixturesToShow.filter((f) => f.jugado).length;

  const getTeamStrength = (team: Team) => {
    if (displayMode === 'fuerza') {
      return `Fuerza ${team.fuerzaGeneral}/100`;
    }
    return `Elo ${team.ratingElo}`;
  };

  const formatFixtureDate = (fix: Fixture) => {
    const timeDisplay = timeZone === 'col' ? fix.horaCol : fix.horaUK;
    return `${fix.diaSemana || ''} ${fix.fecha} &middot; ${timeDisplay}`;
  };

  return (
    <div className="space-y-4">
      {/* Top Banner, Matchweek Switcher & Timezone Toggle */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-xl">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
            <Calendar className="w-4 h-4" /> Calendario Oficial Premier League 2026/27
          </span>
          <h2 className="text-xl font-black text-white mt-0.5">
            Programación y Pronósticos por Jornada
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Fechas y horarios oficiales sincronizados con la Premier League.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Button to Update Results */}
          {onOpenUpdateResults && (
            <button
              onClick={onOpenUpdateResults}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/25 transition cursor-pointer"
              title="Registrar o actualizar resultados de los partidos que se van jugando"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Actualizar Resultados</span>
              {playedCountInJornada > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-emerald-800/80 text-emerald-200 text-[10px] font-mono">
                  {playedCountInJornada}/{fixturesToShow.length}
                </span>
              )}
            </button>
          )}

          {/* Timezone Toggle (Colombia vs UK) */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <span className="text-slate-500 px-2 flex items-center gap-1 text-[11px]">
              <Globe2 className="w-3 h-3 text-cyan-400" /> Zona:
            </span>
            <button
              onClick={() => setTimeZone('col')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                timeZone === 'col'
                  ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Hora estándar de Colombia (UTC-5 / Bogotá)"
            >
              Colombia (COT)
            </button>
            <button
              onClick={() => setTimeZone('uk')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                timeZone === 'uk'
                  ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Hora de Reino Unido (BST / Londres)"
            >
              Reino Unido (UK)
            </button>
          </div>

          {/* Matchweek Pills */}
          <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
            {availableJornadas.map((j) => (
              <button
                key={j.num}
                onClick={() => setSelectedJornada(j.num)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  selectedJornada === j.num
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>{j.label}</span>
                {j.tag && (
                  <span className="ml-1 text-[9px] uppercase px-1 py-0.2 rounded bg-purple-900/60 text-purple-200">
                    {j.tag}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of Fixtures for Selected Matchweek */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fixturesToShow.map((fix) => {
          const home = teams.find((t) => t.id === fix.localId);
          const away = teams.find((t) => t.id === fix.visitanteId);
          if (!home || !away) return null;

          // Fast simulation preview
          const sim = runMatchSimulation(home, away, { monteCarloIterations: 2500 });
          const isSelected = currentHomeId === home.id && currentAwayId === away.id;

          return (
            <div
              key={fix.id}
              className={`bg-slate-900/80 rounded-xl p-4 border transition-all duration-300 relative overflow-hidden group ${
                isSelected
                  ? 'border-purple-500 shadow-lg shadow-purple-500/10 ring-1 ring-purple-500/30'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              {fix.esDestacado && (
                <div className="absolute top-0 right-0 bg-gradient-to-l from-yellow-500/20 to-transparent px-3 py-1 text-[10px] font-bold text-yellow-300 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-yellow-400" /> Partido Destacado
                </div>
              )}

              {/* Match Header: Date, Day & Time in Selected Timezone */}
              <div className="flex items-center space-x-3 text-xs text-slate-400 mb-3">
                <span className="flex items-center gap-1.5 font-medium text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="bg-slate-800 px-1.5 py-0.5 rounded text-[11px] font-semibold text-slate-200">
                    {fix.diaSemana}
                  </span>
                  <span className="font-mono text-cyan-300 font-bold">
                    {timeZone === 'col' ? `${fix.horaCol} COT` : `${fix.horaUK} UK`}
                  </span>
                </span>
                <span>&middot;</span>
                <span className="truncate flex items-center gap-1 max-w-[160px] text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  {home.estadio}
                </span>
                {fix.jugado && (
                  <>
                    <span>&middot;</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>Resultado Final</span>
                    </span>
                  </>
                )}
              </div>

              {/* Teams & Scores/Ratings Display */}
              <div className="flex items-center justify-between mb-4">
                {/* Home */}
                <div className="flex items-center space-x-2.5 flex-1 min-w-0">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-xs shrink-0 shadow-sm border"
                    style={{
                      backgroundColor: home.colores.primario,
                      color: home.colores.texto || '#fff',
                      borderColor: home.colores.secundario,
                    }}
                  >
                    {home.codigo}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-white truncate">{home.nombreCorto}</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      #{home.posicionTabla} &middot; {getTeamStrength(home)}
                    </div>
                  </div>
                </div>

                {/* VS Badge OR Real Score */}
                {fix.jugado && fix.golesLocal !== undefined && fix.golesVisitante !== undefined ? (
                  <div
                    onClick={onOpenUpdateResults}
                    className="px-2.5 py-1 rounded-lg bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 font-mono font-black text-sm flex items-center gap-1.5 mx-2 shrink-0 shadow-sm cursor-pointer hover:border-emerald-400 transition"
                    title="Partido jugado - Clic para modificar marcador"
                  >
                    <span>{fix.golesLocal}</span>
                    <span className="text-emerald-500">:</span>
                    <span>{fix.golesVisitante}</span>
                    <span className="text-[9px] uppercase px-1 py-0.2 rounded bg-emerald-500/30 text-emerald-200 font-sans font-bold">
                      {fix.minuto || 'FT'}
                    </span>
                  </div>
                ) : (
                  <div className="px-2 py-1 rounded bg-slate-800/80 text-[11px] font-extrabold text-slate-400 mx-2 shrink-0">
                    VS
                  </div>
                )}

                {/* Away */}
                <div className="flex items-center space-x-2.5 flex-1 min-w-0 justify-end text-right">
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-white truncate">{away.nombreCorto}</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      #{away.posicionTabla} &middot; {getTeamStrength(away)}
                    </div>
                  </div>
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-xs shrink-0 shadow-sm border"
                    style={{
                      backgroundColor: away.colores.primario,
                      color: away.colores.texto || '#fff',
                      borderColor: away.colores.secundario,
                    }}
                  >
                    {away.codigo}
                  </div>
                </div>
              </div>

              {/* Probabilities Preview Bar */}
              <div className="space-y-1.5 mb-3 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/70">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-cyan-400 font-bold">{sim.homeWinProb.toFixed(0)}%</span>
                  <span className="text-amber-400 font-semibold">{sim.drawProb.toFixed(0)}%</span>
                  <span className="text-rose-400 font-bold">{sim.awayWinProb.toFixed(0)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full flex overflow-hidden">
                  <div className="bg-cyan-500 h-full" style={{ width: `${sim.homeWinProb}%` }} />
                  <div className="bg-amber-400 h-full" style={{ width: `${sim.drawProb}%` }} />
                  <div className="bg-rose-500 h-full" style={{ width: `${sim.awayWinProb}%` }} />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 pt-0.5">
                  <span>1 ({home.codigo})</span>
                  <span>X (Empate)</span>
                  <span>2 ({away.codigo})</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectFixture(fix)}
                className={`w-full py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  isSelected
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-800 hover:bg-purple-600/80 text-slate-200 hover:text-white'
                }`}
              >
                <span>{isSelected ? 'Partido Seleccionado' : 'Cargar en Simulador'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Quick links to SportBall for both teams */}
              <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2.5 pt-2 border-t border-slate-800/60 px-1">
                <a
                  href={home.sportballUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-purple-300 transition flex items-center gap-1 hover:underline text-slate-400"
                  title={`Plantilla de ${home.nombre} en SportBall`}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: home.colores.primario }} />
                  <span>SportBall {home.nombreCorto} ↗</span>
                </a>
                <a
                  href={away.sportballUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-purple-300 transition flex items-center gap-1 hover:underline text-slate-400"
                  title={`Plantilla de ${away.nombre} en SportBall`}
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: away.colores.primario }} />
                  <span>SportBall {away.nombreCorto} ↗</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
