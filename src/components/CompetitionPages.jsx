import React, { useMemo, useState } from 'react';
import { CalendarDays, Clock3, Footprints, MapPin, Pencil, Plus, Search, Trash2, Trophy, Volleyball } from 'lucide-react';
import { buildStandings, formatFixtureScore, sortFixtures } from '../lib/standings.js';
import { FUTSAL_GROUPS, getFutsalGroupForTeam } from '../lib/groups.js';

const SPORT_LABEL = { futsal: 'Futsal', volei: 'Vôlei' };
const todayLocal = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const formatDate = (date) => {
  if (!date) return 'Data não informada';
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${date}T12:00:00Z`));
};
const SportIcon = ({ sport, size = 15 }) => sport === 'futsal' ? <Footprints size={size} /> : <Volleyball size={size} />;

export function FixturesPage({ sport, setSport, teams, fixtures, groups = [], onAdd, onEdit, onDelete, onStart, onScore }) {
  const [search, setSearch] = useState('');
  const teamById = useMemo(() => new Map(teams.map((team) => [team.id, team])), [teams]);
  const filtered = sortFixtures(fixtures.filter((fixture) => {
    if (fixture.modality !== sport) return false;
    const query = search.trim().toLocaleLowerCase('pt-BR');
    if (!query) return true;
    return [teamById.get(fixture.team1Id)?.name, teamById.get(fixture.team2Id)?.name, fixture.venue, fixture.date]
      .filter(Boolean).join(' ').toLocaleLowerCase('pt-BR').includes(query);
  }));
  return <>
    <div className="page-heading"><div><div className="eyebrow"><span /> AGENDA DA COMPETIÇÃO</div><h1>Jogos e confrontos</h1><p>Cadastre os jogos manualmente e lance os resultados para atualizar a classificação.</p></div><button className="button button-primary" onClick={onAdd}><Plus size={16} />Novo confronto</button></div>
    <div className="teams-toolbar"><div className="sport-tabs" role="tablist" aria-label="Modalidade"><button role="tab" aria-selected={sport === 'futsal'} className={sport === 'futsal' ? 'selected' : ''} onClick={() => setSport('futsal')}><Footprints size={15} />Futsal</button><button role="tab" aria-selected={sport === 'volei'} className={sport === 'volei' ? 'selected' : ''} onClick={() => setSport('volei')}><Volleyball size={15} />Vôlei</button></div><label className="fixture-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar equipe, data ou local" /></label><span className="toolbar-count"><b>{filtered.length}</b> jogo(s)</span></div>
    <section className="fixture-list" aria-label={`Jogos de ${SPORT_LABEL[sport]}`}>
      {filtered.length ? filtered.map((fixture) => {
        const first = teamById.get(fixture.team1Id);
        const second = teamById.get(fixture.team2Id);
        const firstGroup = fixture.modality === 'futsal' ? getFutsalGroupForTeam(groups, fixture.team1Id) : null;
        const fixtureGroup = firstGroup?.id === getFutsalGroupForTeam(groups, fixture.team2Id)?.id ? firstGroup : null;
        const completed = fixture.status === 'completed';
        const inProgress = fixture.status === 'in_progress';
        return <article className={`fixture-card ${completed ? 'fixture-completed' : ''}`} key={fixture.id}>
          <div className="fixture-date"><CalendarDays size={15} /><strong>{formatDate(fixture.date)}</strong>{fixture.time && <span><Clock3 size={13} />{fixture.time}</span>}</div>
          <div className="fixture-sport"><SportIcon sport={sport} />{SPORT_LABEL[sport]}{fixtureGroup && <span className="fixture-group-badge">{fixtureGroup.name}</span>}{fixture.venue && <span className="fixture-venue"><MapPin size={12} />{fixture.venue}</span>}</div>
          <div className="fixture-matchup"><span className="fixture-team" style={{ '--team-color': first?.color || '#e8edf2' }}>{first?.name || 'Equipe removida'}</span><strong className="fixture-result">{formatFixtureScore(fixture)}</strong><span className="fixture-team" style={{ '--team-color': second?.color || '#e8edf2' }}>{second?.name || 'Equipe removida'}</span></div>
          <div className="fixture-actions"><span className={`fixture-status ${completed ? 'done' : inProgress ? 'live' : 'scheduled'}`}>{completed ? 'Finalizado' : inProgress ? 'Em andamento' : 'Agendado'}</span>{!completed && !inProgress && <button className="button button-quiet fixture-score-button" onClick={() => onStart(fixture)}>Iniciar jogo</button>}<button className="button button-quiet fixture-score-button" onClick={() => onScore(fixture)}>{completed ? 'Editar placar' : inProgress ? 'Finalizar jogo' : 'Lançar placar'}</button><button className="icon-button" aria-label="Editar confronto" onClick={() => onEdit(fixture)}><Pencil size={15} /></button><button className="icon-button delete-icon" aria-label="Excluir confronto" onClick={() => onDelete(fixture)}><Trash2 size={15} /></button></div>
        </article>;
      }) : <div className="fixture-empty"><CalendarDays size={25} /><strong>Nenhum confronto encontrado</strong><span>{search ? 'Tente outra busca.' : 'Cadastre o primeiro jogo desta modalidade.'}</span></div>}
    </section>
  </>;
}

export function ClassificationPage({ sport, setSport, teams, fixtures, groups = [], onAssignGroup }) {
  const volleyballRows = sport === 'volei' ? buildStandings(teams, fixtures, sport) : [];
  const futsalTeams = teams.filter((team) => team.modality === 'futsal').sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const visibleGroups = groups.length ? groups : FUTSAL_GROUPS.map((group) => ({ ...group, teamIds: [] }));
  return <>
    <div className="page-heading"><div><div className="eyebrow"><span /> PONTUAÇÃO DO CAMPEONATO</div><h1>Classificação</h1><p>{sport === 'futsal' ? 'Distribua as equipes em três grupos e acompanhe uma tabela independente para cada grupo.' : 'Classificação geral do vôlei: vitória 3 pontos · derrota 0 · desempate por saldo de sets e pontos.'}</p></div><div className="sport-tabs" role="tablist" aria-label="Modalidade"><button role="tab" aria-selected={sport === 'futsal'} className={sport === 'futsal' ? 'selected' : ''} onClick={() => setSport('futsal')}><Footprints size={15} />Futsal</button><button role="tab" aria-selected={sport === 'volei'} className={sport === 'volei' ? 'selected' : ''} onClick={() => setSport('volei')}><Volleyball size={15} />Vôlei</button></div></div>
    {sport === 'futsal' ? <>
      <section className="panel group-assignment-panel"><div className="results-heading"><div><div className="eyebrow"><span /> FASE DE GRUPOS · FUTSAL</div><h2>Escolha quem fica em cada grupo</h2></div><span className="results-count">{futsalTeams.length} equipe(s)</span></div>
        {futsalTeams.length ? <div className="group-assignment-list">{futsalTeams.map((team) => {
          const assigned = getFutsalGroupForTeam(visibleGroups, team.id);
          return <label className="group-assignment-row" key={team.id}><span className="group-team-name"><i style={{ background: team.color || '#12b7e8' }} />{team.name}</span><select aria-label={`Grupo da equipe ${team.name}`} value={assigned?.id || ''} onChange={(event) => onAssignGroup?.(team.id, event.target.value)}><option value="">Sem grupo</option>{FUTSAL_GROUPS.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}</select></label>;
        })}</div> : <div className="fixture-empty"><Trophy size={22} /><strong>Sem equipes de futsal cadastradas</strong><span>Cadastre as equipes antes de montar os grupos.</span></div>}
        <div className="group-assignment-note">Cada equipe pode participar de apenas um grupo. Os jogos continuam sendo cadastrados manualmente na agenda.</div>
      </section>
      <div className="futsal-group-grid">{visibleGroups.map((group) => {
        const groupTeams = futsalTeams.filter((team) => group.teamIds.includes(team.id));
        const rows = buildStandings(groupTeams, fixtures, 'futsal');
        return <section className="panel group-standing-panel" key={group.id}><div className="results-heading"><div><div className="eyebrow"><span /> TABELA DE PONTOS</div><h2>{group.name}</h2></div><span className="results-count"><Trophy size={14} />{groupTeams.length} equipe(s)</span></div>
          {rows.length ? <div className="table-scroll"><table className="data-table group-standing-table"><thead><tr><th>#</th><th>EQUIPE</th><th>J</th><th>V</th><th>E</th><th>D</th><th>GP</th><th>GC</th><th>SG</th><th>PTS</th></tr></thead><tbody>{rows.map((row) => <tr key={row.teamId}><td><span className={`standing-position ${row.position === 1 ? 'leader' : ''}`}>{row.position}</span></td><td><span className="standing-team"><i style={{ background: row.color }} />{row.teamName}</span></td><td>{row.played}</td><td>{row.wins}</td><td>{row.draws}</td><td>{row.losses}</td><td>{row.scored}</td><td>{row.conceded}</td><td>{row.difference > 0 ? `+${row.difference}` : row.difference}</td><td><strong className="standing-points">{row.points}</strong></td></tr>)}</tbody></table></div> : <div className="fixture-empty group-empty"><Trophy size={20} /><strong>{groupTeams.length ? 'Aguardando os primeiros resultados' : 'Ainda sem equipes neste grupo'}</strong><span>{groupTeams.length ? 'Os pontos serão calculados quando os jogos forem concluídos.' : 'Atribua equipes usando os seletores acima.'}</span></div>}
          <div className="standing-legend">Vitória: 3 · empate: 1 ponto para cada equipe · derrota: 0. Desempate por vitórias, saldo de gols, gols marcados e confronto direto.</div>
        </section>;
      })}</div>
    </> : <section className="panel standing-panel"><div className="results-heading"><div><div className="eyebrow"><span /> TABELA OFICIAL · GERAL</div><h2>Vôlei</h2></div><span className="results-count"><Trophy size={14} />{volleyballRows.length} equipe(s)</span></div>
      {volleyballRows.length ? <div className="table-scroll"><table className="data-table standings-table"><thead><tr><th>#</th><th>EQUIPE</th><th>J</th><th>V</th><th>D</th><th>SETS</th><th>SALDO</th><th>PONTOS SETS</th><th>PTS</th></tr></thead><tbody>{volleyballRows.map((row) => <tr key={row.teamId}><td><span className={`standing-position ${row.position === 1 ? 'leader' : ''}`}>{row.position}</span></td><td><span className="standing-team"><i style={{ background: row.color }} />{row.teamName}</span></td><td>{row.played}</td><td>{row.wins}</td><td>{row.losses}</td><td>{row.setsWon}–{row.setsLost}</td><td>{row.setDifference > 0 ? `+${row.setDifference}` : row.setDifference}</td><td>{row.setPointsWon}–{row.setPointsLost}</td><td><strong className="standing-points">{row.points}</strong></td></tr>)}</tbody></table></div> : <div className="fixture-empty"><Trophy size={25} /><strong>Sem equipes de vôlei cadastradas</strong><span>Cadastre equipes para formar a classificação.</span></div>}
      <div className="standing-legend">Vôlei: classificação geral, sem grupos. Vitória: 3 pontos · derrota: 0; desempate por vitórias, saldo de sets, saldo de pontos dos sets e confronto direto.</div>
    </section>}
  </>;
}

export function FixtureForm({ initial, currentSport, teams, onSave, onCancel }) {
  const [modality, setModality] = useState(initial?.modality || currentSport);
  const [team1Id, setTeam1Id] = useState(initial?.team1Id || '');
  const [team2Id, setTeam2Id] = useState(initial?.team2Id || '');
  const [date, setDate] = useState(initial?.date || todayLocal());
  const [time, setTime] = useState(initial?.time || '');
  const [venue, setVenue] = useState(initial?.venue || '');
  const [error, setError] = useState('');
  const eligible = teams.filter((team) => team.modality === modality);
  function submit(event) {
    event.preventDefault();
    if (!team1Id || !team2Id || team1Id === team2Id) { setError('Selecione duas equipes diferentes.'); return; }
    if (!date) { setError('Informe a data do confronto.'); return; }
    const participantsChanged = Boolean(initial && (initial.team1Id !== team1Id || initial.team2Id !== team2Id));
    onSave({ id: initial?.id || `fixture-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, modality, team1Id, team2Id, date, time, venue: venue.trim(), status: participantsChanged ? 'scheduled' : (initial?.status || 'scheduled'), score1: participantsChanged ? null : (initial?.score1 ?? null), score2: participantsChanged ? null : (initial?.score2 ?? null), sets: participantsChanged ? [] : (initial?.sets || []) });
  }
  return <form className="form-body" onSubmit={submit}>
    <label className="form-label">Modalidade<select value={modality} onChange={(event) => { setModality(event.target.value); setTeam1Id(''); setTeam2Id(''); }} disabled={Boolean(initial)}><option value="futsal">Futsal</option><option value="volei">Vôlei</option></select></label>
    <label className="form-label">Equipe 1<select value={team1Id} onChange={(event) => setTeam1Id(event.target.value)} required><option value="">Selecione uma equipe</option>{eligible.map((team) => <option value={team.id} key={team.id}>{team.name}</option>)}</select></label>
    <label className="form-label">Equipe 2<select value={team2Id} onChange={(event) => setTeam2Id(event.target.value)} required><option value="">Selecione uma equipe</option>{eligible.filter((team) => team.id !== team1Id).map((team) => <option value={team.id} key={team.id}>{team.name}</option>)}</select></label>
    <div className="fixture-form-row"><label className="form-label">Data<input type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></label><label className="form-label">Horário<input type="time" value={time} onChange={(event) => setTime(event.target.value)} /></label></div>
    <label className="form-label">Local / quadra (opcional)<input maxLength={80} value={venue} onChange={(event) => setVenue(event.target.value)} placeholder="Ex.: Quadra principal" /></label>
    {error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancelar</button><button type="submit" className="button button-primary">Salvar confronto</button></div>
  </form>;
}

export function FixtureScoreForm({ fixture, teams, onSave, onCancel }) {
  const team1 = teams.find((team) => team.id === fixture.team1Id);
  const team2 = teams.find((team) => team.id === fixture.team2Id);
  const [score1, setScore1] = useState(fixture.score1 ?? '');
  const [score2, setScore2] = useState(fixture.score2 ?? '');
  const [sets, setSets] = useState(() => [0, 1, 2].map((index) => fixture.sets?.[index] || { score1: '', score2: '' }));
  const [error, setError] = useState('');
  function updateSet(index, side, value) {
    setSets((current) => current.map((set, setIndex) => setIndex === index ? { ...set, [side]: value } : set));
  }
  function submit(event) {
    event.preventDefault();
    if (fixture.modality === 'futsal') {
      if (score1 === '' || score2 === '') { setError('Preencha os gols das duas equipes.'); return; }
      onSave({ score1, score2 });
      return;
    }
    const filled = sets.filter((set) => set.score1 !== '' && set.score2 !== '');
    if (sets.some((set) => (set.score1 === '') !== (set.score2 === ''))) { setError('Preencha os pontos dos dois lados em cada set iniciado.'); return; }
    onSave({ sets: filled });
  }
  return <form className="form-body" onSubmit={(event) => { event.preventDefault(); setError(''); try { submit(event); } catch (caught) { setError(caught.message); } }}>
    <div className="score-entry-title"><strong>{team1?.name || 'Equipe 1'}</strong><span>×</span><strong>{team2?.name || 'Equipe 2'}</strong></div>
    {fixture.modality === 'futsal' ? <div className="fixture-score-grid"><label className="score-input"><span>Gols · {team1?.name}</span><input type="number" min="0" step="1" value={score1} onChange={(event) => setScore1(event.target.value)} required /></label><span className="score-colon">×</span><label className="score-input"><span>Gols · {team2?.name}</span><input type="number" min="0" step="1" value={score2} onChange={(event) => setScore2(event.target.value)} required /></label></div> : <div className="volleyball-sets">{sets.map((set, index) => <div className="volleyball-set-row" key={index}><span>Set {index + 1}</span><input aria-label={`Pontos ${team1?.name} no set ${index + 1}`} type="number" min="0" step="1" placeholder="0" value={set.score1} onChange={(event) => updateSet(index, 'score1', event.target.value)} /><b>×</b><input aria-label={`Pontos ${team2?.name} no set ${index + 1}`} type="number" min="0" step="1" placeholder="0" value={set.score2} onChange={(event) => updateSet(index, 'score2', event.target.value)} /></div>)}<small>Melhor de três sets; preencha o terceiro somente se necessário.</small></div>}
    {error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancelar</button><button type="submit" className="button button-primary">Salvar placar</button></div>
  </form>;
}
