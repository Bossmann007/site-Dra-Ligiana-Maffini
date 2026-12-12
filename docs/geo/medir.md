# Medir se a Dra. aparece (Google, Bing, IAs)

Grátis, manual, uns 40 minutos. Repetir 30 dias depois de cada mudança grande. Resultado vai em `docs/geo/linha-de-base.csv` (copiar o cabeçalho abaixo).

## 1. Perguntas de IA (linha de base)
- Use as 20 perguntas sem marca da SPEC v3 ("Perguntas de linha de base").
- Motores: ChatGPT (busca ligada), Perplexity, Google AI Mode, Copilot.
- Sempre **deslogado** (janela anônima) e **duas vezes** por motor: as respostas mudam de uma vez para outra.
- Anote quem foi citado e de onde veio (URL). Se a resposta disser algo errado da Dra., anote a URL de onde a IA tirou: o conserto é na fonte (Doctoralia, Google, perfil), não no site.

```csv
data,motor,rodada,pergunta,dra_citada(sim/nao),posicao,urls_citadas,erro_sobre_a_dra
```

## 2. Search Console: perguntas que já trazem visitas
Desempenho → Consultas → filtro "Consulta" → "Regex personalizada":
- Perguntas: `^(quem|qual|quais|quando|onde|como|por que|porque|o que|precisa|pode|devo)\b`
- Comparações: `\b(ou|vs|versus|diferença|melhor)\b`
- Cada pergunta com impressão e sem resposta clara no site vira pedido de texto para a Dra. (PR 3).
- Uma vez por trimestre: exportar 12 meses (botão Exportar → CSV) e guardar fora do repositório.

## 3. Bing Webmaster Tools (uma vez)
1. bing.com/webmasters → entrar → "Importar do Google Search Console".
2. Conferir o sitemap `https://www.draligianamaffini.com.br/sitemap-index.xml`.
3. Relatório "AI Performance": citações no Copilot e nos resumos do Bing. Anotar junto da linha de base.

## 4. Antes e depois de cada deploy
`npm run smoke:live -- --save antes.json`, publicar, `npm run smoke:live -- --save depois.json`, comparar. Qualquer FAIL é para voltar o deploy.

## 5. Recepção
Perguntar "Como conheceu a Dra.?" com a opção "ChatGPT/IA". É o único número que mostra paciente de verdade.
