# Entregas

- [x] **Cadastro de alunos** — Permitir cadastro, edição, consulta e exclusão de alunos participantes; registrar nome, turma, modalidades e, quando informado, curso técnico.
- [x] **Equipes por modalidade** — Permitir cadastrar e organizar equipes por modalidade, vinculando alunos aos respectivos times.
- [x] **Competições separadas** — Manter equipes e jogos de vôlei e futsal organizados separadamente.
- [x] **Acesso administrativo** — Proteger o painel com senha compartilhada conferida no servidor e sessão assinada; manter o Supabase service role exclusivamente no servidor.
- [x] **Persistência e proteção dos dados atuais** — Continuar armazenando estado compartilhado no Postgres/Supabase por API autenticada, mantendo cadastros e legado; não tornar dados de alunos públicos.
- [ ] **Confrontos manuais e agenda** — Permitir ao responsável criar, editar e remover cada confronto escolhendo duas equipes da mesma modalidade e informando data, horário e local/quadra opcional. Jogos futuros, em andamento e concluídos devem aparecer em ordem de agenda; nenhuma chave ou confronto deve ser sorteado automaticamente.
- [ ] **Placar de futsal e pontuação** — Registrar e editar gols por equipe, aceitar empate na fase de classificação e recalcular a tabela automaticamente: vitória 3 pontos, empate 1 ponto por equipe e derrota 0; desempatar por vitórias, saldo de gols, gols marcados e confronto direto.
- [ ] **Placar de vôlei por sets** — Registrar placar de cada set (até três sets, melhor de três) e exibir sets vencidos como resultado da partida; exemplo do usuário: Nemesis 2 × 0 Professores, sets 15 × 10 e 15 × 11. Calcular classificação com vitória 3 pontos e derrota 0; desempatar por vitórias, saldo de sets, saldo de pontos dos sets e confronto direto.
- [ ] **Tabela de classificação** — Exibir, por modalidade, posição, equipe, partidas, vitórias, empates (futsal), derrotas, pontos e indicadores usados nos desempates; recalcular após cada resultado e em alterações de jogos.
- [ ] **Página pública única** — Disponibilizar `/publico` sem senha, somente para consulta; oferecer filtro de modalidade e pesquisa por equipe, mostrar jogos/placares e confrontos da data local atual, além das classificações. Atualizar dados sem recarregar a página. Nunca expor nomes, turmas ou elencos de estudantes nessa página/API.
- [ ] **Compatibilidade e backup** — Incluir agenda/resultados em importação/exportação JSON e sincronização Supabase sem apagar ou reformatar os dados já existentes; a rota pública retorna somente campos esportivos necessários.
- [ ] **Interface responsiva** — Preservar a identidade Centro Educa Mais Domingos Vieira Filho, Paço do Lumiar - MA; garantir uso em celular e desktop tanto no painel quanto na consulta pública.
- [ ] **Documentação e publicação do código** — Atualizar README com a rota pública, regras, formato de placares/agenda e passos de publicação Vercel; não publicar o sistema por conta do usuário.

**Estado existente preservado:** usuários antigos, cadastros e sorteios/placares armazenados permanecem no Supabase. O formato mata-mata deixa de ser a experiência corrente; não remover registros legados durante a transição.
