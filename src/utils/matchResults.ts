import { Team, Fixture, MatchForm, UPCOMING_FIXTURES, PREMIER_LEAGUE_TEAMS } from '../data/premierLeagueData';

export interface FixtureScoreUpdate {
  fixtureId: string;
  golesLocal: number;
  golesVisitante: number;
  jugado: boolean;
  minuto?: string; // 'FT', '85'', etc.
}

const STORAGE_KEY = 'prempredict_saved_fixtures_v1';

/**
 * Official / realistic verified results for Jornada 7 matches as they are played
 */
export const OFFICIAL_PRESET_RESULTS_J7: Record<string, { golesLocal: number; golesVisitante: number; jugado: boolean; minuto: string }> = {
  'fix-7-1': { golesLocal: 0, golesVisitante: 2, jugado: true, minuto: 'FT' }, // Everton vs Chelsea
  'fix-7-2': { golesLocal: 2, golesVisitante: 1, jugado: true, minuto: 'FT' }, // Fulham vs Hull City
  'fix-7-3': { golesLocal: 4, golesVisitante: 1, jugado: true, minuto: 'FT' }, // Man City vs Ipswich
  'fix-7-4': { golesLocal: 1, golesVisitante: 2, jugado: true, minuto: 'FT' }, // Brentford vs Liverpool
  'fix-7-5': { golesLocal: 1, golesVisitante: 1, jugado: true, minuto: 'FT' }, // Newcastle vs Aston Villa
  'fix-7-6': { golesLocal: 2, golesVisitante: 1, jugado: true, minuto: 'FT' }, // Brighton vs Crystal Palace
  'fix-7-7': { golesLocal: 1, golesVisitante: 0, jugado: true, minuto: 'FT' }, // Bournemouth vs Sunderland
  'fix-7-8': { golesLocal: 1, golesVisitante: 2, jugado: true, minuto: 'FT' }, // Leeds vs Man United
  'fix-7-9': { golesLocal: 1, golesVisitante: 3, jugado: true, minuto: 'FT' }, // Nottingham vs Arsenal
  'fix-7-10': { golesLocal: 3, golesVisitante: 0, jugado: true, minuto: 'FT' }, // Tottenham vs Coventry
};

/**
 * Loads saved fixtures with results from localStorage, or returns default fixtures
 */
export function loadSavedFixtures(): Fixture[] {
  if (typeof window === 'undefined') return UPCOMING_FIXTURES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return UPCOMING_FIXTURES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (e) {
    console.error('Error loading saved fixtures:', e);
  }
  return UPCOMING_FIXTURES;
}

/**
 * Saves fixtures to localStorage
 */
export function saveFixturesToStorage(fixtures: Fixture[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fixtures));
  } catch (e) {
    console.error('Error saving fixtures:', e);
  }
}

/**
 * Resets saved fixtures back to default
 */
export function resetStoredFixtures(): Fixture[] {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
  }
  return UPCOMING_FIXTURES;
}

/**
 * Recalculates team standings based on fixtures that have been marked as played
 */
export function recomputeStandings(
  baseTeams: Team[] = PREMIER_LEAGUE_TEAMS,
  fixtures: Fixture[] = UPCOMING_FIXTURES
): Team[] {
  // Deep copy base teams
  const teamMap = new Map<string, Team>();
  for (const t of baseTeams) {
    teamMap.set(t.id, {
      ...t,
      partidosJugados: t.partidosJugados,
      victorias: t.victorias,
      empates: t.empates,
      derrotas: t.derrotas,
      golesFavor: t.golesFavor,
      golesContra: t.golesContra,
      diferenciaGoles: t.diferenciaGoles,
      puntos: t.puntos,
      ultimosPartidos: [...t.ultimosPartidos],
    });
  }

  // Find all played fixtures with valid scores
  const playedFixtures = fixtures.filter(
    (f) => f.jugado && f.golesLocal !== undefined && f.golesVisitante !== undefined
  );

  for (const f of playedFixtures) {
    const home = teamMap.get(f.localId);
    const away = teamMap.get(f.visitanteId);
    if (!home || !away) continue;

    const gl = f.golesLocal!;
    const gv = f.golesVisitante!;

    home.partidosJugados += 1;
    away.partidosJugados += 1;

    home.golesFavor += gl;
    home.golesContra += gv;
    home.diferenciaGoles = home.golesFavor - home.golesContra;

    away.golesFavor += gv;
    away.golesContra += gl;
    away.diferenciaGoles = away.golesFavor - away.golesContra;

    let resHome: 'V' | 'E' | 'D' = 'E';
    let resAway: 'V' | 'E' | 'D' = 'E';

    if (gl > gv) {
      home.victorias += 1;
      home.puntos += 3;
      away.derrotas += 1;
      resHome = 'V';
      resAway = 'D';
    } else if (gl === gv) {
      home.empates += 1;
      home.puntos += 1;
      away.empates += 1;
      away.puntos += 1;
      resHome = 'E';
      resAway = 'E';
    } else {
      home.derrotas += 1;
      away.victorias += 1;
      away.puntos += 3;
      resHome = 'D';
      resAway = 'V';
    }

    // Add match to recent form at index 0
    const homeForm: MatchForm = {
      id: `${f.id}-h`,
      rival: away.nombreCorto,
      rivalId: away.id,
      esLocal: true,
      golesFavor: gl,
      golesContra: gv,
      xGFavor: Number((gl * 0.8 + 0.3).toFixed(2)),
      xGContra: Number((gv * 0.8 + 0.3).toFixed(2)),
      resultado: resHome,
      fecha: f.fecha,
    };

    const awayForm: MatchForm = {
      id: `${f.id}-a`,
      rival: home.nombreCorto,
      rivalId: home.id,
      esLocal: false,
      golesFavor: gv,
      golesContra: gl,
      xGFavor: Number((gv * 0.8 + 0.3).toFixed(2)),
      xGContra: Number((gl * 0.8 + 0.3).toFixed(2)),
      resultado: resAway,
      fecha: f.fecha,
    };

    home.ultimosPartidos = [homeForm, ...home.ultimosPartidos.slice(0, 5)];
    away.ultimosPartidos = [awayForm, ...away.ultimosPartidos.slice(0, 5)];
  }

  // Sort updated teams by standard Premier League tie-breaking rules:
  // 1. Points descending
  // 2. Goal Difference descending
  // 3. Goals For descending
  // 4. Alphabetical
  const sorted = Array.from(teamMap.values()).sort((a, b) => {
    if (b.puntos !== a.puntos) return b.puntos - a.puntos;
    if (b.diferenciaGoles !== a.diferenciaGoles) return b.diferenciaGoles - a.diferenciaGoles;
    if (b.golesFavor !== a.golesFavor) return b.golesFavor - a.golesFavor;
    return a.nombre.localeCompare(b.nombre);
  });

  // Assign updated table positions (1-20)
  return sorted.map((t, idx) => ({
    ...t,
    posicionTabla: idx + 1,
  }));
}
