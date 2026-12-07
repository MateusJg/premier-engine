import React, { useState } from 'react';
import { ArrowLeftRight, MapPin, Shield, Zap, Calendar, HelpCircle, ExternalLink } from 'lucide-react';
import { Team, Fixture, UPCOMING_FIXTURES } from '../data/premierLeagueData';

interface TeamSelectorProps {
  teams: Team[];
  homeTeam: Team;
  awayTeam: Team;
  onSelectHomeTeam: (team: Team) => void;
  onSelectAwayTeam: (team: Team) => void;
  onSwapTeams: () => void;
  onSelectFixture: (fixture: Fixture) => void;
  displayMode: 'elo' | 'fuerza';
  onOpenGlossary?: () => void;
}

export const TeamSelector: React.FC<TeamSelectorProps> = ({
  teams,
  homeTeam,
  awayTeam,
  onSelectHomeTeam,
  onSelectAwayTeam,
  onSwapTeams,
  onSelectFixture,
  displayMode,
  onOpenGlossary,
}) => {
  const [selectedJornada, setSelectedJornada] = useState<number>(7);

  const JORNADA_INFO: Record<number, { label: string; range: string; badge?: string }> = {
    7: { label: 'Jornada 7', range: '17 - 19 Oct 2026', badge: 'Actual' },
    8: { label: 'Jornada 8', range: '23 - 25 Oct 2026', badge: 'Próxima' },
    9: { label: 'Jornada 9', range: '30 Oct - 2 Nov 2026' },
    10: { label: 'Jornada 10', range: '6 - 8 Nov 2026' },
  };

  // Filter fixtures by selected matchweek
  const matchweekFixtures = UPCOMING_FIXTURES.filter((f) => f.jornada === selectedJornada);

  const getTeamStrengthLabel = (team: Team) => {
    if (displayMode === 'fuerza') {
      return `Fuerza ${team.fuerzaGeneral}/100`;
    }
    return `Elo ${team.ratingElo}`;
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-6 shadow-xl relative overflow-hidden">
      {/* Decorative ambient background glows */}
      <div
        className="absolute top-0 left-0 w-72 h-72 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ backgroundColor: homeTeam.colores.primario }}
      />
      <div
        className="absolute bottom-0 right-0 w-72 h-72 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ backgroundColor: awayTeam.colores.primario }}
      />

      {/* Matchweek Selector & Quick Presets Carousel */}
      <div className="mb-5 space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-400" /> Calendario Oficial Premier League
            </span>
            <div className="flex items-center bg-slate-950 rounded-lg p-0.5 border border-slate-800 text-[11px]">
              {[7, 8, 9, 10].map((j) => (
                <button
                  key={j}
                  onClick={() => setSelectedJornada(j)}
                  className={`px-2.5 py-1 rounded-md font-semibold transition flex items-center gap-1 ${
                    selectedJornada === j
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span>J{j}</span>
                  {JORNADA_INFO[j]?.badge && (
                    <span className="text-[9px] px-1 py-0.2 rounded bg-purple-900/80 text-purple-200">
                      {JORNADA_INFO[j].badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-cyan-300 font-mono bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800">
              📅 {JORNADA_INFO[selectedJornada]?.range}
            </span>
          </div>

          {onOpenGlossary && (
            <button
              onClick={onOpenGlossary}
              className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 self-start sm:self-auto"
            >
              <HelpCircle className="w-3 h-3" />
              ¿Qué es xG / xGA y Elo?
            </button>
          )}
        </div>

        {/* Horizontal scroll of matchweek games */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {matchweekFixtures.map((fix) => {
            const h = teams.find((t) => t.id === fix.localId);
            const a = teams.find((t) => t.id === fix.visitanteId);
            if (!h || !a) return null;
            const isCurrent = homeTeam.id === h.id && awayTeam.id === a.id;

            return (
              <button
                key={fix.id}
                onClick={() => onSelectFixture(fix)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap transition-all flex items-center gap-2 ${
                  isCurrent
                    ? 'bg-purple-600/30 border-purple-500 text-white shadow-sm ring-1 ring-purple-500/40'
                    : 'bg-slate-800/80 border-slate-700/60 text-slate-300 hover:bg-slate-800 hover:text-white hover:border-slate-600'
                }`}
              >
                <span className="text-[10px] text-slate-400 font-mono">{fix.diaSemana}</span>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: h.colores.primario }} />
                <span>{h.nombreCorto}</span>
                <span className="text-slate-500 text-[10px]">vs</span>
                <span>{a.nombreCorto}</span>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: a.colores.primario }} />
                <span className="text-[10px] text-cyan-400/90 font-mono">({fix.horaCol})</span>
                {fix.esDestacado && (
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" title="Partido destacado" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
        {/* Home Team Card / Selector */}
        <div className="md:col-span-5 bg-slate-950/70 rounded-xl p-4 border border-slate-800 hover:border-slate-700 transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Equipo Local (Home)
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                Puesto #{homeTeam.posicionTabla} &middot; {getTeamStrengthLabel(homeTeam)}
              </span>
              {homeTeam.sportballUrl && (
                <a
                  href={homeTeam.sportballUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 hover:underline shrink-0"
                  title={`Ver plantilla de ${homeTeam.nombre} en SportBall`}
                >
                  <span>SportBall</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-3 mb-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shadow-md border"
              style={{
                backgroundColor: homeTeam.colores.primario,
                color: homeTeam.colores.texto || '#fff',
                borderColor: homeTeam.colores.secundario,
              }}
            >
              {homeTeam.codigo}
            </div>

            <div className="flex-1 min-w-0">
              <label htmlFor="home-team-select" className="sr-only">Seleccionar Equipo Local</label>
              <select
                id="home-team-select"
                value={homeTeam.id}
                onChange={(e) => {
                  const t = teams.find((item) => item.id === e.target.value);
                  if (t) onSelectHomeTeam(t);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-semibold text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id} disabled={t.id === awayTeam.id}>
                    {t.nombre} ({getTeamStrengthLabel(t)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            <span className="flex items-center gap-1 truncate max-w-[200px]" title={homeTeam.estadio}>
              <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
              {homeTeam.estadio}
            </span>
            <span className="text-slate-300 font-mono text-[11px]" title="xG = Goles esperados que genera | xGA = Ocasiones concedidas al rival">
              xG a favor: <strong className="text-cyan-300">{homeTeam.xGPromedio}</strong> | xGA concedido: <strong className="text-slate-300">{homeTeam.xGAPromedio}</strong>
            </span>
          </div>
        </div>

        {/* Center Swap Button */}
        <div className="md:col-span-1 flex justify-center py-1 md:py-0">
          <button
            onClick={onSwapTeams}
            className="group p-3 rounded-full bg-slate-800 hover:bg-purple-600 border border-slate-700 hover:border-purple-500 text-slate-300 hover:text-white transition-all transform hover:scale-110 active:scale-95 shadow-md"
            title="Invertir condición de local y visitante"
          >
            <ArrowLeftRight className="w-4 h-4 transition-transform group-hover:rotate-180" />
          </button>
        </div>

        {/* Away Team Card / Selector */}
        <div className="md:col-span-5 bg-slate-950/70 rounded-xl p-4 border border-slate-800 hover:border-slate-700 transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-rose-400" />
              Equipo Visitante (Away)
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                Puesto #{awayTeam.posicionTabla} &middot; {getTeamStrengthLabel(awayTeam)}
              </span>
              {awayTeam.sportballUrl && (
                <a
                  href={awayTeam.sportballUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 hover:underline shrink-0"
                  title={`Ver plantilla de ${awayTeam.nombre} en SportBall`}
                >
                  <span>SportBall</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-3 mb-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shadow-md border"
              style={{
                backgroundColor: awayTeam.colores.primario,
                color: awayTeam.colores.texto || '#fff',
                borderColor: awayTeam.colores.secundario,
              }}
            >
              {awayTeam.codigo}
            </div>

            <div className="flex-1 min-w-0">
              <label htmlFor="away-team-select" className="sr-only">Seleccionar Equipo Visitante</label>
              <select
                id="away-team-select"
                value={awayTeam.id}
                onChange={(e) => {
                  const t = teams.find((item) => item.id === e.target.value);
                  if (t) onSelectAwayTeam(t);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-semibold text-white focus:outline-none focus:border-rose-400 cursor-pointer"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id} disabled={t.id === homeTeam.id}>
                    {t.nombre} ({getTeamStrengthLabel(t)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            <span className="flex items-center gap-1 truncate max-w-[200px]" title={awayTeam.estadio}>
              <Shield className="w-3 h-3 text-rose-400 shrink-0" />
              {awayTeam.ciudad}
            </span>
            <span className="text-slate-300 font-mono text-[11px]" title="xG = Goles esperados que genera | xGA = Ocasiones concedidas al rival">
              xG a favor: <strong className="text-rose-300">{awayTeam.xGPromedio}</strong> | xGA concedido: <strong className="text-slate-300">{awayTeam.xGAPromedio}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
