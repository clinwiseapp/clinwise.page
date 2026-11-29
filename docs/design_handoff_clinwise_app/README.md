# Handoff: ClinWise — App web + mobile

## Overview
ClinWise é uma ferramenta de estudo para estudantes de medicina no internato (rodízios hospitalares). O estudante grava (ou envia) o áudio de uma consulta real, com consentimento do paciente, e recebe:
- **Anamnese estruturada** nos padrões **Porto** e **SOAP** (os dois são gerados na análise; trocar entre eles é instantâneo, sem nova chamada).
- **Hipóteses diagnósticas** (principal + diferenciais, com flag "excluir").
- **Med-Score**: nota 0–100 baseada em **checklist OSCE**, com dicas de pergunta para itens omitidos.
- **Exame físico sugerido** (checklist marcável).
- **Foco na banca**: temas mais cobrados pela banca de residência escolhida.

Princípios de produto (não violar):
- A IA fica nos bastidores. O diferencial comunicado é o checklist OSCE, não a tecnologia.
- Os dados do paciente são anonimizados no fluxo. Só a etapa de transcrição vê o texto bruto.
- Copy sempre em português do Brasil, tom direto, sem jargão técnico.

## About the Design Files
Os arquivos deste pacote são **referências de design feitas em HTML**: protótipos que mostram a aparência e o comportamento esperados. **Não são código de produção para copiar.** A tarefa é **recriar essas telas no ambiente do repositório** (Next.js/React para web, React Native para mobile), usando os padrões, componentes e bibliotecas que o projeto já tem.

Para ver os protótipos, abra os `.dc.html` direto no navegador (precisam do `support.js` na mesma pasta). Os dados de exemplo e as regras de estado ficam no bloco `<script data-dc-script>` no fim de cada arquivo (`class Component`). A função `renderVals()` dele é a fonte da verdade para os textos e para a lógica de cada tela.

## Fidelity
**Alta fidelidade.** Cores, tipografia, espaçamentos, raios, textos e interações são finais. Recrie pixel a pixel usando os tokens abaixo (já estão em `tokens/theme.ts` para React Native; espelhe-os em CSS variables/Tailwind para a web).

---

## Design Tokens

### Cores
| Token | Hex | Uso |
|---|---|---|
| ink | `#10171C` | Texto principal, botões primários, cartões escuros, sidebar escura |
| paper | `#F7F8F7` | Fundo do app; texto sobre ink |
| white | `#FFFFFF` | Cartões, inputs |
| line | `#E4E8E6` | Bordas de cartão, trilhas de progresso |
| line-soft | `#EDF0EE` | Divisores entre linhas de lista |
| line-strong | `#DCE0DE` | Bordas de input/chip/botão secundário |
| dashed | `#C8CFCB` | Bordas tracejadas (drop zone, estados vazios), toggle desligado |
| muted-1 | `#2B373C` | Texto de chip inativo, hover de botão escuro |
| muted-2 | `#46545A` | Texto secundário |
| muted-3 | `#6B7A80` | Texto terciário |
| muted-4 | `#8A9599` | Labels mono, metadados |
| muted-5 | `#B4BFC4` | Texto secundário sobre ink, botão desabilitado |
| dark-2 | `#1E272C` | Hover sobre ink |
| dark-3 | `#222E34` | Item de nav ativo (sidebar escura), trilhas sobre ink |
| dark-4 | `#3A464C` | Borda de botão outline sobre ink |
| teal-bright | `#16BBBC` | Acento sobre fundo escuro, CTA "Nova consulta", glifo do logo |
| teal | `#009B9E` | Acento sobre fundo claro, progresso, check, anel do Med-Score |
| teal-text | `#007C7D` | Links, labels de seção, texto teal sobre claro (passa AA) |
| teal-tint | `oklch(0.95 0.03 195)` | Fundo do badge de nota ≥ 70 |
| teal-tint-text | `oklch(0.45 0.1 195)` | Texto do badge de nota ≥ 70 |
| tip-bg | `oklch(0.96 0.025 195)` | Fundo das dicas do checklist |
| warn | `oklch(0.62 0.15 45)` | Ponto de item omitido |
| warn-text | `oklch(0.48 0.14 45)` | Texto de item omitido / badge "excluir" |
| warn-bg | `oklch(0.95 0.04 45)` | Fundo do badge "excluir" |
| rec | `#D24D42` | Ponto de gravação |
| danger | `#A43C2F` | Ações destrutivas ("Sair", "Apagar") |
| positive | `oklch(0.5 0.12 150)` | Variação positiva (+6) |

### Tipografia
- **Manrope** 400/500/600/700/800: toda a UI.
- **IBM Plex Mono** 400/500: labels, eyebrows, números, timer, badges de nota, códigos de banca.

| Estilo | Família | Tamanho | Peso | Letter-spacing | Line-height |
|---|---|---|---|---|---|
| Hero login (web) | Manrope | 46px | 800 | -0.035em | 1.03 |
| Título de página (web) | Manrope | 34px | 800 | -0.03em | 1.1 |
| Título de cartão hero | Manrope | 28px | 800 | -0.025em | 1.15 |
| Título de cartão | Manrope | 24px | 800 | -0.025em | — |
| Seção | Manrope | 19px | 700 | — | — |
| Corpo | Manrope | 15px | 400–700 | — | 1.5–1.6 |
| Secundário | Manrope | 13–14px | 400–600 | — | 1.45 |
| Eyebrow | Plex Mono | 10–12px | 400 | 0.12–0.16em, MAIÚSCULAS | — |
| Número grande | Manrope | 38px | 800 | -0.04em | — |
| Timer (web) | Plex Mono | 80px | 500 | -0.02em | 1 |
| Timer (mobile) | Plex Mono | 64–68px | 500 | -0.02em | 1 |

### Raios
`999px` (pills/CTAs) · `28px` (cartão hero web) · `24px` (cartões grandes) · `20–22px` (cartões/listas) · `16–18px` (cartões menores, inputs mobile) · `14px` (inputs) · `12px` (segmented, botões quadrados) · `9–10px` (itens de segmented/nav, badge de nota) · `7px` (checkbox) · `6px` (badge "excluir").

### Espaçamento
Gaps usados: 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32 px. Padding de cartão: 16–28px. Padding do `main` web: `36px 48px 64px`, conteúdo com `max-width: 1180px` centralizado.

### Sombras
Apenas: o item ativo do segmented usa `0 1px 3px rgba(16,23,28,0.12)`, e o knob do toggle usa `0 1px 3px rgba(0,0,0,0.2)`. O resto é plano, só com bordas de 1px.

### Botões
- **Primário**: fundo ink, texto paper, pill, altura 54–60px (web) / 56px (mobile), 15–16px/700. Hover `#2B373C`. Active `scale(0.98)`.
- **CTA acento**: fundo teal-bright, texto ink.
- **Outline sobre ink**: borda `#3A464C`, texto paper, hover `#1E272C`.
- **Secundário claro**: branco, borda `#DCE0DE`, hover `#F7F8F7`.
- **Texto**: sem fundo, `#46545A`, 15px/600 (ex.: "‹ Voltar", "Cancelar").
- **Chip**: altura 36–44px, pill; ativo = ink/paper, inativo = branco/`#2B373C`/borda `#DCE0DE`. Os chips de banca usam Plex Mono.
- **Segmented** (Porto/SOAP): trilho `#E4E8E6`, raio 12, padding 4; o item ativo é branco com sombra.

---

## Web — Screens (`design/ClinWise Web.dc.html`)

Shell: grid `232px | minmax(0,1fr)`. A **sidebar** é sticky e tem 100vh de altura, com padding `28px 16px 20px`. Ela traz o logo (glifo 28px + "ClinWise" 19px/800), o CTA "Nova consulta" (46px, teal-bright, com um ponto ink de 9px), a nav (Início, Histórico [contador "14" em mono], Foco na banca, Perfil; itens de 42px, raio 10) e, no rodapé, o usuário (avatar 38px "MS", nome e "USP-SP · Porto" em mono 11px).
- Variante escura (padrão): fundo ink, item ativo `#222E34`, inativo `#B4BFC4`.
- Variante clara: fundo branco, borda direita `#E4E8E6`, item ativo `#EDF0EE`.
- Mapeamento de ativo: `recording`/`processing` → nenhum item (o CTA representa); `result` → Histórico.

Todas as telas entram com `fadeUp` (opacity 0→1, translateY 8px→0, 240ms ease-out).

### 1. Entrar (`login`)
Duas colunas (`repeat(auto-fit, minmax(380px,1fr))`; empilham quando a tela é estreita).
- **Esquerda**: foto full-bleed (estudante de jaleco em rodízio) + gradiente `180deg rgba(16,23,28,.6) 0% → .1 30% → .75 65% → #10171C 92%`. Logo no topo. Embaixo: eyebrow "PARA ESTUDANTES DE MEDICINA" (teal-bright), título "Grave a consulta. Receba a anamnese e a sua nota." e subtítulo "Feito para quem treina anamnese para a prova prática."
- **Direita**: formulário com max-width 400px. "Entrar" (32px/800), "Continue de onde parou no celular.", inputs de E-mail e Senha (52px, raio 14, borda 1.5px `#DCE0DE`), link "Esqueci a senha", botão primário "Entrar", botão de texto "Criar conta" e o aviso "Ferramenta de estudo. Peça o consentimento do paciente antes de gravar."

### 2. Início (`home`)
- Saudação: "Boa tarde," (15px, muted) + "Marina" (34px/800).
- Cartão hero ink (raio 28, padding 32): eyebrow "NOVA CONSULTA", "Pronta para o próximo paciente?", "Grave pelo navegador ou envie o áudio gravado no celular.", botões "Gravar" (teal-bright, ponto ink) e "Enviar áudio" (outline), altura 54, raio 16.
- 3 cartões de estatística (`auto-fit minmax(240px,1fr)`):
  - Med-Score médio: 68, com "+6 no mês" e mini-barras (6 barras; a última em teal).
  - Consultas: 14, "Melhor nota: pediatria, 81".
  - Foco USP-SP: "Pneumonia e CURB-65", "Ver plano ›". É clicável e leva ao Foco na banca.
- "Consultas recentes" + "Ver todas ›": lista de 4 itens em grid `1fr auto auto` (título/especialidade · data | duração mono | badge de nota). Badge ≥ 70 = teal-tint, < 70 = `#EDF0EE`/`#46545A`. Clicar abre o Resultado.

### 3. Nova consulta (`new`)
- Título + "Peça o consentimento do paciente antes de gravar."
- Chips de especialidade (seleção única): Clínica médica, Pediatria, Ginecologia e obstetrícia, Cirurgia, Pneumologia, Neurologia.
- Dois cartões (`auto-fit minmax(320px,1fr)`, min-height 300):
  - **Gravar agora** (ink): "Use o microfone do computador", "Deixe o notebook entre você e o paciente. Separamos as duas vozes." Botão circular de 72px (paper, ponto rec de 24px, anel de 6px `#222E34`), com "Iniciar gravação" e "Porto · Clínica médica".
  - **Enviar áudio** (branco): "Gravou no celular?", "MP3, WAV ou M4A, até 60 minutos." A drop zone é tracejada (hover: borda teal + fundo teal-tint). Depois de escolher o arquivo, aparece o cartão do arquivo com o nome, o percentual em mono, a barra de progresso de 6px teal, "18:32 de áudio · 21 MB" e o botão "Processar consulta". O botão fica desabilitado (`#B4BFC4`) até 100%.

### 4. Gravação (`recording`)
- Topo: "‹ Cancelar" + pill mono "PORTO · CLÍNICA MÉDICA".
- Duas colunas (`auto-fit minmax(340px,1fr)`):
  - **Esquerda**: status com um ponto de 8px (pulsando em rec, 1.2s), "GRAVANDO"/"PAUSADO", timer mm:ss de 80px (fica `#8A9599` quando pausado), "2 vozes detectadas · médica e paciente". Abaixo, a forma de onda: 32 barras, altura máx. 96px, cada barra com `scaleY 0.2→1` alternado, duração `0.55 + (i%5)*0.12 s`, delay `(i*0.07)%0.6 s`. As barras são teal (a cada 7ª, ink) e, pausadas, ficam congeladas em `#C8CFCB`. Rodapé: "Pausar/Continuar" (outline, 60px) + "Finalizar e analisar" (primário, flex 1).
  - **Direita**: "TRANSCRIÇÃO AO VIVO" + "Nomes e documentos são removidos na análise". As falas entram uma a uma com fadeUp, em grid `72px | 1fr`. Rótulo "MÉDICA" em `#8A9599` e "PACIENTE" em teal-text. A fala mais recente fica em ink e as anteriores em muted. Altura máx. 560px, com rolagem.

### 5. Processando (`processing`)
Centralizado, max-width 520. Spinner de 64px (borda 5px `#E4E8E6`, topo teal, 0.9s linear), "Analisando a consulta", "Leva cerca de 40 segundos. Pode trocar de aba." A lista tem 5 passos: Transcrição, Anonimização, Anamnese, Hipóteses, Med-Score (subtítulos no código). Passo concluído: círculo teal com ✓. Atual: borda ink. Pendente: borda `#DCE0DE` e texto muted. No protótipo, cada passo leva 850ms e, ao fim, abre o Resultado. Na implementação real, o avanço vem do status do job.

### 6. Resultado (`result`)
- "‹ Histórico", meta mono "14 OUT · 18:32", título "Dor epigástrica" e "Clínica médica · ambulatório · 2 vozes · 18:32 de áudio".
- Ações à direita: segmented Porto/SOAP + "Copiar" (vira "Copiado ✓" por 1.6s).
- Abas sublinhadas (borda inferior de 2px ink na ativa, inativa `#8A9599`): Anamnese, Hipóteses, Exame físico.
- Layout flex-wrap: coluna principal (`flex: 999 1 480px`) + rail (`flex: 1 1 320px`, máx. 400px, sticky top 24px). Em telas estreitas, o rail desce para baixo do conteúdo.
- **Anamnese**: cartão único, uma linha por seção (label mono teal-text de 160px + texto 15px/1.6). As linhas quebram quando a largura é estreita. Seções Porto: Identificação, Queixa principal, HDA, ISDA, Antecedentes pessoais, Hábitos de vida. SOAP: S, O, A, P.
- **Hipóteses**: cartão ink com "HIPÓTESE PRINCIPAL" 78%, "DRGE" (30px), "Doença do refluxo gastroesofágico", barra de 78% e 3 chips de evidência. Abaixo, os diferenciais em acordeão: nome, badge "excluir" se for o caso, %, ± e barra fina ink. Ao expandir, aparece a nota.
- **Exame físico**: contador "n/7"; os grupos (Sinais vitais, Abdome, Cardiovascular) ficam em grid `auto-fit minmax(280px,1fr)`. Os itens são checkbox de 22px, raio 7, que fica teal com ✓.
- **Rail**: anel do Med-Score de 112px (SVG r=15.5, stroke 3, trilha `#EDF0EE`, arco teal, `pathLength=100`, dasharray = score), "72 /100", "MED-SCORE · OSCE", "Acima da sua média de 68", "2 itens omitidos". O checklist mostra um ponto teal (feito) ou warn (omitido) e os pontos em mono. Só os itens omitidos são clicáveis: eles expandem a dica com a pergunta sugerida (fundo tip-bg).
- Variante "Score em aba": sem o rail, o Med-Score vira uma 4ª aba.

### 7. Histórico (`history`)
Título, contador "N de 9 consultas" e busca por queixa (input de 44px, filtra ao digitar). Chips de filtro por especialidade. A tabela tem colunas `2fr 1.2fr 90px 80px 64px` (Queixa, Especialidade, Data, Duração, Nota), cabeçalho mono em caixa alta e hover `#F7F8F7`. Sem resultados, mostra o estado vazio "Nenhuma consulta encontrada."

### 8. Foco na banca (`study`)
Eyebrow + nome da banca (34px). Chips mono de banca: USP-SP, ENARE, UNIFESP, SUS-SP, AMRIGS, UFRJ, UNICAMP, PSU-MG. Duas colunas:
- **Recorrência do tema** (Pneumonia): 3 barras de 8px. A primeira é teal e as outras ink, com transição de largura de 400ms `cubic-bezier(.2,.7,.2,1)`.
- **Pérola da banca** (cartão ink, 18px/600) e **Próximos temas** (lista numerada com %).

Os dados mudam por banca (ver `topicsBy` e `pearls` no código). ⚠ O conteúdo médico (CURB-65, sinais de dengue, percentuais USP-SP) ainda precisa de revisão clínica antes de ir para produção.

### 9. Perfil (`profile`)
Avatar de 72px, "Marina Souza" e "FMUSP · 5º ano, internato". 3 estatísticas. Cartão de configurações:
- Padrão de anamnese (segmented).
- Banca dos sonhos (pill que leva ao Foco).
- Apagar áudio após análise (toggle 48×28, ligado = teal).
- "Sair da conta" em danger, que leva à tela Entrar.

---

## Mobile — Screens (`design/ClinWise App.dc.html` + `design/ClinWiseScreen.dc.html`)
Abra `ClinWise App.dc.html` para navegar pelas 22 telas (frame de 390×844). Toda a UI das telas está em `ClinWiseScreen.dc.html`.

1. **Boas-vindas**, variantes escura e clara (foto + gradiente, 3 passos, "Começar" / "Já tenho conta").
2. **Conta, passos 1–5**: Nome → E-mail → Senha → Confirmar senha → Celular. Um campo por tela, com barra de progresso de 7 segmentos. Validação:
   - Nome: ≥ 2 palavras com ≥ 2 letras cada.
   - E-mail: regex `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`.
   - Senha: regras com checklist ao vivo; o botão mostrar/ocultar vale também para a confirmação.
   - Confirmação: precisa ser igual à senha.
   - Celular: +55, 11 dígitos, com máscara.
   O CTA fica desabilitado até o campo ser válido.
3. **Conta 6, Banca**: chips de banca + segmented Porto/SOAP.
4. **Conta 7, Microfone**: privacidade (3 linhas), toggle "Apagar áudio após análise", "Permitir microfone" / "Agora não".
5. **Conta 8, Criando a conta**: 3 passos. Estados de rede boa, lenta ("A conexão está lenta…") e offline (tela "Sem conexão", com os dados guardados no aparelho, contador de tentativas e "Tentar de novo").
6. **Início, usuário novo** ("Primeiros passos" 0/3, estados vazios, "Ver um exemplo de resultado") e **Início com histórico**.
7. **Gravação V1** (timer + onda + transcrição + pausar/finalizar) e **V2**, a recomendada: Iniciar → Pausar → {Apagar (com confirmação em bottom sheet) | Continuar | Concluir}.
8. **Upload**, **Processando**, **Resultado** com 4 abas (Anamnese, Hipóteses, Med-Score, Exame), **Foco na banca** e **Perfil**.

Tokens de React Native: `tokens/theme.ts`.

---

## Interactions & Behavior (resumo)
- Transições: cor/fundo/borda em 160ms; largura de progresso em 80–400ms; entrada de tela/elemento com fadeUp de 220–300ms.
- Active em botões: `scale(0.94–0.98)`.
- O Porto/SOAP é uma preferência global (Perfil) e também pode ser trocado na hora dentro do Resultado. Os dois textos já vêm da API, então não há loading.
- "Copiar" copia o texto da anamnese no padrão ativo.
- Ao abrir o Resultado, a aba volta para Anamnese.
- Responsivo (web): todas as grids usam `auto-fit/minmax` e as colunas empilham. Abaixo de ~800px, considere colapsar a sidebar em uma top bar (o protótipo não cobre esse caso).

## State Management
- **Sessão/usuário**: nome, iniciais, faculdade, ano, banca, padrão (Porto|SOAP), apagarAudio (bool).
- **Gravação**: `status: idle|recording|paused`, `elapsedSec`, falas da transcrição em stream (speaker, texto).
- **Upload**: `progress 0–100`, arquivo (nome, duração, tamanho), especialidade.
- **Análise**: `jobId`, `step 0–5` (Transcrição, Anonimização, Anamnese, Hipóteses, Med-Score), resultado `{ porto[], soap[], hipotesePrincipal, diferenciais[], medScore, checklist[], exame[] }`.
- **UI do resultado**: aba ativa, acordeões abertos (diferenciais, dicas do checklist) e itens de exame marcados (persistir por consulta).
- **Histórico**: filtro de especialidade e busca (client-side ou query param).
- Endpoints, tabelas e serviços: ver `reference/ClinWise API.dc.html` (26 endpoints REST), `reference/ClinWise Modelo de Dados.dc.html` (46 tabelas) e `reference/ClinWise Arquitetura v2.dc.html` (14 microsserviços .NET, RabbitMQ, PostgreSQL, Azure).

## Assets
- `assets/logo-svg/`: 12 variações do logo, todas com o "W" de traço contínuo. Duas polilinhas, `22,28 38,74 50,48` (ink ou paper) e `50,48 62,74 78,28` (teal), viewBox 100, stroke 12, pontas e junções arredondadas.
- `assets/wave-paused/`: PNGs da onda pausada (@1x/2x/3x, fundo escuro e paper).
- **Fotos**: os protótipos usam placeholders (login web, boas-vindas mobile). Use fotos reais de estudantes em rodízio hospitalar.
- Fontes: Google Fonts, Manrope e IBM Plex Mono.

## Files
- `design/ClinWise Web.dc.html`: app web completo (9 telas, protótipo navegável).
- `design/ClinWise App.dc.html`: índice navegável das 22 telas mobile.
- `design/ClinWiseScreen.dc.html`: todas as telas mobile e sua lógica.
- `design/support.js`, `design/image-slot.js`: runtime necessário só para abrir os protótipos. Não portar.
- `reference/`: API, modelo de dados e arquitetura.
- `tokens/theme.ts`: tema de React Native.
