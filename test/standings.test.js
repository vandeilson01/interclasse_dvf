import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStandings, recordFixtureResult, validateFixtureInput } from '../src/lib/standings.js';
import { projectPublicState } from '../server/publicProjection.js';

const teams = [
  { id: 'n', name: 'Nemesis', modality: 'volei', studentIds: ['private-1'] },
  { id: 'p', name: 'Professores', modality: 'volei', studentIds: ['private-2'] },
  { id: 'a', name: 'Azul', modality: 'futsal', studentIds: ['private-3'] },
  { id: 'b', name: 'Branco', modality: 'futsal', studentIds: ['private-4'] },
  { id: 'c', name: 'Cinza', modality: 'futsal', studentIds: ['private-5'] },
];

function scheduled(id, modality, team1Id, team2Id, overrides = {}) {
  return { id, modality, team1Id, team2Id, date: '2026-11-30', time: '10:00', status: 'scheduled', score1: null, score2: null, sets: [], ...overrides };
}

test('registra e classifica vôlei por sets, com o exemplo informado', () => {
  const initial = scheduled('v1', 'volei', 'n', 'p');
  const result = recordFixtureResult([initial], 'v1', { sets: [{ score1: 15, score2: 10 }, { score1: 15, score2: 11 }] }, 'volei');
  assert.equal(result[0].score1, 2);
  assert.equal(result[0].score2, 0);
  assert.equal(result[0].status, 'completed');
  const table = buildStandings(teams, result, 'volei');
  assert.deepEqual(table.slice(0, 2).map((row) => [row.teamName, row.points, row.setDifference, row.setPointDifference]), [
    ['Nemesis', 3, 2, 9],
    ['Professores', 0, -2, -9],
  ]);
});

test('futsal atribui 3 pontos por vitória e 1 por empate, desempata por critérios estatísticos', () => {
  const fixtures = [
    scheduled('f1', 'futsal', 'a', 'b', { status: 'completed', score1: 2, score2: 0 }),
    scheduled('f2', 'futsal', 'c', 'a', { status: 'completed', score1: 1, score2: 1 }),
  ];
  const table = buildStandings(teams, fixtures, 'futsal');
  assert.deepEqual(table.map(({ teamName, points, wins, draws, difference }) => ({ teamName, points, wins, draws, difference })), [
    { teamName: 'Azul', points: 4, wins: 1, draws: 1, difference: 2 },
    { teamName: 'Cinza', points: 1, wins: 0, draws: 1, difference: 0 },
    { teamName: 'Branco', points: 0, wins: 0, draws: 0, difference: -2 },
  ]);
});

test('confrontos são obrigados a usar duas equipes existentes da mesma modalidade', () => {
  const fixture = scheduled('f3', 'futsal', 'a', 'b');
  assert.doesNotThrow(() => validateFixtureInput(fixture, teams));
  assert.throws(() => validateFixtureInput({ ...fixture, team2Id: 'n' }, teams), /modalidade escolhida/);
  assert.throws(() => validateFixtureInput({ ...fixture, team2Id: 'a' }, teams), /diferentes/);
});

test('vôlei rejeita set empatado ou placar impossível no melhor de três', () => {
  const fixture = scheduled('v2', 'volei', 'n', 'p');
  assert.throws(() => recordFixtureResult([fixture], 'v2', { sets: [{ score1: 15, score2: 15 }, { score1: 15, score2: 10 }] }, 'volei'), /diferentes/);
  assert.throws(() => recordFixtureResult([fixture], 'v2', { sets: [{ score1: 15, score2: 10 }, { score1: 15, score2: 11 }, { score1: 15, score2: 12 }] }, 'volei'), /dois sets/);
});

test('projeção pública inclui apenas nomes e dados de jogos, sem alunos ou elenco', () => {
  const row = {
    teams,
    students: [{ id: 'private-1', name: 'Nome confidencial', classroom: '3º ano' }],
    draws: { secret: true },
    results: {
      schedule: [scheduled('safe', 'volei', 'n', 'p', { venue: 'Quadra', sets: [{ score1: 15, score2: 10 }, { score1: 15, score2: 11 }] })],
      futsalGroups: [
        { id: 'futsal-group-1', teamIds: ['a', 'v'] },
        { id: 'futsal-group-2', teamIds: ['a'] },
      ],
    },
  };
  const result = projectPublicState(row);
  assert.deepEqual(Object.keys(result).sort(), ['fixtures', 'futsalGroups', 'teams']);
  assert.deepEqual(Object.keys(result.teams[0]).sort(), ['color', 'id', 'modality', 'name']);
  assert.equal(result.teams.some((team) => 'studentIds' in team), false);
  assert.equal(JSON.stringify(result).includes('Nome confidencial'), false);
  assert.equal(result.fixtures.length, 1);
  assert.deepEqual(result.futsalGroups[0], { id: 'futsal-group-1', name: 'Grupo 01', teamIds: ['a'] });
  assert.deepEqual(result.futsalGroups[1], { id: 'futsal-group-2', name: 'Grupo 02', teamIds: [] });
  assert.equal(result.futsalGroups.length, 3);
  assert.equal(JSON.stringify(result).includes('secret'), false);
});
