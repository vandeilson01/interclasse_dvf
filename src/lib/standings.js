export const SPORTS = ['futsal', 'volei'];

export function validateFixtureInput(fixture, teams) {
  if (!SPORTS.includes(fixture.modality)) throw new Error('Selecione uma modalidade válida.');
  if (!fixture.team1Id || !fixture.team2Id || fixture.team1Id === fixture.team2Id) {
    throw new Error('Escolha duas equipes diferentes para o confronto.');
  }
  const team1 = teams.find((team) => team.id === fixture.team1Id);
  const team2 = teams.find((team) => team.id === fixture.team2Id);
  if (!team1 || !team2) throw new Error('Uma das equipes selecionadas não existe mais.');
  if (team1.modality !== fixture.modality || team2.modality !== fixture.modality) {
    throw new Error('As duas equipes precisam pertencer à modalidade escolhida.');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fixture.date) || Number.isNaN(Date.parse(`${fixture.date}T00:00:00`))) {
    throw new Error('Informe uma data válida para o confronto.');
  }
  if (fixture.time && !/^\d{2}:\d{2}$/.test(fixture.time)) throw new Error('Informe um horário válido.');
}

export function recordFixtureResult(fixtures, fixtureId, result, modality) {
  const fixture = fixtures.find((item) => item.id === fixtureId);
  if (!fixture) throw new Error('Confronto não encontrado.');
  if (fixture.modality !== modality) throw new Error('A modalidade do resultado não corresponde ao confronto.');

  let resultFields;
  if (modality === 'futsal') {
    const score1 = Number(result.score1);
    const score2 = Number(result.score2);
    if (!Number.isInteger(score1) || !Number.isInteger(score2) || score1 < 0 || score2 < 0) {
      throw new Error('Informe gols inteiros iguais ou maiores que zero.');
    }
    resultFields = { score1, score2, sets: [] };
  } else if (modality === 'volei') {
    if (!Array.isArray(result.sets) || result.sets.length < 2 || result.sets.length > 3) {
      throw new Error('Informe dois ou três sets completos para registrar o resultado do vôlei.');
    }
    const sets = result.sets.map((set) => ({ score1: Number(set.score1), score2: Number(set.score2) }));
    if (sets.some((set) => !Number.isInteger(set.score1) || !Number.isInteger(set.score2)
      || set.score1 < 0 || set.score2 < 0 || set.score1 === set.score2)) {
      throw new Error('Cada set precisa ter pontos inteiros diferentes para as duas equipes.');
    }
    const setsWon1 = sets.filter((set) => set.score1 > set.score2).length;
    const setsWon2 = sets.filter((set) => set.score2 > set.score1).length;
    if (Math.max(setsWon1, setsWon2) !== 2 || (sets.length === 2 && setsWon1 !== 2 && setsWon2 !== 2)) {
      throw new Error('No melhor de três, a partida termina quando uma equipe vence dois sets.');
    }
    resultFields = { score1: setsWon1, score2: setsWon2, sets };
  } else {
    throw new Error('Modalidade não reconhecida.');
  }

  return fixtures.map((item) => item.id === fixtureId
    ? { ...item, ...resultFields, status: 'completed', updatedAt: new Date().toISOString() }
    : item);
}

function emptyRow(team) {
  return {
    teamId: team.id,
    teamName: team.name,
    color: team.color || '#12b7e8',
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    points: 0,
    scored: 0,
    conceded: 0,
    difference: 0,
    setsWon: 0,
    setsLost: 0,
    setDifference: 0,
    setPointsWon: 0,
    setPointsLost: 0,
    setPointDifference: 0,
  };
}

function completed(fixture) {
  return fixture.status === 'completed'
    && fixture.score1 !== null && fixture.score1 !== undefined
    && fixture.score2 !== null && fixture.score2 !== undefined
    && Number.isFinite(Number(fixture.score1))
    && Number.isFinite(Number(fixture.score2));
}

function comparePrimary(a, b, modality) {
  const common = b.points - a.points || b.wins - a.wins;
  if (common) return common;
  if (modality === 'futsal') {
    return b.difference - a.difference || b.scored - a.scored;
  }
  return b.setDifference - a.setDifference || b.setPointsWon - a.setPointsWon;
}

export function buildStandings(teams, fixtures, modality) {
  const sportTeams = teams.filter((team) => team.modality === modality);
  const rows = new Map(sportTeams.map((team) => [team.id, emptyRow(team)]));
  const finished = fixtures.filter((fixture) => fixture.modality === modality && completed(fixture));

  for (const fixture of finished) {
    const first = rows.get(fixture.team1Id);
    const second = rows.get(fixture.team2Id);
    if (!first || !second) continue;
    first.played += 1;
    second.played += 1;

    if (modality === 'futsal') {
      first.scored += Number(fixture.score1);
      first.conceded += Number(fixture.score2);
      second.scored += Number(fixture.score2);
      second.conceded += Number(fixture.score1);
      if (fixture.score1 > fixture.score2) {
        first.wins += 1; first.points += 3; second.losses += 1;
      } else if (fixture.score1 < fixture.score2) {
        second.wins += 1; second.points += 3; first.losses += 1;
      } else {
        first.draws += 1; second.draws += 1; first.points += 1; second.points += 1;
      }
    } else {
      const sets = Array.isArray(fixture.sets) ? fixture.sets : [];
      const team1Sets = sets.filter((set) => Number(set.score1) > Number(set.score2)).length;
      const team2Sets = sets.filter((set) => Number(set.score2) > Number(set.score1)).length;
      first.setsWon += team1Sets;
      first.setsLost += team2Sets;
      second.setsWon += team2Sets;
      second.setsLost += team1Sets;
      for (const set of sets) {
        first.setPointsWon += Number(set.score1); first.setPointsLost += Number(set.score2);
        second.setPointsWon += Number(set.score2); second.setPointsLost += Number(set.score1);
      }
      if (team1Sets > team2Sets) {
        first.wins += 1; first.points += 3; second.losses += 1;
      } else {
        second.wins += 1; second.points += 3; first.losses += 1;
      }
    }
  }

  const standings = [...rows.values()];
  for (const row of standings) {
    row.difference = row.scored - row.conceded;
    row.setDifference = row.setsWon - row.setsLost;
    row.setPointDifference = row.setPointsWon - row.setPointsLost;
  }

  standings.sort((a, b) => comparePrimary(a, b, modality));
  for (let start = 0; start < standings.length;) {
    let end = start + 1;
    while (end < standings.length && comparePrimary(standings[start], standings[end], modality) === 0) end += 1;
    const tiedTeams = standings.slice(start, end);
    if (tiedTeams.length > 1) {
      const tiedIds = new Set(tiedTeams.map((row) => row.teamId));
      const direct = new Map(tiedTeams.map((row) => [row.teamId, { points: 0, scored: 0, conceded: 0, setsWon: 0, setsLost: 0, setPointsWon: 0, setPointsLost: 0 }]));
      for (const fixture of finished) {
        if (!tiedIds.has(fixture.team1Id) || !tiedIds.has(fixture.team2Id)) continue;
        const first = direct.get(fixture.team1Id);
        const second = direct.get(fixture.team2Id);
        if (modality === 'futsal') {
          first.scored += Number(fixture.score1); first.conceded += Number(fixture.score2);
          second.scored += Number(fixture.score2); second.conceded += Number(fixture.score1);
          if (fixture.score1 > fixture.score2) { first.points += 3; }
          else if (fixture.score2 > fixture.score1) { second.points += 3; }
          else { first.points += 1; second.points += 1; }
        } else {
          const sets = Array.isArray(fixture.sets) ? fixture.sets : [];
          const firstWins = sets.filter((set) => Number(set.score1) > Number(set.score2)).length;
          const secondWins = sets.filter((set) => Number(set.score2) > Number(set.score1)).length;
          first.setsWon += firstWins; first.setsLost += secondWins;
          second.setsWon += secondWins; second.setsLost += firstWins;
          for (const set of sets) {
            first.setPointsWon += Number(set.score1); first.setPointsLost += Number(set.score2);
            second.setPointsWon += Number(set.score2); second.setPointsLost += Number(set.score1);
          }
          if (firstWins > secondWins) first.points += 3;
          else second.points += 3;
        }
      }
      tiedTeams.sort((a, b) => {
        const first = direct.get(a.teamId);
        const second = direct.get(b.teamId);
        const headToHead = second.points - first.points;
        if (headToHead) return headToHead;
        if (modality === 'futsal') {
          const directDifference = (second.scored - second.conceded) - (first.scored - first.conceded);
          return directDifference || second.scored - first.scored || a.teamName.localeCompare(b.teamName, 'pt-BR');
        }
        const setDifference = (second.setsWon - second.setsLost) - (first.setsWon - first.setsLost);
        const pointDifference = (second.setPointsWon - second.setPointsLost) - (first.setPointsWon - first.setPointsLost);
        return setDifference || pointDifference || a.teamName.localeCompare(b.teamName, 'pt-BR');
      });
      standings.splice(start, tiedTeams.length, ...tiedTeams);
    }
    start = end;
  }
  return standings.map((row, index) => ({ ...row, position: index + 1 }));
}

export function sortFixtures(fixtures) {
  return [...fixtures].sort((a, b) => `${a.date || ''} ${a.time || '23:59'}`.localeCompare(`${b.date || ''} ${b.time || '23:59'}`));
}

export function formatFixtureScore(fixture) {
  if (fixture.status !== 'completed') return '—';
  if (fixture.modality === 'volei') {
    const setSummary = Array.isArray(fixture.sets)
      ? fixture.sets.map((set) => `${set.score1}–${set.score2}`).join(', ')
      : '';
    return `${fixture.score1}–${fixture.score2} sets${setSummary ? ` (${setSummary})` : ''}`;
  }
  return `${fixture.score1}–${fixture.score2}`;
}
