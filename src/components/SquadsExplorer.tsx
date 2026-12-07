import React, { useState, useMemo } from 'react';
import { Users, Search, ExternalLink, Shield, Zap, Flame, Award, Filter, ArrowRight, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { Team, Player, PREMIER_LEAGUE_TEAMS } from '../data/premierLeagueData';

interface SquadsExplorerProps {
  teams: Team[];
  selectedTeamId?: string;
  onSelectTeamForSimulation: (team: Team, asHome: boolean) => void;
  displayMode: 'elo' | 'fuerza';
  onTogglePlayerStatus?: (playerId: string, status: 'disponible' | 'duda' | 'baja') => void;
  playerOverrides?: Record<string, 'disponible' | 'duda' | 'baja'>;
}

export const SquadsExplorer: React.FC<SquadsExplorerProps> = ({
  teams,
  selectedTeamId,
  onSelectTeamForSimulation,
  displayMode,
  onTogglePlayerStatus,
  playerOverrides = {},
}) => {
  const [currentTeamId, setCurrentTeamId] = useState<string>(selectedTeamId || 'arsenal');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedPos, setSelectedPos] = useState<'ALL' | 'GK' | 'DF' | 'MF' | 'FW'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'SENIOR' | 'U21' | 'ALL'>('SENIOR');

  const activeTeam = useMemo(() => {
    return teams.find((t) => t.id === currentTeamId) || teams[0];
  }, [teams, currentTeamId]);

  const allCandidatePlayers = useMemo(() => {
    if (categoryFilter === 'SENIOR') return activeTeam.plantilla;
    if (categoryFilter === 'U21') return activeTeam.plantillaSub21 || [];
    return [...activeTeam.plantilla, ...(activeTeam.plantillaSub21 || [])];
  }, [activeTeam, categoryFilter]);

  const filteredPlayers = useMemo(() => {
    return allCandidatePlayers.filter((p) => {
      const matchesPos = selectedPos === 'ALL' || p.posicion === selectedPos;
      const matchesSearch =
        searchTerm === '' ||
        p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.nombreOficial && p.nombreOficial.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.nacionalidad && p.nacionalidad.toLowerCase().includes(searchTerm.toLowerCase())) ||
        p.posicion.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesPos && matchesSearch;
    });
  }, [allCandidatePlayers, selectedPos, searchTerm]);

  // Group by position
  const goalkeepers = useMemo(() => filteredPlayers.filter((p) => p.posicion === 'GK'), [filteredPlayers]);
  const defenders = useMemo(() => filteredPlayers.filter((p) => p.posicion === 'DF'), [filteredPlayers]);
  const midfielders = useMemo(() => filteredPlayers.filter((p) => p.posicion === 'MF'), [filteredPlayers]);
  const forwards = useMemo(() => filteredPlayers.filter((p) => p.posicion === 'FW'), [filteredPlayers]);

  const positionBadgeColors: Record<string, string> = {
    GK: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    DF: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    MF: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    FW: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  };

  const getTeamStrength = (team: Team) => {
    if (displayMode === 'fuerza') {
      return `Fuerza ${team.fuerzaGeneral}/100`;
    }
    return `Rating Elo ${team.ratingElo}`;
  };

  const renderPlayerCard = (player: Player) => {
    const currentStatus = playerOverrides[player.id] || player.estado;

    return (
      <div
        key={player.id}
        className={`p-3.5 rounded-xl border transition-all duration-200 flex flex-col justify-between ${
          currentStatus === 'baja'
            ? 'bg-rose-950/20 border-rose-500/40 opacity-80'
            : currentStatus === 'duda'
            ? 'bg-amber-950/20 border-amber-500/40'
            : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
        }`}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center space-x-2.5 min-w-0">
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase shrink-0 ${
                positionBadgeColors[player.posicion] || 'bg-slate-800 text-slate-300'
              }`}
            >
              {player.posicion}
            </span>
            <div className="min-w-0">
              <div className="font-bold text-sm text-white truncate flex items-center gap-1.5 flex-wrap">
                <span>{player.nombre}</span>
                <span className="text-xs font-mono text-slate-500">#{player.dorsal}</span>
                {player.esSub21 && (
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    🌱 Sub-21
                  </span>
                )}
                {player.formadoEnClub && (
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30" title="Formado en el club">
                    🏠 Canterano
                  </span>
                )}
                {player.cedido && (
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30" title="Cedido a otro club">
                    🔄 Cedido
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5 truncate">
                {player.nacionalidad && <span>{player.nacionalidad}</span>}
                {player.nacionalidad && <span>&middot;</span>}
                <span className="font-mono text-cyan-300 font-semibold">Rating {player.rating}</span>
                {player.nombreOficial && player.nombreOficial !== player.nombre && (
                  <>
                    <span>&middot;</span>
                    <span className="text-[10px] text-slate-500 truncate" title={`Inscripción oficial: ${player.nombreOficial}`}>
                      {player.nombreOficial}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Absence Status Badge */}
          <div className="shrink-0">
            {currentStatus === 'baja' ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                <XCircle className="w-3 h-3" /> Baja
              </span>
            ) : currentStatus === 'duda' ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                <HelpCircle className="w-3 h-3" /> Duda
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Disponible
              </span>
            )}
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-2 rounded-lg text-center text-xs font-mono border border-slate-800/60 my-2">
          <div>
            <span className="text-[10px] text-slate-500 block uppercase">Min/P</span>
            <span className="text-slate-200 font-bold">{player.minutosPromedio}'</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block uppercase">Goles</span>
            <span className="text-cyan-400 font-bold">{player.goles}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block uppercase">Asist</span>
            <span className="text-purple-400 font-bold">{player.asistencias}</span>
          </div>
        </div>

        {/* Model Impact Indicators & Toggle */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
          <div className="flex items-center gap-2">
            {player.impactoOfensivo > 10 && (
              <span className="text-cyan-400 font-medium flex items-center gap-0.5">
                <Zap className="w-3 h-3" /> Clave Ataque (-{player.impactoOfensivo}%)
              </span>
            )}
            {player.impactoDefensivo > 10 && (
              <span className="text-blue-400 font-medium flex items-center gap-0.5">
                <Shield className="w-3 h-3" /> Clave Zaga (+{player.impactoDefensivo}%)
              </span>
            )}
          </div>

          {onTogglePlayerStatus && (
            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={() => onTogglePlayerStatus(player.id, 'disponible')}
                className={`p-1 rounded text-xs transition ${
                  currentStatus === 'disponible' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-white'
                }`}
                title="Marcar disponible"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onTogglePlayerStatus(player.id, 'duda')}
                className={`p-1 rounded text-xs transition ${
                  currentStatus === 'duda' ? 'bg-amber-600 text-white' : 'text-slate-500 hover:text-white'
                }`}
                title="Marcar como duda física"
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onTogglePlayerStatus(player.id, 'baja')}
                className={`p-1 rounded text-xs transition ${
                  currentStatus === 'baja' ? 'bg-rose-600 text-white' : 'text-slate-500 hover:text-white'
                }`}
                title="Marcar como baja/lesión"
              >
                <XCircle className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Banner de Referencia Oficial SportBall */}
      <div className="bg-gradient-to-r from-purple-950/60 via-slate-900 to-slate-950 rounded-2xl border border-purple-500/30 p-5 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-purple-400" /> Plantillas Oficiales Premier League 2026/2027
          </span>
          <h2 className="text-xl font-black text-white mt-0.5">
            Plantillas Actualizadas de los 20 Clubes
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Rosters oficiales 2026/2027 sincronizados con la publicación de listas de buena fe de la <strong>Premier League (Official Squad Lists)</strong> y SportBall. Las listas principales de 25 jugadores están actualizadas con los dorsales y fichajes registrados, y los futbolistas <strong>Sub-21</strong> quedan habilitados como alternativas de recambio táctico.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="https://www.premierleague.com/es/news/4706139/see-all-the-202627-premier-league-squad-lists"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition"
            title="Ver publicación oficial de listas de buena fe de los 20 clubes en PremierLeague.com"
          >
            <span>Listas Oficiales PremierLeague.com</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href={activeTeam.sportballUrl || 'https://www.sportball.es/equipos-y-plantillas-premier-league/'}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-purple-600/30 transition"
          >
            <span>SportBall: {activeTeam.nombreCorto}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Directorio de Enlaces Oficiales SportBall para los 20 Equipos */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 shadow-xl">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Directorio de Enlaces SportBall (20 Equipos)
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            Haz clic en cualquier club para ver su plantilla
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
          {teams.map((t) => {
            const isSelected = t.id === currentTeamId;
            return (
              <div
                key={t.id}
                className={`p-2 rounded-xl border flex items-center justify-between gap-1 transition ${
                  isSelected
                    ? 'bg-purple-950/40 border-purple-500 text-white ring-1 ring-purple-500/40'
                    : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-850'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setCurrentTeamId(t.id)}
                  className="flex items-center gap-2 min-w-0 text-left flex-1"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: t.colores.primario }}
                  />
                  <span className="text-xs font-bold truncate">{t.nombreCorto}</span>
                </button>
                <a
                  href={t.sportballUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded text-purple-400 hover:text-white hover:bg-purple-600/40 transition shrink-0"
                  title={`Abrir ${t.sportballUrl}`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            );
          })}
        </div>
      </div>

      {/* Encabezado del Equipo Activo */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-xl relative overflow-hidden">
        <div
          className="absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl opacity-10 pointer-events-none"
          style={{ backgroundColor: activeTeam.colores.primario }}
        />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 relative z-10">
          <div className="flex items-center space-x-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg border"
              style={{
                backgroundColor: activeTeam.colores.primario,
                color: activeTeam.colores.texto || '#ffffff',
                borderColor: activeTeam.colores.secundario,
              }}
            >
              {activeTeam.codigo}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-white">{activeTeam.nombre}</h1>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {getTeamStrength(activeTeam)}
                </span>
              </div>

              <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-3">
                {activeTeam.entrenador && (
                  <span>
                    Entrenador: <strong className="text-white">{activeTeam.entrenador}</strong>
                  </span>
                )}
                <span>&middot;</span>
                <span>Estadio: <strong className="text-white">{activeTeam.estadio}</strong></span>
                <span>&middot;</span>
                <span>Posición: <strong className="text-cyan-400">#{activeTeam.posicionTabla}</strong></span>
                <span>&middot;</span>
                <span>xG Promedio: <strong className="text-emerald-400">{activeTeam.xGPromedio}</strong></span>
              </div>
            </div>
          </div>

          {/* Acciones con este equipo */}
          <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto">
            <a
              href={activeTeam.sportballUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600 border border-purple-500/50 hover:border-purple-400 text-purple-200 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-sm"
              title={`Abrir página oficial de ${activeTeam.nombre} en SportBall`}
            >
              <Award className="w-3.5 h-3.5 text-purple-400" />
              <span>Ver en SportBall</span>
              <ExternalLink className="w-3 h-3 ml-0.5 opacity-80" />
            </a>
            <button
              onClick={() => onSelectTeamForSimulation(activeTeam, true)}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-cyan-600/30 hover:bg-cyan-600 border border-cyan-500/50 hover:border-cyan-400 text-cyan-200 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <span>Fijar como Local</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onSelectTeamForSimulation(activeTeam, false)}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-rose-600/30 hover:bg-rose-600 border border-rose-500/50 hover:border-rose-400 text-rose-200 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <span>Fijar como Visitante</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Filtros por Categoría de Plantel y Posición */}
        <div className="mt-6 pt-5 border-t border-slate-800 space-y-3">
          {/* Fila 1: Filtro por Lista Oficial vs Alternativas Sub-21 y Buscador */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => { setSelectedPos('ALL'); setCategoryFilter('SENIOR'); }}
                className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                  categoryFilter === 'SENIOR'
                    ? 'bg-purple-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>⭐ Plantel Oficial (25)</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${categoryFilter === 'SENIOR' ? 'bg-purple-800 text-purple-100' : 'bg-slate-800 text-slate-400'}`}>
                  {activeTeam.plantilla.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCategoryFilter('U21')}
                className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                  categoryFilter === 'U21'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>🌱 Alternativas Sub-21</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${categoryFilter === 'U21' ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-800 text-slate-400'}`}>
                  {(activeTeam.plantillaSub21 || []).length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCategoryFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                  categoryFilter === 'ALL'
                    ? 'bg-cyan-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Todos</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${categoryFilter === 'ALL' ? 'bg-cyan-800 text-cyan-100' : 'bg-slate-800 text-slate-400'}`}>
                  {activeTeam.plantilla.length + (activeTeam.plantillaSub21 || []).length}
                </span>
              </button>
            </div>

            {/* Search bar */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Buscar jugador, país, dorsal..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
              />
            </div>
          </div>

          {/* Fila 2: Posiciones Tabs */}
          <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800/80 text-xs font-semibold overflow-x-auto no-scrollbar">
            <button
              onClick={() => setSelectedPos('ALL')}
              className={`px-3 py-1.5 rounded-lg transition ${
                selectedPos === 'ALL' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Todas las Posiciones ({allCandidatePlayers.length})
            </button>
            <button
              onClick={() => setSelectedPos('GK')}
              className={`px-3 py-1.5 rounded-lg transition ${
                selectedPos === 'GK' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Porteros ({allCandidatePlayers.filter((p) => p.posicion === 'GK').length})
            </button>
            <button
              onClick={() => setSelectedPos('DF')}
              className={`px-3 py-1.5 rounded-lg transition ${
                selectedPos === 'DF' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Defensas ({allCandidatePlayers.filter((p) => p.posicion === 'DF').length})
            </button>
            <button
              onClick={() => setSelectedPos('MF')}
              className={`px-3 py-1.5 rounded-lg transition ${
                selectedPos === 'MF' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Medios ({allCandidatePlayers.filter((p) => p.posicion === 'MF').length})
            </button>
            <button
              onClick={() => setSelectedPos('FW')}
              className={`px-3 py-1.5 rounded-lg transition ${
                selectedPos === 'FW' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Delanteros ({allCandidatePlayers.filter((p) => p.posicion === 'FW').length})
            </button>
          </div>
        </div>
      </div>

      {/* Secciones por Posición (Estructura SportBall) */}
      {selectedPos === 'ALL' ? (
        <div className="space-y-6">
          {/* Porteros */}
          {goalkeepers.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
                  Porteros ({goalkeepers.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {goalkeepers.map(renderPlayerCard)}
              </div>
            </div>
          )}

          {/* Defensas */}
          {defenders.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
                  Defensas ({defenders.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {defenders.map(renderPlayerCard)}
              </div>
            </div>
          )}

          {/* Centrocampistas */}
          {midfielders.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
                  Centrocampistas ({midfielders.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {midfielders.map(renderPlayerCard)}
              </div>
            </div>
          )}

          {/* Delanteros */}
          {forwards.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
                  Delanteros ({forwards.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {forwards.map(renderPlayerCard)}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredPlayers.map(renderPlayerCard)}
        </div>
      )}
    </div>
  );
};
