# Contexto do Projeto — WheRecipe (TCC / Evolução em Fases)

Você está trabalhando no **WheRecipe** (“o que eu faço com o que tenho aqui?”), uma aplicação web brasileira que sugere receitas a partir dos ingredientes que o usuário já tem em casa, reduzindo indecisão e desperdício doméstico de alimentos (ODS 12, meta 12.3).

## 1. Arquitetura e Repositórios
O projeto é dividido em dois repositórios independentes que se comunicam via API REST versionada (`/api/v1`):

- **Back-end (`WheRecipe-Backend`):** AdonisJS 7, TypeScript, Lucid ORM, VineJS, Auth com Access Tokens (expiração de 30 dias), Japa para testes (`node ace test`). Banco: PostgreSQL (Neon em produção / Render) e SQLite (`tmp/db.sqlite3`) no desenvolvimento local.
- **Front-end (`WheRecipe-Frontend`):** Next.js 16 (App Router + React Compiler), React 19, TypeScript, TanStack Query v5, Tailwind CSS 4 e `lucide-react`. Publicado na Vercel.
  - **Importante (Next.js 16):** antes de usar/alterar APIs do Next.js, consulte `node_modules/next/dist/docs/` conforme `AGENTS.md`.
  - **Ambiente local:** no back-end, `start/env.ts` só aplica fallbacks quando não há `.env` local (produção exige `APP_KEY` real). Localmente, rode `node ace serve --hmr` (porta 3333) e `npm.cmd run dev` no front (porta 3000, com `.env.local` apontando para `http://127.0.0.1:3333/api/v1`).

## 2. Estado Atual — Fase 1 (MVP) CONCLUÍDA
Já está implementado, testado e publicado:
- **Autenticação:** cadastro (`POST /auth/signup`), login (`POST /auth/login` com normalização de e-mail e rate limit), perfil (`GET /account/profile`) e logout com revogação (`POST /account/logout`).
- **Catálogo e domínio:** 85 ingredientes em 10 categorias, 3 famílias intercambiáveis (`leite`, `queijo`, `oleo` — temperos intencionalmente NÃO são família) e 33 receitas com tags `vegetariano` (24) e `vegano` (9) auditadas no `database/seeders/main_seeder.ts` (idempotente e em transação).
- **Despensa (`/despensa`):** CRUD autenticado (`/pantry`, `/pantry/items`, `/pantry/items/:ingredientId`, `/pantry/apply`), adição em 1 toque, chips rápidos de quantidade (`1 unidade`, `1 pacote`, `500 g`, `1/2 xícara`), busca insensível a acentos.
- **Match determinístico (`/cozinhar` + `POST /recipes/match`):** compatibilidade por ingredientes obrigatórios + cobertura por família, ordenado por completas → maior ratio → menos faltantes, com filtros rápidos (`Todas`, `Só completas`, `Até 20 min`, `Vegetariano`, `Vegano`).
- **Página da receita (`/receitas/[id]`):** layout em 2 colunas no desktop, status da despensa em cada ingrediente (inclusive cobertura por família), checklist de ingredientes e passos, botão “Manter tela acesa” (Wake Lock API) e fluxo “Fiz esta receita” com baixa assistida (nada é removido sem confirmação do usuário).
- **Prévia demonstrativa (`/semana`):** `WeekPlannerPage.tsx` com `DEMO_PLAN` estático (sem persistência ainda).
- **Testes automatizados:** 6 testes no Japa (`tests/unit/recipe_matcher.spec.ts` e `tests/functional/api_phase1.spec.ts`).

## 3. Regras Inegociáveis de Produto, Ética e UI
- **NÃO exibir valores nutricionais na interface ainda:** os campos existem no banco, mas foram gerados com apoio de IA e NÃO foram validados. Só podem aparecer na UI na **Fase 3**, após cálculo pela tabela **TACO** e validação com nutricionista.
- **Recomendação 100% determinística:** nunca usar IA/LLM no cálculo de compatibilidade de receitas.
- **Despensa sem atrito e sem surpresas:** nunca usar `"a gosto"` como quantidade na despensa; nenhum item deve ser removido automaticamente sem confirmação explícita do usuário.
- **Fora do escopo do projeto:** leitura de notas fiscais, entrada por voz/foto, integração com supermercados e app nativo.
- **Identidade visual oficial (tokens em `src/app/globals.css`) e WCAG 2.1 AA:**
  - Cores: Creme `#FFFBEB` (fundo), Branco `#FFFFFF` (cards/inputs), Índigo `#424874` (secundária, navegação ativa, blocos de assinatura com texto Creme `8,4:1`), Laranja `#F97316` (CTAs com texto Carvão `#292524` `5,4:1`, hover em Amarelo `#FACC15` `9,9:1` — **nunca** texto branco sobre laranja), Laranja texto `#C2410C` (`5,0:1` no Creme), Carvão `#292524` (textos), Pedra `#57534E` (apoio `7,4:1`), Verde `#15803D`/`#DCFCE7` (na despensa / completa), bordas neutras suaves `#E8DFD1`.
  - Tipografia: `Quicksand` (500/600/700) para títulos, nomes de receitas e botões; `Spline Sans` (400–700) para textos, listas, menus e formulários.
  - Logos oficiais em `public/brand/` (`BrandMark.tsx`). Não distorcer nem recolorir.

## 4. Roadmap das Próximas Fases

### Fase 2 — Planejamento e Validade (PRÓXIMO FOCO)
Objetivo de validação: aumentar uso contínuo e manter a despensa atualizada (meta: 1 em cada 3 usuários).
1. **Aviso de alimentos perto da validade:**
   - Adicionar campo opcional de data de validade (`expires_at`) em `pantry_items` (migration + validator + DTO).
   - Opcionalmente sugerir validade padrão por categoria/tipo de alimento no cadastro rápido (sem travar o fluxo de 1 toque).
   - Exibir badges claros na despensa (ex.: “Vence em 2 dias”, “Vencido”) e destacar/priorizar receitas em `/cozinhar` que aproveitam itens próximos do vencimento.
2. **Cardápio semanal salvo pelo usuário:**
   - Criar modelagem relacional e rotas autenticadas no back-end (ex.: `/api/v1/meal-plan`) para salvar receitas por dia da semana e refeição (`almoco`/`jantar`).
   - Evoluir `/semana` (`WeekPlannerPage.tsx`) removendo o `DEMO_PLAN` estático para permitir adicionar/trocar/remover receitas do cardápio real do usuário e incluir `/semana` na navegação (`AppNav.tsx`).

### Extensão de Inclusão Alimentar (feedback dos testes da Fase 1 — pode entrar no fim da Fase 2)
- Marcar ingredientes que contêm **glúten** e **lactose** no banco (`ingredients` + seeder) e expor filtros **Sem glúten** e **Sem lactose** em `/cozinhar` e `/receitas`.
- Revisar e ampliar gradualmente o acervo de receitas brasileiras do dia a dia.

### Fase 3 — Ciclo Completo (NÃO iniciar antes de fechar a Fase 2)
1. **Tabela nutricional validada:** cálculo a partir da tabela **TACO** (Unicamp) + revisão por nutricionista → só então liberar exibição na UI.
2. **Lista de compras automática real:** gerada a partir do cardápio semanal salvo, abatendo o que o usuário já tem na despensa.
3. **Recálculo de porções:** ajustar quantidades dos ingredientes na página da receita conforme o número de porções escolhido.

## 5. Como Trabalhar Nestas Entregas
- Implemente **uma funcionalidade por vez**, de forma incremental (migration + back-end + testes Japa → serviços/hooks + UI no front-end).
- Mantenha todas as migrations reversíveis, seeders idempotentes em transação e validação de entrada com VineJS.
- Ao concluir cada entrega, sempre valide:
  - Back-end: `npm run typecheck`, `npm run lint`, `npm test` e `npm run build`.
  - Front-end: `npm run lint`, `npx tsc --noEmit` e `npm run build`.
- Antes de escrever código para uma nova tarefa da Fase 2, proponha brevemente a modelagem de dados e o contrato da API para alinharmos.
