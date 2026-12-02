import test from 'node:test';
import assert from 'node:assert/strict';
import { assignFutsalTeamToGroup, emptyFutsalGroups, getFutsalGroupForTeam, normalizeFutsalGroups } from '../src/lib/groups.js';
import { buildStandings } from '../src/lib/standings.js';

const teams = [
  { id: 'a', name: 'Azul', modality: 'futsal' },
  { id: 'b', name: 'Branco', modality: 'futsal' },
  { id: 'c', name: 'Cinza', modality: 'futsal' },
  { id: 'v', name: 'Violeta', modality: 'volei' },
];

const fixture = (id, team1Id, team2Id, score1, score2) => ({
  id, modality: 'futsal', team1Id, team2Id, status: 'completed', score1, score2,
});

test('cria três grupos de futsal vazios como no modelo', () => {
  const groups = emptyFutsalGroups();
  assert.deepEqual(groups.map(({ name, teamIds }) => [name, teamIds]), [
    ['Grupo 01', []], ['Grupo 02', []], ['Grupo 03', []],
  ]);
});

test('normalização remove equipes inexistentes, de vôlei e atribuições duplicadas', () => {
  const groups = normalizeFutsalGroups([
    { id: 'futsal-group-1', teamIds: ['a', 'v', 'missing'] },
    { id: 'futsal-group-2', teamIds: ['a', 'b'] },
  ], teams);
  assert.deepEqual(groups.map((group) => group.teamIds), [['a'], ['b'], []]);
});

test('uma equipe só pode estar em um grupo e pode ser removida dos grupos', () => {
  const initial = emptyFutsalGroups();
  const group1 = assignFutsalTeamToGroup(initial, 'a', 'futsal-group-1');
  const moved = assignFutsalTeamToGroup(group1, 'a', 'futsal-group-3');
  assert.equal(getFutsalGroupForTeam(moved, 'a').id, 'futsal-group-3');
  assert.deepEqual(moved.map((group) => group.teamIds), [[], [], ['a']]);
  const removed = assignFutsalTeamToGroup(moved, 'a', '');
  assert.equal(getFutsalGroupForTeam(removed, 'a'), null);
  assert.throws(() => assignFutsalTeamToGroup(moved, 'a', 'unknown'), /grupo de futsal válido/);
});

test('classificação de um grupo ignora partidas de futsal entre equipes de grupos diferentes', () => {
  const rows = buildStandings(
    teams.filter((team) => ['a', 'b'].includes(team.id)),
    [fixture('same-group', 'a', 'b', 2, 0), fixture('other-group', 'a', 'c', 0, 5)],
    'futsal',
  );
  assert.deepEqual(rows.map((row) => [row.teamId, row.played, row.points]), [['a', 1, 3], ['b', 1, 0]]);
});
