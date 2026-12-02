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
  const futsalTeamIds = new Set(teams.filter((team) => team.modality === 'futsal').map((team) => team.id));
  const assignedTeamIds = new Set();
  const rawGroups = Array.isArray(row?.results?.futsalGroups) ? row.results.futsalGroups : [];
  const futsalGroups = [1, 2, 3].map((number, index) => {
    const id = `futsal-group-${number}`;
    const source = rawGroups.find((group) => group?.id === id) || rawGroups[index] || {};
    const teamIds = (Array.isArray(source.teamIds) ? source.teamIds : []).filter((teamId) => {
      if (typeof teamId !== 'string' || !futsalTeamIds.has(teamId) || assignedTeamIds.has(teamId)) return false;
      assignedTeamIds.add(teamId);
      return true;
    });
    return { id, name: `Grupo ${String(number).padStart(2, '0')}`, teamIds };
  });
  return { teams, fixtures, futsalGroups };
}
