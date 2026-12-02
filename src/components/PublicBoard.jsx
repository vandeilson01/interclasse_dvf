import React, { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, Clock3, Footprints, MapPin, Search, Trophy, Volleyball } from 'lucide-react';
import { buildStandings, formatFixtureScore, sortFixtures } from '../lib/standings.js';

const SPORT_LABEL = { futsal: 'Futsal', volei: 'Vôlei' };
const EMPTY_FUTSAL_GROUPS = [1, 2, 3].map((number) => ({
  id: `futsal-group-${number}`,
  name: `Grupo ${String(number).padStart(2, '0')}`,
  teamIds: [],
}));
const todayLocal = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const formatDate = (date) => date ? new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${date}T12:00:00Z`)) : 'Data a definir';
const SportIcon = ({ sport, size = 16 }) => sport === 'futsal' ? <Footprints size={size} /> : <Volleyball size={size} />;

export default function PublicBoard() {
  const [data, setData] = useState({ teams: [], fixtures: [], futsalGroups: EMPTY_FUTSAL_GROUPS });
  const [sport, setSport] = useState('futsal');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const today = todayLocal();

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (document.visibilityState === 'hidden') return;
      try {
        const response = await fetch('/api/public', { cache: 'no-store', credentials: 'omit' });
        const result = await response.json().catch(() => null);
        if (!result) throw new Error('Os jogos públicos ficam disponíveis após publicar a versão com a API da Vercel.');
        if (!response.ok) throw new Error(result.error || 'Não foi possível carregar os dados.');
        const publicData = result.data || {};
        if (active) {
          setData({
            teams: Array.isArray(publicData.teams) ? publicData.teams : [],
            fixtures: Array.isArray(publicData.fixtures) ? publicData.fixtures : [],
            futsalGroups: Array.isArray(publicData.futsalGroups) ? publicData.futsalGroups : EMPTY_FUTSAL_GROUPS,
          });
          setStatus('ready');
          setError('');
        }
      } catch (caught) {
        if (active) { setError(caught?.message || 'Falha de conexão.'); setStatus('error'); }
      }
    };
    load();
    const interval = window.setInterval(load, 30000);
    window.addEventListener('focus', load);
    return () => { active = false; window.clearInterval(interval); window.removeEventListener('focus', load); };
  }, []);

  const teamById = useMemo(() => new Map(data.teams.map((team) => [team.id, team])), [data.teams]);
  const groupByTeamId = useMemo(() => new Map(data.futsalGroups.flatMap((group) => group.teamIds.map((teamId) => [teamId, group]))), [data.futsalGroups]);
  const groupForFixture = (fixture) => {
    const firstGroup = groupByTeamId.get(fixture.team1Id);
    return firstGroup && firstGroup.id === groupByTeamId.get(fixture.team2Id)?.id ? firstGroup : null;
  };
  const fixturesForSport = data.fixtures.filter((fixture) => fixture.modality === sport);
  const todaysGames = sortFixtures(fixturesForSport.filter((fixture) => fixture.date === today));
  const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR');
  const searchableFixtures = sortFixtures(fixturesForSport.filter((fixture) => {
    if (!normalizedQuery) return true;
    const group = sport === 'futsal' ? groupForFixture(fixture)?.name : '';
    return [teamById.get(fixture.team1Id)?.name, teamById.get(fixture.team2Id)?.name, fixture.venue, fixture.date, formatDate(fixture.date), group]
      .filter(Boolean).join(' ').toLocaleLowerCase('pt-BR').includes(normalizedQuery);
  }));
  const volleyballStandings = sport === 'volei' ? buildStandings(data.teams, data.fixtures, 'volei') : [];
  const hasFutsalGroups = data.futsalGroups.some((group) => group.teamIds.length > 0);

  return <main className="public-page">
    <header className="public-header"><div className="public-brand"><img src="/logo-escola.png" alt="Logo Centro Educa Mais Domingos Vieira Filho" /><div><span>CENTRO EDUCA MAIS</span><strong>DOMINGOS VIEIRA FILHO</strong><small>PAÇO DO LUMIAR · MA</small></div></div><a className="public-admin-link" href="/">Acesso da organização</a></header>
    <section className="public-hero"><div className="public-hero-copy"><span className="public-overline"><i /> INTERCLASSE TÉCNICO · {new Date().getFullYear()}</span><h1>Jogos, placares<br /><em>e classificação.</em></h1><p>Consulte os confrontos do dia e acompanhe os resultados da interclasse.</p><span className="public-refresh"><Activity size={13} />Atualização automática a cada 30 segundos</span></div><div className="public-hero-mark"><Trophy size={45} /><span>ESPORTES<br />EM AÇÃO</span></div></section>

    <div className="public-controls"><div className="sport-tabs" role="tablist" aria-label="Modalidade"><button role="tab" aria-selected={sport === 'futsal'} className={sport === 'futsal' ? 'selected' : ''} onClick={() => setSport('futsal')}><Footprints size={15} />Futsal</button><button role="tab" aria-selected={sport === 'volei'} className={sport === 'volei' ? 'selected' : ''} onClick={() => setSport('volei')}><Volleyball size={15} />Vôlei</button></div><label className="public-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar equipe, jogo ou local" /></label></div>

    {status === 'loading' && <section className="public-state"><span className="auth-loading-spinner" /><strong>Carregando jogos e classificação…</strong></section>}
    {status === 'error' && <section className="public-state public-error"><strong>Não foi possível atualizar a tabela.</strong><span>{error}</span><button className="button button-primary" onClick={() => window.location.reload()}>Tentar novamente</button></section>}
    {status === 'ready' && <>
      <section className="public-section"><div className="public-section-heading"><div><span className="public-section-kicker"><CalendarDays size={14} /> ACOMPANHE AO VIVO</span><h2>Jogos de hoje <small>{formatDate(today)}</small></h2></div><span className="public-count">{todaysGames.length} confronto(s)</span></div>
        {todaysGames.length ? <div className="public-today-grid">{todaysGames.map((fixture) => <PublicFixtureCard key={fixture.id} fixture={fixture} first={teamById.get(fixture.team1Id)} second={teamById.get(fixture.team2Id)} group={sport === 'futsal' ? groupForFixture(fixture) : null} todayCard />)}</div> : <div className="public-empty"><CalendarDays size={21} /><strong>Nenhum confronto de {SPORT_LABEL[sport].toLowerCase()} marcado para hoje.</strong><span>Confira a programação completa e os próximos jogos abaixo.</span></div>}
      </section>

      <section className="public-section"><div className="public-section-heading"><div><span className="public-section-kicker"><Activity size={14} /> AGENDA COMPLETA</span><h2>Jogos e resultados</h2></div><span className="public-count">{searchableFixtures.length} jogo(s)</span></div>
        {searchableFixtures.length ? <div className="public-fixture-list">{searchableFixtures.map((fixture) => <PublicFixtureCard key={fixture.id} fixture={fixture} first={teamById.get(fixture.team1Id)} second={teamById.get(fixture.team2Id)} group={sport === 'futsal' ? groupForFixture(fixture) : null} />)}</div> : <div className="public-empty"><Search size={21} /><strong>{query ? 'Nenhum jogo encontrado para essa pesquisa.' : 'Ainda não há jogos cadastrados.'}</strong><span>{query ? 'Experimente outro nome de equipe ou local.' : 'Quando a organização cadastrar os confrontos, eles aparecerão aqui.'}</span></div>}
      </section>

      <section className="public-section"><div className="public-section-heading"><div><span className="public-section-kicker"><Trophy size={14} /> CLASSIFICAÇÃO</span><h2>{sport === 'futsal' ? 'Futsal · fase de grupos' : 'Vôlei · classificação geral'}</h2></div></div>
        {sport === 'futsal' ? (hasFutsalGroups ? <div className="public-group-grid">{data.futsalGroups.map((group) => {
          const groupTeams = data.teams.filter((team) => group.teamIds.includes(team.id) && team.modality === 'futsal');
          const rows = buildStandings(groupTeams, data.fixtures, 'futsal');
          return <section className="public-group-card" key={group.id}><div className="public-group-heading"><div><span>GRUPO</span><h3>{group.name}</h3></div><span>{groupTeams.length} equipe(s)</span></div>
            {rows.length ? <PublicStandingsTable rows={rows} sport="futsal" /> : <div className="public-empty compact"><strong>Ainda sem equipes neste grupo.</strong></div>}
          </section>;
        })}</div> : <div className="public-empty"><Trophy size={21} /><strong>Os grupos de futsal ainda não foram definidos.</strong><span>As tabelas aparecerão aqui quando a organização distribuir as equipes.</span></div>) : volleyballStandings.length ? <div className="public-standing-wrap"><PublicStandingsTable rows={volleyballStandings} sport="volei" /></div> : <div className="public-empty compact"><Trophy size={19} /><strong>A classificação aparecerá após o cadastro das equipes.</strong></div>}
      </section>
    </>}
    <footer className="public-footer"><img src="/logo-escola.png" alt="" /><span>INTERCLASSE TÉCNICO {new Date().getFullYear()} · CENTRO EDUCA MAIS DOMINGOS VIEIRA FILHO</span><small>Esporte, Gestão e Profissões em Ação</small></footer>
  </main>;
}

function PublicStandingsTable({ rows, sport }) {
  return <div className="public-standing-wrap"><table className="public-standing-table"><thead><tr><th>#</th><th>EQUIPE</th><th>J</th><th>V</th>{sport === 'futsal' && <th>E</th>}<th>D</th><th>{sport === 'futsal' ? 'SG' : 'SETS'}</th><th>PTS</th></tr></thead><tbody>{rows.map((row) => <tr key={row.teamId}><td><span className={`standing-position ${row.position === 1 ? 'leader' : ''}`}>{row.position}</span></td><td><span className="standing-team"><i style={{ background: row.color }} />{row.teamName}</span></td><td>{row.played}</td><td>{row.wins}</td>{sport === 'futsal' && <td>{row.draws}</td>}<td>{row.losses}</td><td>{sport === 'futsal' ? (row.difference > 0 ? `+${row.difference}` : row.difference) : `${row.setsWon}–${row.setsLost}`}</td><td><strong className="standing-points">{row.points}</strong></td></tr>)}</tbody></table></div>;
}

function PublicFixtureCard({ fixture, first, second, group, todayCard = false }) {
  return <article className={`public-game-card ${todayCard ? 'today-card' : ''}`}>
    <div className="public-game-top"><span className={`public-sport-tag ${fixture.modality}`}><SportIcon sport={fixture.modality} size={13} />{SPORT_LABEL[fixture.modality]}</span><div className="public-game-status">{group && <span className="public-group-tag">{group.name}</span>}<span className={`fixture-status ${fixture.status === 'completed' ? 'done' : fixture.status === 'in_progress' ? 'live' : 'scheduled'}`}>{fixture.status === 'completed' ? 'Finalizado' : fixture.status === 'in_progress' ? 'Em andamento' : 'Agendado'}</span></div></div>
    <div className="public-game-date"><CalendarDays size={13} />{formatDate(fixture.date)}{fixture.time && <><span>·</span><Clock3 size={13} />{fixture.time}</>}{fixture.venue && <><span>·</span><MapPin size={13} />{fixture.venue}</>}</div>
    <div className="public-game-matchup"><span className="public-team" style={{ '--team-color': first?.color || '#d9e2ea' }}>{first?.name || 'Equipe'}</span><div className="public-score-block"><strong>{fixture.status === 'completed' ? formatFixtureScore(fixture) : '×'}</strong>{fixture.status !== 'completed' && <small>VS</small>}</div><span className="public-team" style={{ '--team-color': second?.color || '#d9e2ea' }}>{second?.name || 'Equipe'}</span></div>
  </article>;
}
