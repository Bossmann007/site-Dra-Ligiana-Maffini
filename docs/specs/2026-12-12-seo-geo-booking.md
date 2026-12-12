# SPEC: site da Dra. Ligiana, redesign mobile + marcação + SEO/GEO/AEO (rascunho v3, 2026-12-12)

Goal: mais pacientes chegando a "marcar consulta" pelo site e o site citado certo por Google e IAs, sem coletar dado de paciente.
Base: Bossmann007/site-Dra-Ligiana-Maffini @ c380650. Check atual: `npm run check:site` exit 0 (91 páginas, verify-dist OK).
Fontes: Research Desk; Security Reviewer (msg 9a815042); Product Design Lead (msg 226d4e6b); Turbo (msg ecf0f3ee, ~/OpenBot/Shared/ligiana-perf/baseline-2026-12-12.md); auditorias claude-seo e geo-seo-claude + marketingskills + OpenAEO; revisão do Scope Writer (msg f322ab99).

## Regras para todos os PRs
- ≤ 400 linhas por PR (conta `scripts/verify-dist.mjs`, hoje 453 linhas).
- Trava Dra.: qualquer texto ou dado novo (cópia, horários, geo, `isAcceptingNewPatients`, `alumniOf`, foto do og) só entra com aprovação da Dra. registrada no PR. Sem ela, o item fica fora do PR.
- O repo não tem runner de teste: todo check é assert sobre o HTML/JSON-LD do `dist/` dentro de `scripts/verify-dist.mjs`. Captura de tela é evidência manual, não check.
- Merge só com sim do Enzo; Security Reviewer e Change Reviewer no head exato.

## Decisões

| # | Decisão | Escolha | Fonte |
|---|---|---|---|
| D1 | Agenda online | WhatsApp. Site não coleta dado; Hub fica só no loopback | Enzo 2026-12-12 "manter whatsapp" |
| D2 | Destino de marcação | Um valor só em `src/data/site.ts` (`booking.kind`, `booking.url`) | Product Design Lead |
| D3 | Texto pré-preenchido do WhatsApp | DECIDIDO (Enzo 2026-12-12): todo link abre com "Olá! Vim pelo site e gostaria de agendar uma consulta." Sai o tema de saúde que o guia de primeira visita põe hoje (`first-visit.ts:44-50`; hoje com base de consentimento art. 11 I na política). | Security Reviewer; auditorias; Scope Writer |
| D4 | Idiomas indexáveis en/de/it | DECIDIDO (Enzo 2026-12-12): manter indexadas como hoje (`indexing.ts`); atualizar AGENTS.md:32 no PR 1b-ii. Contexto: AGENTS.md:32 "No /en /it /de pages" x README:87 "SEO em 6 idiomas a pedido do Enzo"; `indexing.ts:5-7` indexa 4 páginas em cada | Enzo decide |
| D5 | Depoimento em /sobre/ | Sai (`sobre.astro:6,95`, `site.ts:112-118`; só esses usos) até autorização escrita do autor | Security Reviewer (CFM 2.336 art. 8 §3; saúde de menor) |
| D6 | Estrelas, AggregateRating, pedido de avaliação, "melhor médica", páginas por bairro, preço, Wikidata, Reddit, vídeo/avatar de IA, IndexNow | Não fazer | Security Reviewer; auditorias; Scope Writer (IndexNow só serve ao Bing) |
| D7 | Horários livres do Hub no site | Fase futura, só com sim do Enzo | Security Reviewer |
| D8 | Robôs de IA barrados no Cloudflare | UA imitado: PerplexityBot, GPTBot, ClaudeBot = 403; OAI-SearchBot, Claude-SearchBot, Perplexity-User, bingbot, Googlebot = 200. DECIDIDO (Enzo 2026-12-12): bloquear treino (GPTBot, ClaudeBot), liberar busca (PerplexityBot e os já liberados). Painel, fora dos PRs | Auditorias; OpenAEO site-checks.md |
| D9 | Data de atualização | Só `<lastmod>` no sitemap com a data do último commit do arquivo-fonte, sem texto visível (AGENTS.md:32 proíbe datas de revisão inventadas) | Scope Writer |
| D10 | Analytics | Cloudflare Web Analytics (sem cookie), em PR próprio junto da política de privacidade nos 6 idiomas (`i18n.ts` diz hoje "no analytics") e da CSP (`public/_headers:7`: `script-src` + `static.cloudflareinsights.com`, `connect-src` + `cloudflareinsights.com`). Security Reviewer aprova | Turbo; Scope Writer |
| D11 | Guia de primeira visita na primeira entrada | Faixa pequena (não modal), escondida no HTML e mostrada uma vez por navegador via `localStorage` `sitelili-first-visit`; "Iniciar guia interativo" abre o guia de 4 passos na home. Modal automático continua proibido: Google pede "banners that take up only a small fraction of the screen" (developers.google.com/search/docs/appearance/avoid-intrusive-interstitials). Política de privacidade lista a marcação nos 6 idiomas | Enzo 2026-12-12 (chat: "esse onboarding tem que ser a primeira coisa que aparece") |

## PR 1a: fatos e risco (S, primeira entrega, sem texto da Dra.)
- Tirar o depoimento (D5).
- D3 em todo wa.me via `booking.url`; tirar o tema do pré-preenchimento em `first-visit.ts`.
- "Médica" junto de nome, CRM/PR 17731 e RQE 37637 no hero e rodapé (CFM 2.336 art. 4).
- `404.astro:11` + `BaseLayout.astro:59,69`: sem canonical nem og:url no 404.
- `MapEmbed.astro`: `referrerPolicy="strict-origin-when-cross-origin"`.
- Política de privacidade nos 6 idiomas (`privacidade.astro`, `i18n.ts`): mapa só após clique, Workers Assets, link do Doctoralia, sem tema de saúde no WhatsApp.
- Orçamento do Turbo em verify-dist como aviso (não falha) até a linha de base do Lighthouse.
- Asserts no dist: nenhum `AggregateRating`/`Review` em JSON-LD; todo `wa.me` com o texto D3 e sem termo clínico; nenhum canonical no 404; "Médica" + CRM + RQE no hero e no rodapé de toda página pt-BR; nenhum depoimento renderizado.

## PR 2a: marcar em qualquer tela (S)
- Tirar o auto-open de `FirstVisitDialog` (`first-visit.ts:114-124`); "Primeira consulta" vira link.
- `Header.astro`: "Agendar" visível em todas as larguras.
- Fluxo "Quero marcar" em 3 passos na página, sem modal, terminando em `booking.url`; rótulos só com texto que já existe no repo.
- Menu: Início, Consultas e áreas, Sobre, Contato, Agendar.
- Asserts: "Agendar" no header de toda página; nenhum `data-auto-open`; fluxo termina em `booking.url`. Capturas 390/1440 como evidência.

## PR 1b-i: entidade no schema (M)
- `SeoJsonLd.astro`: o nó `Physician` atual já tem `knowsLanguage`. Mudança: acrescentar `Person` da médica (`jobTitle`, `hasCredential` CRM e RQE com `recognizedBy`) ligado ao `Physician`/consultório; `alumniOf` e `isAcceptingNewPatients` só com dado da Dra.
- `/sobre/` como `ProfilePage` com `mainEntity` = Person. `Thing` vira `MedicalCondition` só nas condições reais (Menopausa) e `MedicalEntity` nas demais áreas.
- `sameAs` sem Doctoralia até o perfil ser corrigido (`site.ts:61`); link do rodapé fica.
- Breadcrumb de 3 níveis nas 7 áreas (schema + visível).
- Asserts: JSON-LD parseado do dist com tipos esperados por página, Person com CRM e RQE, nenhum Doctoralia em `sameAs`.

## PR 1b-ii: indexação (S)
- AGENTS.md:32: trocar "No /en /it /de pages" pela regra de D4 (4 páginas indexáveis em en/de/it).
- `<lastmod>` (D9) via `serialize` em `astro.config.mjs:20-24`.
- `src/pages/llms.txt.ts` gerado de `site.ts`; apagar `public/llms.txt`; sem a lista "Termos relacionados".
- Meta descriptions < 120 caracteres: home, /menopausa/, /abordagem/, /pilares/.
- Asserts: toda URL do sitemap com lastmod; llms.txt contém NAP, CRM/RQE e as páginas de `site.ts` e não contém "Termos relacionados".

## PR 2b: velocidade (S)
- Fontes de 5 para 3 arquivos (`fonts.css`, `BaseLayout.astro:54-55`, meta ≤ 60 kB); imagem priority em AVIF (`Photo.astro:39`, meta ≤ 40 kB); nomes de imagem descritivos. og.jpg com rosto inteiro só com foto aprovada pela Dra.
- Orçamento do Turbo passa a falhar o check, com os tetos novos.

## PR 2c e PR 3: conteúdo (só com texto aprovado pela Dra.)
- 2c: home nova (hero → 3 passos → áreas → prova → presencial/teleconsulta → fechamento), sem `MarqueeBand`.
- 3: resposta direta nas 2 primeiras linhas de cada área; fatos práticos (convênio ou particular, recibo, duração, faixa etária, estacionamento, teleconsulta); "médica de família, clínico geral ou ginecologista: quem procurar?"; trajetória com anos em /sobre/; H1 com papel e cidade; link para o registro no CFM.

## PR D10: analytics sem cookie (S, Security Reviewer)
- Script do Cloudflare Web Analytics, CSP de `public/_headers:7` e política de privacidade nos 6 idiomas no mesmo PR.
- Asserts: CSP do dist libera `cloudflareinsights` só em `script-src` e `connect-src`; nenhuma página com o script sem a política nova; política sem "no analytics".

## Fora do código (Enzo / Dra.)
1. Cloudflare: painel de Bots (D8) e Crawler Hints.
2. Doctoralia: Osasco, "clínica geral", "especialista em MEV", teleconsulta contraditória.
3. Google Business Profile: dona, categoria medicina de família, descrição e horários iguais ao site.
4. Bing Places e Apple Business Connect com o mesmo NAP.
5. Time Conecta: telefone e sábado divergentes.
6. Search Console + Bing Webmaster (sitemap).
7. CRM-PR: cadastro de estabelecimento e diretor técnico (CFM 2.336 art. 5).
8. Mesma frase em todo perfil: "Médica de Família e Comunidade · CRM/PR 17731 · RQE 37637".
9. Recepção pergunta "Como conheceu a Dra.?" com a opção "ChatGPT/IA".
10. Linha de base de IA: as 20 perguntas em ChatGPT, Perplexity, Google AI Mode e Copilot, antes do PR 2a e 30 dias depois.
11. Lighthouse: `bash ~/OpenBot/Shared/ligiana-perf/run-lighthouse.sh` no Terminal do Enzo.
12. E-mail LGPD em `site.ts:15` usa `.com`; conferir se recebe.
13. Depois: vídeo real "como é a primeira consulta" no YouTube.

## Perguntas de linha de base (sem marca)
Mulher 45-55: tô com calorão e insônia, quem procuro em curitiba? · médica para acompanhar menopausa em curitiba · preciso de ginecologista ou outro médico pra menopausa? · médica que cuida da mulher depois dos 40 em curitiba.
Adulto 40+: quero fazer um check-up completo em curitiba, com quem? · médico de família particular em curitiba · qual a diferença entre médico de família e clínico geral · médico que tenha tempo pra ouvir em curitiba.
Peso e hábitos: médica para emagrecer com acompanhamento sério em curitiba · medicina do estilo de vida curitiba · quero mudar meus hábitos com acompanhamento médico · médico pra cuidar de sono, estresse e alimentação juntos.
Região: médica de família perto do cristo rei · moro em são josé dos pinhais, preciso de médico de família · clínica de medicina de família no centro de curitiba.
Prático: médica de família em curitiba com teleconsulta · médico particular em curitiba que dá recibo pra reembolso · médica em curitiba que atende em inglês · como marcar consulta com médica de família em curitiba pelo whatsapp · envelhecer com saúde: que médico procurar em curitiba.

## Ordem
1a → 2a → 1b-i → 1b-ii → 2b → D10 → (Dra.) 2c, 3.

## Fora de escopo
Busca no site, páginas por bairro, schema de avaliação, mudança no Hub, novos idiomas, imagem gerada por IA, IndexNow, deploy e DNS.

## Verificação ponta a ponta
Cada PR: `npm run check:site` exit 0 com os asserts novos. Resultado real: linha de base de IA e contatos "Vim pelo site" 30 dias depois do PR 2a.

Approved: Enzo 2026-12-12
