# Plano — Interclasse Técnico 2026: grupos de futsal e classificação

## Arquitetura

Manter React + Vite, identidade visual escolar azul-marinho/ciano, Supabase como armazenamento compartilhado e funções serverless Vercel. O painel administrativo continua protegido pela senha única validada no servidor; a chave Supabase `service_role` fica somente no servidor.

A agenda atual continua permitindo cadastrar confrontos manualmente. No futsal, a pessoa responsável escolhe em qual de três grupos cada equipe participa (Grupo 01, Grupo 02 ou Grupo 03); uma equipe não pode ocupar dois grupos. As classificações de futsal são separadas por grupo, computadas somente entre equipes do mesmo grupo. Os jogos e placares continuam sendo cadastrados na agenda manual existente. O vôlei não usa grupos e conserva uma classificação única por modalidade.

Regras preservadas: futsal — vitória 3 pontos, empate 1 ponto para cada equipe e derrota 0; desempate por vitórias, saldo de gols, gols marcados e confronto direto. Vôlei — melhor de três sets, registro dos pontos de cada set, vitória 3 pontos e derrota 0; desempate por vitórias, saldo de sets, saldo de pontos dos sets e confronto direto.

A página pública `/publico` continua sem login, somente para consulta, com jogos do dia, busca, placares e classificações. Para futsal, mostrar grupos e tabelas separadas; para vôlei, a tabela geral. A API pública pode retornar os IDs e nomes dos grupos e os IDs das equipes neles alocadas, além dos dados esportivos já permitidos; nunca retornar alunos, turmas ou elenco.

Persistir a lista `futsalGroups` junto à agenda dentro do JSONB `results` existente, sem nova migração. Backups JSON incluem as atribuições. Normalização filtra referências a equipes inexistentes, equipes de vôlei e duplicações. Dados antigos sem o campo recebem três grupos vazios.

## Organização do código

- `src/lib/groups.js`: grupos padrão, normalização, atribuição exclusiva de equipes e localização de grupo.
- `src/lib/storage.js`: estado vazio, normalização e backup, incluindo `futsalGroups`.
- `src/lib/cloudState.js`: sincronização da agenda e grupos no JSONB `results` preexistente.
- `src/lib/standings.js`: cálculo das tabelas por modalidade; a UI passa somente as equipes daquele grupo ao cálculo de futsal.
- `src/App.jsx`: atualização do estado compartilhado ao atribuir uma equipe a um grupo.
- `src/components/CompetitionPages.jsx`: controle de atribuição e três tabelas independentes de futsal; manter inalterada a tabela geral de vôlei.
- `src/components/PublicBoard.jsx` e `server/publicProjection.js`: divulgar grupos e classificações públicas somente com dados esportivos permitidos.
- `src/styles.css`: cartões/tabelas de grupo adaptáveis a celular e desktop.
- `test/groups.test.js`, `test/cloud-state.test.js` e `test/standings.test.js`: atribuição única, classificação isolada, compatibilidade da persistência e privacidade pública.

## Interface e linguagem visual

Reaproveitar o tema e a tipografia do sistema. Inspirar-se no cartaz fornecido para apresentar “Grupo 01”, “Grupo 02” e “Grupo 03” em blocos claros, preservando o acabamento azul e ciano do painel. A edição fica dentro de Classificação: selecionar um grupo por equipe no futsal, ver as tabelas de cada grupo e, ao trocar para vôlei, continuar vendo a classificação única existente. A consulta pública apresenta os mesmos grupos sem controles de edição.
