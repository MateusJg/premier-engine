import React, { useState } from 'react';
import { UserX, Users, ShieldAlert, CheckCircle2, HelpCircle, XCircle, ExternalLink } from 'lucide-react';
import { Team, Player } from '../data/premierLeagueData';
import { ActiveReplacement } from '../utils/mlEngine';

interface SquadAbsenceSelectorProps {
  team: Team;
  isHome: boolean;
  playerOverrides: Record<string, 'disponible' | 'duda' | 'baja'>;
  onTogglePlayerStatus: (playerId: string, status: 'disponible' | 'duda' | 'baja') => void;
  onResetSquad: () => void;
  attackPenalty: number;
  defensePenalty: number;
  activeReplacements?: ActiveReplacement[];
  depthScore?: number;
  onOpenSquadsTab?: () => void;
}

export const SquadAbsenceSelector: React.FC<SquadAbsenceSelectorProps> = ({
  team,
  isHome,
  playerOverrides,
  onTogglePlayerStatus,
  onResetSquad,
  attackPenalty,
  defensePenalty,
  activeReplacements = [],
  depthScore = 75,
  onOpenSquadsTab,
}) => {
  const [posFilter, setPosFilter] = useState<'ALL' | 'GK' | 'DF' | 'MF' | 'FW'>('ALL');
  const [squadView, setSquadView] = useState<'senior' | 'sub21'>('senior');
  const accentColor = isHome ? 'text-cyan-400' : 'text-rose-400';
  const borderColor = isHome ? 'border-cyan-500/20' : 'border-rose-500/20';
  const badgeBg = isHome ? 'bg-cyan-500/10' : 'bg-rose-500/10';

  const positionBadgeColors: Record<string, string> = {
    GK: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    DF: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    MF: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    FW: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  };

  const activeSourcePlayers = squadView === 'senior' ? team.plantilla : (team.plantillaSub21 || []);

  const hasAnyAbsence = Object.keys(playerOverrides).some(
    (key) => [...team.plantilla, ...(team.plantillaSub21 || [])].some((p) => p.id === key) && playerOverrides[key] !== 'disponible'
  );

  const displayedPlayers = posFilter === 'ALL'
    ? activeSourcePlayers
    : activeSourcePlayers.filter((p) => p.posicion === posFilter);

  return (
    <div className={`bg-slate-950/80 rounded-xl p-4 border ${borderColor} space-y-3`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Users className={`w-4 h-4 ${accentColor}`} />
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            Plantilla & Ausencias: <span className={accentColor}>{team.nombreCorto}</span>
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="https://www.premierleague.com/es/news/4706139/see-all-the-202627-premier-league-squad-lists"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-0.5 hover:underline"
            title="Ver listas oficiales 2026/27 registradas en PremierLeague.com"
          >
            <span>PL Oficial</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
          {team.sportballUrl && (
            <a
              href={team.sportballUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1 hover:underline"
              title={`Ver ficha oficial de ${team.nombre} en SportBall`}
            >
              <span>SportBall</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          {onOpenSquadsTab && (
            <button
              onClick={onOpenSquadsTab}
              className="text-[10px] text-cyan-400 hover:text-cyan-300 font-semibold hover:underline"
              title="Explorar plantilla en PremPredict"
            >
              Plantilla ({team.plantilla.length})
            </button>
          )}
          {hasAnyAbsence && (
            <button
              onClick={onResetSquad}
              className="text-[11px] text-slate-400 hover:text-white underline hover:no-underline font-medium"
            >
              Restablecer
            </button>
          )}
        </div>
      </div>

      {/* Impact & Depth Indicators */}
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="bg-slate-900/90 rounded-lg p-2 border border-slate-800 flex flex-col justify-between">
          <span className="text-[10px] text-slate-400">Pérdida Ofensiva:</span>
          <span className={`font-mono font-bold ${attackPenalty > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
            -{attackPenalty.toFixed(0)}%
          </span>
        </div>
        <div className="bg-slate-900/90 rounded-lg p-2 border border-slate-800 flex flex-col justify-between">
          <span className="text-[10px] text-slate-400">Riesgo Defensivo:</span>
          <span className={`font-mono font-bold ${defensePenalty > 0 ? 'text-amber-400' : 'text-slate-300'}`}>
            +{defensePenalty.toFixed(0)}%
          </span>
        </div>
        <div className="bg-slate-900/90 rounded-lg p-2 border border-slate-800 flex flex-col justify-between">
          <span className="text-[10px] text-slate-400">Fondo de Armario:</span>
          <span className="font-mono font-bold text-cyan-400">
            {depthScore} <span className="text-[9px] text-slate-400 font-normal">({depthScore >= 78 ? 'Alto' : depthScore >= 73 ? 'Medio' : 'Limitado'})</span>
          </span>
        </div>
      </div>

      {/* Active Replacements (Sub-gestión y Sustituciones Tácticas) */}
      {activeReplacements.length > 0 && (
        <div className="space-y-1.5 bg-slate-900/60 p-2.5 rounded-xl border border-indigo-500/25">
          <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 flex items-center gap-1">
            🔄 Sub-gestión Táctica & Reemplazos de Suplentes
          </span>
          <div className="space-y-1">
            {activeReplacements.map((rep) => (
              <div
                key={rep.absentPlayerId}
                className="text-[11px] text-slate-300 flex items-center justify-between bg-slate-950/70 px-2 py-1 rounded border border-slate-800/80"
              >
                <div className="truncate pr-2">
                  <span className="text-rose-400 font-semibold">{rep.absentPlayerName}</span>
                  <span className="text-slate-500 mx-1">&rarr;</span>
                  {rep.replacementPlayerName ? (
                    <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                      <span>{rep.replacementPlayerName}</span>
                      {rep.isSub21Replacement && (
                        <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          🌱 Cantera Sub-21
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 font-normal">(Rating {rep.replacementRating})</span>
                    </span>
                  ) : (
                    <span className="text-amber-400 italic">Sin recambio directo disponible</span>
                  )}
                </div>
                {rep.mitigationPercent > 0 ? (
                  <span className="text-[10px] font-bold text-emerald-400 shrink-0 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-800/40">
                    Mitiga {rep.mitigationPercent}%
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-rose-400 shrink-0 bg-rose-950/40 px-1.5 py-0.5 rounded border border-rose-800/40">
                    Impacto 100%
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Squad Category Selector: Senior (25) vs Sub-21 Alternatives */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-900/90 rounded-lg border border-slate-800 text-xs font-semibold">
        <button
          type="button"
          onClick={() => { setSquadView('senior'); setPosFilter('ALL'); }}
          className={`flex-1 py-1.5 px-2 rounded-md transition flex items-center justify-center gap-1.5 ${
            squadView === 'senior'
              ? 'bg-purple-600 text-white font-bold shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <span>⭐ Plantel Senior</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${squadView === 'senior' ? 'bg-purple-800 text-purple-100' : 'bg-slate-800 text-slate-400'}`}>
            {team.plantilla.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => { setSquadView('sub21'); setPosFilter('ALL'); }}
          className={`flex-1 py-1.5 px-2 rounded-md transition flex items-center justify-center gap-1.5 ${
            squadView === 'sub21'
              ? 'bg-emerald-600 text-white font-bold shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <span>🌱 Alternativas Sub-21</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${squadView === 'sub21' ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-800 text-slate-400'}`}>
            {(team.plantillaSub21 || []).length}
          </span>
        </button>
      </div>

      {/* Position Filter Chips with Counts from active roster view */}
      <div className="flex items-center bg-slate-900/80 p-0.5 rounded-lg border border-slate-800 text-[11px] font-semibold">
        {(['ALL', 'GK', 'DF', 'MF', 'FW'] as const).map((pos) => {
          const count = pos === 'ALL'
            ? activeSourcePlayers.length
            : activeSourcePlayers.filter((p) => p.posicion === pos).length;
          const label = pos === 'ALL' ? 'Todos' : pos;
          return (
            <button
              key={pos}
              type="button"
              onClick={() => setPosFilter(pos)}
              className={`flex-1 py-1 rounded text-center transition flex items-center justify-center gap-1 ${
                posFilter === pos
                  ? 'bg-purple-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>{label}</span>
              <span className={`text-[9px] px-1 rounded-full ${posFilter === pos ? 'bg-purple-800 text-purple-200' : 'bg-slate-800 text-slate-500'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Player List */}
      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
        {displayedPlayers.map((player) => {
          const currentStatus = playerOverrides[player.id] || player.estado;

          return (
            <div
              key={player.id}
              className={`p-2.5 rounded-lg border transition flex items-center justify-between ${
                currentStatus === 'baja'
                  ? 'bg-rose-950/20 border-rose-500/40 text-slate-400'
                  : currentStatus === 'duda'
                  ? 'bg-amber-950/20 border-amber-500/40 text-slate-200'
                  : 'bg-slate-900/70 border-slate-800 text-slate-100 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                    positionBadgeColors[player.posicion] || 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  {player.posicion}
                </span>

                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate flex items-center gap-1.5 flex-wrap">
                    <span>{player.nombre}</span>
                    <span className="text-[10px] font-mono text-slate-500">#{player.dorsal}</span>
                    {player.esSub21 ? (
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-500/30">
                        🌱 Sub-21
                      </span>
                    ) : (
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                          player.minutosPromedio >= 55
                            ? 'bg-purple-950/40 text-purple-300 border-purple-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {player.minutosPromedio >= 55 ? 'Titular' : 'Suplente'}
                      </span>
                    )}
                    {player.formadoEnClub && (
                      <span className="text-[9px] font-bold px-1 rounded bg-blue-950/40 text-blue-300 border border-blue-500/20" title="Canterano / Formado en club">
                        Cantera
                      </span>
                    )}
                    {player.cedido && (
                      <span className="text-[9px] font-bold px-1 rounded bg-amber-950/40 text-amber-300 border border-amber-500/20" title="Cedido">
                        Cedido
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-2">
                    <span>Rating: <strong className="text-slate-200">{player.rating}</strong></span>
                    <span>&middot;</span>
                    <span className="text-slate-300 font-mono">{player.minutosPromedio} min/p</span>
                    <span>&middot;</span>
                    <span>{player.goles}G / {player.asistencias}A</span>
                    {player.impactoOfensivo > 15 && (
                      <span className="text-cyan-400 font-medium">Clave Gol</span>
                    )}
                    {player.impactoDefensivo > 15 && (
                      <span className="text-blue-400 font-medium">Líder Zaga</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Toggle Buttons */}
              <div className="flex items-center space-x-1 shrink-0 ml-2">
                <button
                  type="button"
                  onClick={() => onTogglePlayerStatus(player.id, 'disponible')}
                  title="Disponible (100% minutos)"
                  className={`p-1 rounded ${
                    currentStatus === 'disponible'
                      ? 'bg-emerald-600/30 text-emerald-400 border border-emerald-500/40'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePlayerStatus(player.id, 'duda')}
                  title="Duda física (impacto parcial)"
                  className={`p-1 rounded ${
                    currentStatus === 'duda'
                      ? 'bg-amber-600/30 text-amber-400 border border-amber-500/40'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePlayerStatus(player.id, 'baja')}
                  title="Baja confirmada (lesión/suspensión)"
                  className={`p-1 rounded ${
                    currentStatus === 'baja'
                      ? 'bg-rose-600/30 text-rose-400 border border-rose-500/40'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-900">
        <span>Mostrando <strong>{displayedPlayers.length}</strong> de <strong>{activeSourcePlayers.length}</strong> en {squadView === 'senior' ? 'Plantel Senior (25)' : 'Alternativas Sub-21'}</span>
        {onOpenSquadsTab && (
          <button
            onClick={onOpenSquadsTab}
            className="text-purple-400 hover:text-purple-300 font-semibold"
          >
            Ver todos en Plantillas 2026/27 →
          </button>
        )}
      </div>

      <div className="text-[11px] text-slate-500 italic">
        * El modelo recalcula instantáneamente los promedios ponderados de gol según los minutos y valor de cada jugador.
      </div>
    </div>
  );
};
