import { Team, Player } from '../data/premierLeagueData';

export interface SimulationParameters {
  homeAdvantageWeight: number; // 0.8 - 1.5 (default 1.25)
  recencyDecayFactor: number; // 0.5 - 0.95 (default 0.82)
  fatigueHome: number; // -10% to +5% (default 0)
  fatigueAway: number; // -10% to +5% (default 0)
  tacticalTempo: 'controlado' | 'equilibrado' | 'frenetico'; // tempo
  monteCarloIterations: number; // e.g. 10000
}

export interface ScoreProbability {
  homeGoals: number;
  awayGoals: number;
  probability: number; // 0 - 100%
}

export interface ActiveReplacement {
  absentPlayerId: string;
  absentPlayerName: string;
  absentPosition: 'GK' | 'DF' | 'MF' | 'FW';
  absentRating: number;
  absentMinutes: number;
  replacementPlayerId?: string;
  replacementPlayerName?: string;
  replacementRating?: number;
  mitigationPercent: number;
  isSub21Replacement?: boolean;
}

export interface SquadRosterImpactResult {
  attackPenalty: number;
  defensePenalty: number;
  activeReplacements: ActiveReplacement[];
  depthRating: number;
}

export interface PredictionResult {
  homeWinProb: number; // %
  drawProb: number; // %
  awayWinProb: number; // %
  expectedGoalsHome: number; // lambda
  expectedGoalsAway: number; // mu
  totalExpectedGoals: number;
  mostProbableScores: ScoreProbability[];
  scoreGrid: number[][]; // 6x6 matrix of [homeGoals][awayGoals]
  overUnder: {
    over15: number;
    under15: number;
    over25: number;
    under25: number;
    over35: number;
    under35: number;
  };
  bothTeamsToScore: {
    yes: number;
    no: number;
  };
  cleanSheetHome: number;
  cleanSheetAway: number;
  fairOdds: {
    home: number;
    draw: number;
    away: number;
  };
  keyFactors: {
    title: string;
    description: string;
    impact: 'home' | 'away' | 'neutral';
  }[];
  lineupImpact: {
    homeAttackPenalty: number; // % loss
    homeDefensePenalty: number;
    awayAttackPenalty: number;
    awayDefensePenalty: number;
    homeReplacements: ActiveReplacement[];
    awayReplacements: ActiveReplacement[];
    homeDepthScore: number;
    awayDepthScore: number;
  };
  formWeightedEloHome: number;
  formWeightedEloAway: number;
}

// Factorial helper
function factorial(n: number): number {
  if (n <= 1) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

// Poisson probability P(k; lambda) = (lambda^k * e^-lambda) / k!
function poissonProb(k: number, lambda: number): number {
  if (lambda <= 0) return k === 0 ? 1 : 0;
  return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
}

// Dixon-Coles tau adjustment parameter for low scoring matches (0-0, 1-0, 0-1, 1-1)
function dixonColesTau(x: number, y: number, lambda: number, mu: number, rho: number = -0.11): number {
  if (x === 0 && y === 0) return 1 - lambda * mu * rho;
  if (x === 0 && y === 1) return 1 + lambda * rho;
  if (x === 1 && y === 0) return 1 + mu * rho;
  if (x === 1 && y === 1) return 1 - rho;
  return 1;
}

/**
 * Calculates weighted team rating based on squad minutes, absences, and bench replacements
 */
export function calculateSquadRosterImpact(
  team: Team,
  playerOverrides?: Record<string, 'disponible' | 'duda' | 'baja'>
): SquadRosterImpactResult {
  let netAttackPenalty = 0;
  let netDefensePenalty = 0;

  const activeReplacements: ActiveReplacement[] = [];
  const assignedReplacementIds = new Set<string>();

  // Bench depth rating: average rating of reserve players
  const bench = team.plantilla.filter((p) => p.minutosPromedio < 55);
  const depthRating = bench.length > 0
    ? Math.round(bench.reduce((acc, p) => acc + p.rating, 0) / bench.length)
    : 74;

  for (const player of team.plantilla) {
    const estado = playerOverrides?.[player.id] ?? player.estado;
    if (estado === 'baja' || estado === 'duda') {
      // Ponderación dinámica basada en minutos promedio acumulados y rating de desempeño
      const minutesRatio = Math.min(1.25, Math.max(0.2, (player.minutosPromedio || 45) / 90));
      const ratingWeight = Math.pow((player.rating || 75) / 80, 1.3);
      const importanceFactor = minutesRatio * ratingWeight;

      const severity = estado === 'baja' ? 1.0 : 0.45;
      const baseAtkLoss = player.impactoOfensivo * importanceFactor * severity;
      const baseDefLoss = player.impactoDefensivo * importanceFactor * severity;

      // Depth chart substitution: find highest rated available backup in the same tactical line
      // Prioritize senior squad first; if depleted, check Sub-21 youth alternatives
      const seniorCandidates = team.plantilla
        .filter((p) => {
          if (p.id === player.id) return false;
          if (p.posicion !== player.posicion) return false;
          if (assignedReplacementIds.has(p.id)) return false;
          const candEstado = playerOverrides?.[p.id] ?? p.estado;
          return candEstado === 'disponible';
        })
        .sort((a, b) => b.rating - a.rating);

      const u21Candidates = (team.plantillaSub21 || [])
        .filter((p) => {
          if (p.id === player.id) return false;
          if (p.posicion !== player.posicion) return false;
          if (assignedReplacementIds.has(p.id)) return false;
          const candEstado = playerOverrides?.[p.id] ?? p.estado;
          return candEstado === 'disponible';
        })
        .sort((a, b) => b.rating - a.rating);

      const replacement = seniorCandidates[0] || u21Candidates[0];
      const isSub21Replacement = !seniorCandidates[0] && Boolean(u21Candidates[0]);
      let mitigation = 0;

      if (replacement) {
        assignedReplacementIds.add(replacement.id);
        // Mitigation factor: senior reserve mitigates up to 60%, Sub-21 mitigates up to 45%
        const maxMit = isSub21Replacement ? 0.45 : 0.60;
        mitigation = Math.min(maxMit, Math.max(0.12, (replacement.rating / 95) * maxMit));
        activeReplacements.push({
          absentPlayerId: player.id,
          absentPlayerName: player.nombre,
          absentPosition: player.posicion,
          absentRating: player.rating,
          absentMinutes: player.minutosPromedio,
          replacementPlayerId: replacement.id,
          replacementPlayerName: isSub21Replacement ? `${replacement.nombre} (Sub-21)` : replacement.nombre,
          replacementRating: replacement.rating,
          mitigationPercent: Math.round(mitigation * 100),
          isSub21Replacement,
        });
      } else {
        activeReplacements.push({
          absentPlayerId: player.id,
          absentPlayerName: player.nombre,
          absentPosition: player.posicion,
          absentRating: player.rating,
          absentMinutes: player.minutosPromedio,
          mitigationPercent: 0,
        });
      }

      netAttackPenalty += baseAtkLoss * (1 - mitigation);
      netDefensePenalty += baseDefLoss * (1 - mitigation);
    }
  }

  // Cap penalties so team stays realistic
  return {
    attackPenalty: Math.min(netAttackPenalty, 45),
    defensePenalty: Math.min(netDefensePenalty, 45),
    activeReplacements,
    depthRating,
  };
}

/**
 * Calculates exponential decay form weighted rating
 */
export function calculateDecayedFormWeight(team: Team, decay: number = 0.82): { weightedAttack: number; weightedDefense: number } {
  let totalWeight = 0;
  let weightedGoalsScored = 0;
  let weightedGoalsConceded = 0;

  const matches = team.ultimosPartidos;
  for (let i = 0; i < matches.length; i++) {
    // index 0 is most recent
    const weight = Math.pow(decay, i);
    totalWeight += weight;
    weightedGoalsScored += matches[i].golesFavor * weight;
    weightedGoalsConceded += matches[i].golesContra * weight;
  }

  if (totalWeight === 0) {
    return { weightedAttack: team.golesFavor / (team.partidosJugados || 1), weightedDefense: team.golesContra / (team.partidosJugados || 1) };
  }

  return {
    weightedAttack: weightedGoalsScored / totalWeight,
    weightedDefense: weightedGoalsConceded / totalWeight,
  };
}

/**
 * Main ML & Monte Carlo Simulation Function
 */
export function runMatchSimulation(
  homeTeam: Team,
  awayTeam: Team,
  params: Partial<SimulationParameters> = {},
  homePlayerOverrides?: Record<string, 'disponible' | 'duda' | 'baja'>,
  awayPlayerOverrides?: Record<string, 'disponible' | 'duda' | 'baja'>
): PredictionResult {
  const options: SimulationParameters = {
    homeAdvantageWeight: params.homeAdvantageWeight ?? homeTeam.factorLocalia ?? 1.25,
    recencyDecayFactor: params.recencyDecayFactor ?? 0.82,
    fatigueHome: params.fatigueHome ?? 0,
    fatigueAway: params.fatigueAway ?? 0,
    tacticalTempo: params.tacticalTempo ?? 'equilibrado',
    monteCarloIterations: params.monteCarloIterations ?? 10000,
  };

  // 1. Lineup impact
  const homeImpact = calculateSquadRosterImpact(homeTeam, homePlayerOverrides);
  const awayImpact = calculateSquadRosterImpact(awayTeam, awayPlayerOverrides);

  // 2. Form with exponential decay
  const homeForm = calculateDecayedFormWeight(homeTeam, options.recencyDecayFactor);
  const awayForm = calculateDecayedFormWeight(awayTeam, options.recencyDecayFactor);

  // 3. Tempo multiplier
  let tempoMultiplier = 1.0;
  if (options.tacticalTempo === 'frenetico') tempoMultiplier = 1.15;
  if (options.tacticalTempo === 'controlado') tempoMultiplier = 0.88;

  // 4. Base Premier League averages
  const LEAGUE_AVG_HOME_GOALS = 1.48;
  const LEAGUE_AVG_AWAY_GOALS = 1.22;

  // 5. Effective ratings calculation
  // Elo differential influence
  const eloDiff = homeTeam.ratingElo - awayTeam.ratingElo;
  const eloExpHome = 1 / (1 + Math.pow(10, -eloDiff / 400));
  const eloAdjustmentHome = (eloExpHome - 0.5) * 0.85;

  // Adjusted Attack & Defense ratios
  const effectiveHomeAttack = (homeTeam.indiceAtaque / 80) * (1 - homeImpact.attackPenalty / 100) * (1 + options.fatigueHome / 100);
  const effectiveHomeDefense = (homeTeam.indiceDefensa / 80) * (1 - homeImpact.defensePenalty / 100) * (1 + options.fatigueHome / 100);

  const effectiveAwayAttack = (awayTeam.indiceAtaque / 80) * (1 - awayImpact.attackPenalty / 100) * (1 + options.fatigueAway / 100);
  const effectiveAwayDefense = (awayTeam.indiceDefensa / 80) * (1 - awayImpact.defensePenalty / 100) * (1 + options.fatigueAway / 100);

  // Blend with recent matchday performances (exponential decay weighting across previous dates)
  const homeFormAttackRatio = Math.max(0.3, homeForm.weightedAttack / LEAGUE_AVG_HOME_GOALS);
  const homeFormDefenseRatio = Math.max(0.3, homeForm.weightedDefense / LEAGUE_AVG_AWAY_GOALS);
  const awayFormAttackRatio = Math.max(0.3, awayForm.weightedAttack / LEAGUE_AVG_AWAY_GOALS);
  const awayFormDefenseRatio = Math.max(0.3, awayForm.weightedDefense / LEAGUE_AVG_HOME_GOALS);

  const blendedHomeAttack = effectiveHomeAttack * 0.80 + homeFormAttackRatio * 0.20;
  const blendedHomeDefense = effectiveHomeDefense * 0.80 + (1 / homeFormDefenseRatio) * 0.20;
  const blendedAwayAttack = effectiveAwayAttack * 0.80 + awayFormAttackRatio * 0.20;
  const blendedAwayDefense = effectiveAwayDefense * 0.80 + (1 / awayFormDefenseRatio) * 0.20;

  // Expected goals (Poisson Lambda and Mu)
  let lambdaHome =
    LEAGUE_AVG_HOME_GOALS *
    blendedHomeAttack *
    (1 / blendedAwayDefense) *
    options.homeAdvantageWeight *
    tempoMultiplier *
    (1 + eloAdjustmentHome * 0.4);

  let muAway =
    LEAGUE_AVG_AWAY_GOALS *
    blendedAwayAttack *
    (1 / blendedHomeDefense) *
    (1 / (options.homeAdvantageWeight * 0.9)) *
    tempoMultiplier *
    (1 - eloAdjustmentHome * 0.4);

  // Blend with xG averages
  lambdaHome = 0.65 * lambdaHome + 0.35 * (homeTeam.xGPromedio * 1.08 * (1 - homeImpact.attackPenalty / 100));
  muAway = 0.65 * muAway + 0.35 * (awayTeam.xGPromedio * 0.94 * (1 - awayImpact.attackPenalty / 100));

  // Ensure minimum logical bounds
  lambdaHome = Math.max(0.25, Math.min(4.8, lambdaHome));
  muAway = Math.max(0.20, Math.min(4.5, muAway));

  // 6. Generate 6x6 score probability matrix with Dixon-Coles adjustment
  const MAX_GOALS = 6;
  const scoreGrid: number[][] = Array.from({ length: MAX_GOALS }, () => Array(MAX_GOALS).fill(0));
  let totalGridProb = 0;

  for (let h = 0; h < MAX_GOALS; h++) {
    for (let a = 0; a < MAX_GOALS; a++) {
      const pHome = poissonProb(h, lambdaHome);
      const pAway = poissonProb(a, muAway);
      const tau = dixonColesTau(h, a, lambdaHome, muAway);
      const prob = pHome * pAway * tau;
      scoreGrid[h][a] = prob;
      totalGridProb += prob;
    }
  }

  // Normalize grid
  const allScores: ScoreProbability[] = [];
  for (let h = 0; h < MAX_GOALS; h++) {
    for (let a = 0; a < MAX_GOALS; a++) {
      scoreGrid[h][a] = (scoreGrid[h][a] / totalGridProb) * 100;
      allScores.push({
        homeGoals: h,
        awayGoals: a,
        probability: scoreGrid[h][a],
      });
    }
  }

  // Sort most probable scores
  allScores.sort((a, b) => b.probability - a.probability);
  const mostProbableScores = allScores.slice(0, 8);

  // 7. Monte Carlo Simulation Execution
  let homeWins = 0;
  let draws = 0;
  let awayWins = 0;
  let over15Count = 0;
  let over25Count = 0;
  let over35Count = 0;
  let bttsCount = 0;
  let homeCleanSheets = 0;
  let awayCleanSheets = 0;

  const N = options.monteCarloIterations;

  // Fast Poisson random sampler via Knuth algorithm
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

  for (let i = 0; i < N; i++) {
    const gh = samplePoisson(lambdaHome);
    const ga = samplePoisson(muAway);

    if (gh > ga) homeWins++;
    else if (gh === ga) draws++;
    else awayWins++;

    const totalGoals = gh + ga;
    if (totalGoals > 1.5) over15Count++;
    if (totalGoals > 2.5) over25Count++;
    if (totalGoals > 3.5) over35Count++;

    if (gh > 0 && ga > 0) bttsCount++;
    if (ga === 0) homeCleanSheets++;
    if (gh === 0) awayCleanSheets++;
  }

  const homeWinProb = Math.round((homeWins / N) * 1000) / 10;
  const drawProb = Math.round((draws / N) * 1000) / 10;
  const awayWinProb = Math.round((awayWins / N) * 1000) / 10;

  const over15 = Math.round((over15Count / N) * 1000) / 10;
  const over25 = Math.round((over25Count / N) * 1000) / 10;
  const over35 = Math.round((over35Count / N) * 1000) / 10;
  const bttsYes = Math.round((bttsCount / N) * 1000) / 10;
  const csHome = Math.round((homeCleanSheets / N) * 1000) / 10;
  const csAway = Math.round((awayCleanSheets / N) * 1000) / 10;

  // Implied fair decimal odds
  const fairOdds = {
    home: homeWinProb > 0 ? Number((100 / homeWinProb).toFixed(2)) : 99.0,
    draw: drawProb > 0 ? Number((100 / drawProb).toFixed(2)) : 99.0,
    away: awayWinProb > 0 ? Number((100 / awayWinProb).toFixed(2)) : 99.0,
  };

  // Determine key factors for Decision Support
  const keyFactors: PredictionResult['keyFactors'] = [];

  if (homeImpact.attackPenalty > 15) {
    keyFactors.push({
      title: 'Mermado ataque local',
      description: `Bajas sensibles reducen el potencial ofensivo de ${homeTeam.nombreCorto} en un ${homeImpact.attackPenalty.toFixed(0)}%.`,
      impact: 'away',
    });
  }

  if (awayImpact.defensePenalty > 15) {
    keyFactors.push({
      title: 'Vulnerabilidad defensiva visitante',
      description: `Ausencias en zaga o arco de ${awayTeam.nombreCorto} aumentan su riesgo de encajar en ${awayImpact.defensePenalty.toFixed(0)}%.`,
      impact: 'home',
    });
  }

  if (options.homeAdvantageWeight > 1.25) {
    keyFactors.push({
      title: `Efecto fortín en ${homeTeam.estadio}`,
      description: `${homeTeam.nombreCorto} mantiene un factor de localía elevado (${options.homeAdvantageWeight.toFixed(2)}x) impulsado por su afición.`,
      impact: 'home',
    });
  }

  if (homeTeam.xGPromedio > 2.0 && awayTeam.xGAPromedio > 1.4) {
    keyFactors.push({
      title: 'Diferencial de xG muy favorable al local',
      description: `${homeTeam.nombreCorto} genera ${homeTeam.xGPromedio} xG/partido contra una zaga visitante que concede ${awayTeam.xGAPromedio} xGA.`,
      impact: 'home',
    });
  }

  if (Math.abs(eloDiff) > 150) {
    const superior = eloDiff > 0 ? homeTeam : awayTeam;
    keyFactors.push({
      title: `Brecha de rating Elo (+${Math.abs(eloDiff)} pts)`,
      description: `${superior.nombreCorto} posee una jerarquía competitiva marcadamente superior en el ranking histórico ponderado.`,
      impact: eloDiff > 0 ? 'home' : 'away',
    });
  }

  return {
    homeWinProb,
    drawProb,
    awayWinProb,
    expectedGoalsHome: Number(lambdaHome.toFixed(2)),
    expectedGoalsAway: Number(muAway.toFixed(2)),
    totalExpectedGoals: Number((lambdaHome + muAway).toFixed(2)),
    mostProbableScores,
    scoreGrid,
    overUnder: {
      over15,
      under15: Number((100 - over15).toFixed(1)),
      over25,
      under25: Number((100 - over25).toFixed(1)),
      over35,
      under35: Number((100 - over35).toFixed(1)),
    },
    bothTeamsToScore: {
      yes: bttsYes,
      no: Number((100 - bttsYes).toFixed(1)),
    },
    cleanSheetHome: csHome,
    cleanSheetAway: csAway,
    fairOdds,
    keyFactors,
    lineupImpact: {
      homeAttackPenalty: homeImpact.attackPenalty,
      homeDefensePenalty: homeImpact.defensePenalty,
      awayAttackPenalty: awayImpact.attackPenalty,
      awayDefensePenalty: awayImpact.defensePenalty,
      homeReplacements: homeImpact.activeReplacements,
      awayReplacements: awayImpact.activeReplacements,
      homeDepthScore: homeImpact.depthRating,
      awayDepthScore: awayImpact.depthRating,
    },
    formWeightedEloHome: Math.round(homeTeam.ratingElo + (homeForm.weightedAttack - 1.4) * 40),
    formWeightedEloAway: Math.round(awayTeam.ratingElo + (awayForm.weightedAttack - 1.2) * 40),
  };
}
