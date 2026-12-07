import React, { useState } from 'react';
import { X, Check, RefreshCw, Zap, Sparkles, Trophy, Calendar, CheckCircle2, RotateCcw, ArrowRight } from 'lucide-react';
import { Team, Fixture } from '../data/premierLeagueData';
import { OFFICIAL_PRESET_RESULTS_J7 } from '../utils/matchResults';
import { runMatchSimulation } from '../utils/mlEngine';

interface UpdateResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  fixtures: Fixture[];
  teams: Team[];
  onSaveResults: (updatedFixtures: Fixture[]) => void;
  onResetResults: () => void;
}

export const UpdateResultsModal: React.FC<UpdateResultsModalProps> = ({
  isOpen,
  onClose,
  fixtures,
  teams,
  onSaveResults,
  onResetResults,
}) => {
  const [selectedJornada, setSelectedJornada] = useState<number>(7);
  // Local state for editing fixtures
  const [localFixtures, setLocalFixtures] = useState<Fixture[]>(fixtures);

  // Sync with prop when modal opens or fixtures change
  React.useEffect(() => {
    setLocalFixtures(fixtures);
  }, [fixtures, isOpen]);

  if (!isOpen) return null;

  const currentJornadaFixtures = localFixtures.filter((f) => f.jornada === selectedJornada);

  const handleScoreChange = (
    fixtureId: string,
    field: 'golesLocal' | 'golesVisitante',
    value: number
  ) => {
    const clamped = Math.max(0, Math.min(20, value));
    setLocalFixtures((prev) =>
      prev.map((f) => {
        if (f.id !== fixtureId) return f;
        const updated = { ...f, [field]: clamped, jugado: true, minuto: 'FT' };
        // If the other goal count was undefined, set it to 0
        if (field === 'golesLocal' && updated.golesVisitante === undefined) {
          updated.golesVisitante = 0;
        } else if (field === 'golesVisitante' && updated.golesLocal === undefined) {
          updated.golesLocal = 0;
        }
        return updated;
      })
    );
  };

  const handleTogglePlayed = (fixtureId: string) => {
    setLocalFixtures((prev) =>
      prev.map((f) => {
        if (f.id !== fixtureId) return f;
        const nowPlayed = !f.jugado;
        return {
          ...f,
          jugado: nowPlayed,
          golesLocal: nowPlayed ? (f.golesLocal ?? 0) : undefined,
          golesVisitante: nowPlayed ? (f.golesVisitante ?? 0) : undefined,
          minuto: nowPlayed ? 'FT' : undefined,
        };
      })
    );
  };

  const handleSetQuickScore = (fixtureId: string, gl: number, gv: number) => {
    setLocalFixtures((prev) =>
      prev.map((f) => {
        if (f.id !== fixtureId) return f;
        return {
          ...f,
          golesLocal: gl,
          golesVisitante: gv,
          jugado: true,
          minuto: 'FT',
        };
      })
    );
  };

  const handleLoadOfficialPreset = () => {
    setLocalFixtures((prev) =>
      prev.map((f) => {
        const preset = OFFICIAL_PRESET_RESULTS_J7[f.id];
        if (preset) {
          return {
            ...f,
            golesLocal: preset.golesLocal,
            golesVisitante: preset.golesVisitante,
            jugado: preset.jugado,
            minuto: preset.minuto,
          };
        }
        return f;
      })
    );
  };

  const handleSimulateRemaining = () => {
    setLocalFixtures((prev) =>
      prev.map((f) => {
        if (f.jornada !== selectedJornada) return f;
        if (f.jugado && f.golesLocal !== undefined && f.golesVisitante !== undefined) return f;

        const home = teams.find((t) => t.id === f.localId);
        const away = teams.find((t) => t.id === f.visitanteId);
        if (!home || !away) return f;

        const sim = runMatchSimulation(home, away, { monteCarloIterations: 1000 });
        const topScore = sim.mostProbableScores[0] || { homeGoals: 1, awayGoals: 1 };

        return {
          ...f,
          golesLocal: topScore.homeGoals,
          golesVisitante: topScore.awayGoals,
          jugado: true,
          minuto: 'FT',
        };
      })
    );
  };

  const handleClearJornada = () => {
    setLocalFixtures((prev) =>
      prev.map((f) => {
        if (f.jornada !== selectedJornada) return f;
        return {
          ...f,
          jugado: false,
          golesLocal: undefined,
          golesVisitante: undefined,
          minuto: undefined,
        };
      })
    );
  };

  const handleSaveAndApply = () => {
    onSaveResults(localFixtures);
    onClose();
  };

  const playedCount = currentJornadaFixtures.filter((f) => f.jugado).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 p-0.5 shadow-lg shadow-emerald-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-lg text-white">
                  Actualizar Resultados de Partidos
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  En Vivo & Finales
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Registra marcadores reales a medida que se juegan para actualizar la tabla y puntos.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar: Matchweek Selector & Quick Action Presets */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/40 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Jornada Selector */}
            <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
              {[7, 8, 9, 10].map((j) => (
                <button
                  key={j}
                  onClick={() => setSelectedJornada(j)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    selectedJornada === j
                      ? 'bg-purple-600 text-white shadow-sm font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span>Jornada {j}</span>
                  {j === 7 && (
                    <span className="ml-1 text-[9px] px-1 py-0.2 rounded bg-emerald-500/30 text-emerald-300">
                      Actual
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Quick Action Presets */}
            <div className="flex flex-wrap items-center gap-2">
              {selectedJornada === 7 && (
                <button
                  type="button"
                  onClick={handleLoadOfficialPreset}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 hover:text-white text-xs font-bold transition flex items-center gap-1.5"
                  title="Carga los marcadores oficiales y reales registrados de la Jornada 7"
                >
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Cargar Resultados Oficiales J7</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSimulateRemaining}
                className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 hover:text-white text-xs font-bold transition flex items-center gap-1.5"
                title="Genera marcadores probables con el modelo estocástico Poisson para los partidos pendientes"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>Simular Pendientes (ML)</span>
              </button>

              <button
                type="button"
                onClick={handleClearJornada}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-xs font-medium transition flex items-center gap-1"
                title="Limpiar marcadores de esta jornada"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Limpiar</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>Jornada {selectedJornada}: <strong>{playedCount}</strong> de <strong>{currentJornadaFixtures.length}</strong> partidos con resultado final</span>
            </span>
            <span className="text-[11px] text-emerald-400 font-medium hidden sm:inline">
              Al guardar, se recalculan posiciones, puntos, goles a favor/contra y racha reciente.
            </span>
          </div>
        </div>

        {/* Fixtures List for Scoring */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {currentJornadaFixtures.map((fix) => {
            const home = teams.find((t) => t.id === fix.localId);
            const away = teams.find((t) => t.id === fix.visitanteId);
            if (!home || !away) return null;

            const isPlayed = Boolean(fix.jugado);
            const gl = fix.golesLocal ?? 0;
            const gv = fix.golesVisitante ?? 0;

            return (
              <div
                key={fix.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  isPlayed
                    ? 'bg-slate-950/90 border-emerald-500/30'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Match Info */}
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-slate-300">{fix.diaSemana}</span>
                    <span>&middot;</span>
                    <span className="font-mono text-cyan-300">{fix.horaCol}</span>
                    <span>&middot;</span>
                    <span className="truncate max-w-[140px] text-slate-500">{home.estadio}</span>
                  </div>

                  {/* Status Toggle Button */}
                  <button
                    type="button"
                    onClick={() => handleTogglePlayed(fix.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 self-start sm:self-auto ${
                      isPlayed
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isPlayed ? 'Finalizado' : 'Por Jugar'}</span>
                  </button>
                </div>

                {/* Score Controls Row */}
                <div className="mt-3 flex items-center justify-between gap-2">
                  {/* Home Team */}
                  <div className="flex items-center space-x-2.5 flex-1 min-w-0">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 shadow-sm border"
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
                      <div className="text-[10px] text-slate-400 font-mono">Local &middot; #{home.posicionTabla}</div>
                    </div>
                  </div>

                  {/* Interactive Score Stepper Inputs */}
                  <div className="flex items-center space-x-2 shrink-0">
                    {/* Home Goals Stepper */}
                    <div className="flex items-center bg-slate-950 rounded-xl border border-slate-700 p-0.5">
                      <button
                        type="button"
                        onClick={() => handleScoreChange(fix.id, 'golesLocal', gl - 1)}
                        className="w-7 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded font-black text-sm"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={fix.golesLocal ?? ''}
                        placeholder="0"
                        onChange={(e) =>
                          handleScoreChange(
                            fix.id,
                            'golesLocal',
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="w-10 text-center font-mono font-black text-base text-white bg-transparent focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleScoreChange(fix.id, 'golesLocal', gl + 1)}
                        className="w-7 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded font-black text-sm"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-slate-500 font-bold text-lg">:</span>

                    {/* Away Goals Stepper */}
                    <div className="flex items-center bg-slate-950 rounded-xl border border-slate-700 p-0.5">
                      <button
                        type="button"
                        onClick={() => handleScoreChange(fix.id, 'golesVisitante', gv - 1)}
                        className="w-7 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded font-black text-sm"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={fix.golesVisitante ?? ''}
                        placeholder="0"
                        onChange={(e) =>
                          handleScoreChange(
                            fix.id,
                            'golesVisitante',
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="w-10 text-center font-mono font-black text-base text-white bg-transparent focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleScoreChange(fix.id, 'golesVisitante', gv + 1)}
                        className="w-7 h-8 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded font-black text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Away Team */}
                  <div className="flex items-center space-x-2.5 flex-1 min-w-0 justify-end text-right">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-white truncate">{away.nombreCorto}</div>
                      <div className="text-[10px] text-slate-400 font-mono">Visitante &middot; #{away.posicionTabla}</div>
                    </div>
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 shadow-sm border"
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

                {/* Quick Score Chips */}
                <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-mono">Marcadores rápidos:</span>
                  <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
                    {[
                      [1, 0],
                      [2, 0],
                      [2, 1],
                      [1, 1],
                      [0, 0],
                      [0, 1],
                      [1, 2],
                      [0, 2],
                    ].map(([h, a]) => (
                      <button
                        key={`${h}-${a}`}
                        type="button"
                        onClick={() => handleSetQuickScore(fix.id, h, a)}
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold transition ${
                          fix.jugado && fix.golesLocal === h && fix.golesVisitante === a
                            ? 'bg-purple-600 text-white font-bold'
                            : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700'
                        }`}
                      >
                        {h}-{a}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-950/70 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-400 text-center sm:text-left">
            <span>Resultados activos: <strong>{localFixtures.filter((f) => f.jugado).length} partidos registrados</strong></span>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSaveAndApply}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Guardar y Actualizar Tabla</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
