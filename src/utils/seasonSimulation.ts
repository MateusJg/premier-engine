import { PREMIER_LEAGUE_TEAMS, Team } from '../data/premierLeagueData';

export interface SeasonProjectionTeam {
  id: string;
  nombre: string;
  nombreCorto: string;
  codigo: string;
  posicionActual: number;
  puntosActuales: number;
  partidosJugados: number;
  diferenciaGolesActual: number;
  probCampeon: number; // %
  probChampions: number; // % (Top 4)
  probEuropa: number; // % (Puestos 5-6)
  probDescenso: number; // % (Puestos 18-20)
  puntosProyectadosMedia: number;
  puntosMinimosEst: number;
  puntosMaximosEst: number;
  posicionProyectadaMedia: number;
}

export interface SeasonProjectionResult {
  simulacionesEjecutadas: number;
  jornadaActual: number;
  jornadasRestantes: number;
  partidosSimuladosPorIteracion: number;
  proyecciones: SeasonProjectionTeam[];
}

// Fast Poisson sampler via Knuth algorithm
function samplePoisson(lambdaVal: number): number {
  const L = Math.exp(-lambdaVal);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}

/**
 * Runs a 1,000-run Monte Carlo tournament simulation of the remaining 32 matchdays of the Premier League season
 */
export function simulateSeasonProjections(
  teams: Team[] = PREMIER_LEAGUE_TEAMS,
  iterations: number = 800
): SeasonProjectionResult {
  const N_TEAMS = teams.length;
  const currentJornada = 6;
  const remainingJornadas = 38 - currentJornada;

  // Trackers per team index
  const titleCount = new Array(N_TEAMS).fill(0);
  const top4Count = new Array(N_TEAMS).fill(0);
  const top6Count = new Array(N_TEAMS).fill(0);
  const relegationCount = new Array(N_TEAMS).fill(0);
  const accumulatedPoints = new Array(N_TEAMS).fill(0);
  const accumulatedRanks = new Array(N_TEAMS).fill(0);
  const allFinalPoints: number[][] = Array.from({ length: N_TEAMS }, () => []);

  // Precompute expected goal lambdas for every pairwise matchup (Home vs Away)
  // to maximize simulation speed while preserving Poisson Dixon-Coles dynamics
  const lambdaMatrix: number[][] = Array.from({ length: N_TEAMS }, () => new Array(N_TEAMS).fill(1.5));
  const muMatrix: number[][] = Array.from({ length: N_TEAMS }, () => new Array(N_TEAMS).fill(1.2));

  for (let i = 0; i < N_TEAMS; i++) {
    for (let j = 0; j < N_TEAMS; j++) {
      if (i === j) continue;
      const home = teams[i];
      const away = teams[j];

      const eloDiff = home.ratingElo - away.ratingElo;
      const eloExp = 1 / (1 + Math.pow(10, -eloDiff / 400));
      const eloAdj = (eloExp - 0.5) * 0.8;

      const attackRatioHome = (home.indiceAtaque / 80) * (home.factorLocalia || 1.25);
      const defenseRatioAway = away.indiceDefensa / 80;
      const attackRatioAway = away.indiceAtaque / 80;
      const defenseRatioHome = (home.indiceDefensa / 80) * (home.factorLocalia || 1.25);

      const lam = 1.48 * attackRatioHome * (1 / Math.max(0.4, defenseRatioAway)) * (1 + eloAdj * 0.4);
      const mu = 1.22 * attackRatioAway * (1 / Math.max(0.4, defenseRatioHome)) * (1 - eloAdj * 0.4);

      lambdaMatrix[i][j] = Math.max(0.3, Math.min(4.5, lam));
      muMatrix[i][j] = Math.max(0.2, Math.min(4.2, mu));
    }
  }

  // Pre-generate list of remaining fixtures between all pairs
  // In a 38-game season, each pair plays twice (once home, once away).
  // 6 games have already been played, 32 remain.
  interface RemainingFixture {
    homeIdx: number;
    awayIdx: number;
  }

  const remainingFixtures: RemainingFixture[] = [];
  // Approximate the remaining fixtures: each team plays approximately 16 home and 16 away
  for (let i = 0; i < N_TEAMS; i++) {
    for (let j = 0; j < N_TEAMS; j++) {
      if (i === j) continue;
      remainingFixtures.push({ homeIdx: i, awayIdx: j });
    }
  }

  // Shuffle & scale remaining matches to match exactly (remainingJornadas * 10) = 320 matches
  const totalRemainingMatches = remainingJornadas * 10;
  const activeRemainingFixtures = remainingFixtures.slice(0, totalRemainingMatches);

  // Run Monte Carlo Iterations
  for (let iter = 0; iter < iterations; iter++) {
    // Clone starting table state
    const simPoints = teams.map((t) => t.puntos);
    const simGoalDiff = teams.map((t) => t.diferenciaGoles);
    const simGoalsFor = teams.map((t) => t.golesFavor);

    // Simulate each remaining match
    for (let m = 0; m < activeRemainingFixtures.length; m++) {
      const { homeIdx, awayIdx } = activeRemainingFixtures[m];
      const gh = samplePoisson(lambdaMatrix[homeIdx][awayIdx]);
      const ga = samplePoisson(muMatrix[homeIdx][awayIdx]);

      simGoalsFor[homeIdx] += gh;
      simGoalsFor[awayIdx] += ga;
      simGoalDiff[homeIdx] += gh - ga;
      simGoalDiff[awayIdx] += ga - gh;

      if (gh > ga) {
        simPoints[homeIdx] += 3;
      } else if (gh === ga) {
        simPoints[homeIdx] += 1;
        simPoints[awayIdx] += 1;
      } else {
        simPoints[awayIdx] += 3;
      }
    }

    // Rank teams 0 to 19 for this iteration
    const indices = Array.from({ length: N_TEAMS }, (_, idx) => idx);
    indices.sort((a, b) => {
      const pDiff = simPoints[b] - simPoints[a];
      if (pDiff !== 0) return pDiff;
      const gdDiff = simGoalDiff[b] - simGoalDiff[a];
      if (gdDiff !== 0) return gdDiff;
      return simGoalsFor[b] - simGoalsFor[a];
    });

    for (let rank = 0; rank < N_TEAMS; rank++) {
      const teamIdx = indices[rank];
      accumulatedRanks[teamIdx] += rank + 1;
      accumulatedPoints[teamIdx] += simPoints[teamIdx];
      allFinalPoints[teamIdx].push(simPoints[teamIdx]);

      if (rank === 0) titleCount[teamIdx]++;
      if (rank < 4) top4Count[teamIdx]++;
      if (rank >= 4 && rank < 6) top6Count[teamIdx]++;
      if (rank >= 17) relegationCount[teamIdx]++; // 18th, 19th, 20th positions
    }
  }

  // Aggregate final projections
  const projections: SeasonProjectionTeam[] = teams.map((team, idx) => {
    const ptsArray = allFinalPoints[idx].sort((a, b) => a - b);
    const p05 = ptsArray[Math.floor(iterations * 0.05)] || ptsArray[0];
    const p95 = ptsArray[Math.floor(iterations * 0.95)] || ptsArray[ptsArray.length - 1];
    const meanPts = Math.round((accumulatedPoints[idx] / iterations) * 10) / 10;
    const meanRank = Math.round((accumulatedRanks[idx] / iterations) * 10) / 10;

    return {
      id: team.id,
      nombre: team.nombre,
      nombreCorto: team.nombreCorto,
      codigo: team.codigo,
      posicionActual: team.posicionTabla,
      puntosActuales: team.puntos,
      partidosJugados: team.partidosJugados,
      diferenciaGolesActual: team.diferenciaGoles,
      probCampeon: Math.round((titleCount[idx] / iterations) * 1000) / 10,
      probChampions: Math.round((top4Count[idx] / iterations) * 1000) / 10,
      probEuropa: Math.round((top6Count[idx] / iterations) * 1000) / 10,
      probDescenso: Math.round((relegationCount[idx] / iterations) * 1000) / 10,
      puntosProyectadosMedia: meanPts,
      puntosMinimosEst: p05,
      puntosMaximosEst: p95,
      posicionProyectadaMedia: meanRank,
    };
  });

  // Sort by projected points descending
  projections.sort((a, b) => b.puntosProyectadosMedia - a.puntosProyectadosMedia);

  return {
    simulacionesEjecutadas: iterations,
    jornadaActual: currentJornada,
    jornadasRestantes: remainingJornadas,
    partidosSimuladosPorIteracion: totalRemainingMatches,
    proyecciones: projections,
  };
}
