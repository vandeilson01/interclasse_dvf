const SPORTS = new Set(['futsal', 'volei']);
const STATUSES = new Set(['scheduled', 'in_progress', 'completed']);

export function projectPublicState(row) {
  const teams = (Array.isArray(row?.teams) ? row.teams : []).flatMap((team) => {
    if (!team || typeof team.id !== 'string' || typeof team.name !== 'string' || !SPORTS.has(team.modality)) return [];
    return [{ id: team.id, name: team.name, modality: team.modality, color: typeof team.color === 'string' ? team.color : '#12b7e8' }];
  });
  const teamIds = new Set(teams.map((team) => team.id));
  const rawFixtures = Array.isArray(row?.results?.schedule) ? row.results.schedule : [];
  const fixtures = rawFixtures.flatMap((fixture) => {
    if (!fixture || typeof fixture.id !== 'string' || !SPORTS.has(fixture.modality)
      || !STATUSES.has(fixture.status) || !teamIds.has(fixture.team1Id) || !teamIds.has(fixture.team2Id)) return [];
    const result = {
      id: fixture.id,
      modality: fixture.modality,
      team1Id: fixture.team1Id,
      team2Id: fixture.team2Id,
      date: typeof fixture.date === 'string' ? fixture.date : '',
      time: typeof fixture.time === 'string' ? fixture.time : '',
      venue: typeof fixture.venue === 'string' ? fixture.venue : '',
      status: fixture.status,
      score1: Number.isFinite(Number(fixture.score1)) && fixture.score1 !== null ? Number(fixture.score1) : null,
      score2: Number.isFinite(Number(fixture.score2)) && fixture.score2 !== null ? Number(fixture.score2) : null,
      sets: [],
    };
    if (fixture.modality === 'volei' && Array.isArray(fixture.sets)) {
      result.sets = fixture.sets.slice(0, 3).flatMap((set) => {
        if (!Number.isFinite(Number(set?.score1)) || !Number.isFinite(Number(set?.score2))) return [];
        return [{ score1: Number(set.score1), score2: Number(set.score2) }];
      });
    }
    return [result];
  });
  return { teams, fixtures };
}
