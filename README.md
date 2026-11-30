# Interclasse Técnico 2026 — Centro Educa Mais Domingos Vieira Filho

Aplicação React + Vite para a interclasse de futsal e vôlei do CENTRO EDUCA MAIS DOMINGOS VIEIRA FILHO, em Paço do Lumiar - MA. O responsável cadastra os confrontos manualmente, informa agenda e placares, e o sistema calcula as classificações. A consulta pública ficará disponível em `/publico` depois de publicar a nova versão na Vercel.

## Modos de acesso

O painel de organização em `/` continua protegido pela senha única configurada em `INTERCLASSE_SHARED_PASSWORD`, validada no servidor. Pessoas que conhecem a senha podem cadastrar/editar alunos e equipes, montar confrontos, inserir resultados e importar/exportar JSON.

A página `/publico` não pede senha e permite consultar jogos do dia, pesquisa por equipe/local/data, placares e tabela por modalidade. Ela é somente leitura e a API pública retorna apenas dados esportivos (nome, modalidade e cor das equipes; data, horário, local e placares). Não retorna alunos, turmas ou elenco. Compartilhe o endereço `/publico` do domínio da Vercel somente depois de publicar esta versão.

## Como funciona a competição

- Os confrontos são criados manualmente pelo responsável em **Jogos e confrontos**, com duas equipes da mesma modalidade, data, horário e local/quadra opcional. Não há sorteio ou chave mata-mata na experiência atual.
- **Futsal:** registre os gols. Vitória vale 3 pontos, empate 1 ponto para cada equipe e derrota 0. A classificação desempata por pontos, vitórias, saldo de gols, gols marcados e confronto direto.
- **Vôlei:** partidas em melhor de três sets. Registre os pontos de cada set e o sistema mostra o total de sets vencidos; exemplo: Nemesis 2 × 0 Professores (15 × 10, 15 × 11). Vitória vale 3 pontos e derrota 0. A classificação desempata por pontos, vitórias, saldo de sets, pontos marcados nos sets e confronto direto.
- Cada placar concluído atualiza a classificação automaticamente. Agenda e tabela pública se atualizam em intervalos de 30 segundos.

## Dados existentes e Supabase

O Supabase guarda a linha compartilhada `interclasse_state`. Os cadastros existentes, contas antigas e dados de mata-mata são preservados, mas não alimentam a agenda nova. A nova lista de partidas é guardada dentro do JSONB existente `results.schedule`; não é necessária uma nova migração do banco.

A migração `supabase/migrations/20261018120000_shared_password_only_access.sql` já foi executada no projeto `interclasse`. Não a execute novamente nesse projeto.

O estado administrativo continua acessível apenas por `/api/state` depois da validação da sessão. O endpoint `/api/public` é GET somente leitura, usa credenciais server-side e projeta apenas dados esportivos. O browser não recebe a chave Supabase. Nunca use o prefixo `VITE_` nas variáveis secretas.

## Variáveis de ambiente da Vercel

Configure todas as variáveis no escopo server-side do projeto:

| Variável | Valor |
| --- | --- |
| `INTERCLASSE_SHARED_PASSWORD` | Senha forte compartilhada (mínimo recomendado de 24 caracteres) |
| `SUPABASE_URL` | URL do projeto Supabase `interclasse` |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave `service_role` do projeto, somente no servidor |

A chave `service_role` permite acesso administrativo ao banco. Nunca a coloque em JavaScript do navegador, GitHub, arquivos ZIP, capturas de tela ou mensagens públicas. `.env.example` contém somente placeholders.

## Executar, testar e compilar

Requer Node.js 20.19+ (ou 22.12+) e pnpm 11.

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm build
```

`pnpm dev` inicia o Vite, mas não executa as funções serverless da Vercel. Para testar APIs e persistência localmente, use `pnpm dlx vercel dev` com as variáveis server-side em um `.env.local` que não seja enviado ao Git.

## Publicar na Vercel

1. Importe o repositório `main` na Vercel ou envie o conteúdo do repositório para o GitHub e conecte-o.
2. Use o preset Vite, build `pnpm build` e diretório de saída `dist`.
3. Cadastre `INTERCLASSE_SHARED_PASSWORD`, `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` conforme a tabela acima.
4. A migração do projeto `interclasse` já está aplicada; não rode novamente.
5. Publique/republique. Depois, compartilhe o endereço do site com `/publico` para a tela pública; mantenha `/` apenas para a equipe com senha.

O desenvolvimento e o checkpoint do código não publicam automaticamente o aplicativo na Vercel. A publicação e o compartilhamento do endereço são feitos pelo responsável.

## Privacidade e importação

O cadastro de alunos é interno ao painel; não existe inscrição pública nesta versão. O endpoint público não divulga dados pessoais de estudantes. A importação JSON substitui o estado compartilhado completo; exporte um backup antes de importar qualquer arquivo de teste.
