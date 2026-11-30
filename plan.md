# Plano — Interclasse Técnico 2026: agenda, classificação e consulta pública

## Arquitetura aprovada

Manter React + Vite, identidade visual azul-marinho/ciano, Supabase como armazenamento compartilhado e funções serverless Vercel. O painel administrativo continua protegido pela senha única verificada em `api/session.js`; a sessão permanece assinada e privada. A chave Supabase `service_role` continua somente no servidor.

Substituir o uso corrente do mata-mata por jogos agendados manualmente. Cada partida terá modalidade, duas equipes, data, horário, local/quadra opcional, estado e resultado. O painel permite criar, editar e remover confrontos e lançar/editar resultados. Manter o legado `competitions`/draws para compatibilidade de dados já guardados, mas as páginas de gestão passam a usar a nova lista de partidas. Não apagar alunos, equipes ou chaves antigas existentes.

A classificação é calculada a partir dos jogos concluídos. Futsal: vitória 3 pontos, empate 1 para cada equipe e derrota 0; desempate por vitórias, saldo de gols, gols marcados e confronto direto. Vôlei: partidas em melhor de três sets, com registro do placar de cada set (como 15–10 e 15–11) e resumo de sets vencidos; vitória 3 pontos e derrota 0; desempate por vitórias, saldo de sets, saldo de pontos dos sets e confronto direto. Os critérios seguem a confirmação do usuário e ficam visíveis na tabela.

Criar uma página pública somente leitura em `/publico`, sem login, com modalidades, lista pesquisável de jogos/resultados, destaque de confrontos da data local atual e tabela de classificação. A página só exibirá nomes de equipe e dados esportivos; nunca nomes de alunos, turmas ou elenco. Criar `api/public.js` como endpoint GET sem sessão que lê o registro via Supabase server-side e retorna somente equipes (id/nome/modalidade/cor) e jogos/placares. Manter a API administrativa existente autenticada. A página atualiza os dados periodicamente e dá mensagem clara de falha/ausência de jogos.

Para evitar migração do banco e preservar os campos existentes, armazenar a nova agenda no JSONB `results.schedule` dentro da linha `interclasse_state`. `src/lib/cloudState.js` serializa e reconstitui esse campo junto aos resultados antigos. Backups JSON passam a incluir `fixtures`. `src/lib/storage.js` normaliza ausências como lista vazia.

## Organização do código

- `src/lib/storage.js`: estado vazio, normalização e formato de backup com `fixtures`.
- `src/lib/cloudState.js`: sincronização dos dados novos sem quebrar draws/resultados antigos.
- `src/lib/standings.js`: validação de resultados e cálculo determinístico das tabelas de futsal/vôlei.
- `src/App.jsx`: painel administrativo para agenda, resultados e classificação, preservando cadastro de alunos/equipes.
- `src/components/FixtureForm.jsx` e `src/components/ScoreEntry.jsx`: edição de partida e placar (incluindo sets de vôlei).
- `src/components/PublicBoard.jsx`: página pública responsiva, pesquisa/modalidade, jogos do dia e classificação.
- `src/main.jsx`/`AuthGate.jsx`: encaminhar `/publico` à leitura pública sem inicializar nem contornar o login do painel.
- `api/public.js`: GET público de dados estritamente esportivos, servidor Supabase, sem acesso a alunos.
- `public/manus-routes.json`: declarar `/` e `/publico`.
- `test/standings.test.js`, testes da nuvem e API: regras, persistência e projeção pública.

## Estado Supabase existente

As contas individuais antigas, alunos, equipes e resultados continuam preservados. A migração `20261018120000_shared_password_only_access.sql` já foi executada no projeto `interclasse`. A nova agenda fica dentro do JSONB já existente `results`, por isso não requer migração adicional. `api/public.js` precisa usar as mesmas variáveis server-side existentes da Vercel e jamais expor chave ao bundle.

## Interface e desenho

Reutilizar a interface escolar existente, responsiva. No painel, navegação clara entre início, alunos, equipes, jogos/agenda e classificação; o responsável seleciona as equipes e data/hora ao criar o confronto. No vôlei, formulário registra ponto de cada set e mostra os sets vencidos (exemplo informado: Nemesis 2 × 0 Professores; sets 15 × 10 e 15 × 11). Na página pública, apresentação limpa tipo placar/boletim escolar, com cabeçalho da escola, controles de modalidade, campo de pesquisa, seção “Jogos de hoje”, resultados e classificação. Sem edição ou exposição de elenco na rota pública.
