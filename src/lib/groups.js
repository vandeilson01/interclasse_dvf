export const FUTSAL_GROUPS = Object.freeze([
  { id: 'futsal-group-1', name: 'Grupo 01' },
  { id: 'futsal-group-2', name: 'Grupo 02' },
  { id: 'futsal-group-3', name: 'Grupo 03' },
]);

export function emptyFutsalGroups() {
  return FUTSAL_GROUPS.map((group) => ({ ...group, teamIds: [] }));
}

export function normalizeFutsalGroups(value, teams = []) {
  const input = Array.isArray(value) ? value : [];
  const eligibleTeams = new Set(teams.filter((team) => team?.modality === 'futsal').map((team) => team.id));
  const assigned = new Set();

  return FUTSAL_GROUPS.map((group, index) => {
    const source = input.find((item) => item?.id === group.id) || input[index] || {};
    const teamIds = [];
    for (const teamId of Array.isArray(source.teamIds) ? source.teamIds : []) {
      if (typeof teamId !== 'string' || !eligibleTeams.has(teamId) || assigned.has(teamId)) continue;
      assigned.add(teamId);
      teamIds.push(teamId);
    }
    return { ...group, teamIds };
  });
}

export function assignFutsalTeamToGroup(groups, teamId, groupId) {
  const current = Array.isArray(groups) ? groups : emptyFutsalGroups();
  if (groupId && !FUTSAL_GROUPS.some((group) => group.id === groupId)) {
    throw new Error('Selecione um grupo de futsal válido.');
  }
  const next = current.map((group) => ({
    ...group,
    teamIds: (Array.isArray(group.teamIds) ? group.teamIds : []).filter((id) => id !== teamId),
  }));
  if (groupId) {
    const target = next.find((group) => group.id === groupId);
    if (!target) throw new Error('A lista de grupos de futsal está inválida.');
    target.teamIds.push(teamId);
  }
  return next;
}

export function getFutsalGroupForTeam(groups, teamId) {
  return (Array.isArray(groups) ? groups : []).find((group) => group.teamIds?.includes(teamId)) || null;
}
