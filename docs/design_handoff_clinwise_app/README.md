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

Shell: grid `212px | minmax(0,1fr)` (recolhida: `76px`, transição 220ms). A **sidebar** é flutuante: sticky, 100vh, margem 12px, raio 22, padding `14px 10px`, gap 18. Topo: logo (glifo 22px + "ClinWise" 16px/800) + botão recolher (28px). CTA "Nova consulta" (40px, raio 12, teal-bright, ícone +; hover `#3CCACB`). Label mono "MENU" e nav com ícone de traço 18px + texto 13px/600 (itens de 40px, raio 12): Início, Histórico [badge "14"], Foco na banca, Assinatura, Perfil. Ícone do item ativo em teal. Rodapé: divisor, avatar quadrado 32px (raio 10), nome, "USP-SP · Internato" e chevron. **Recolhida**: só ícones centralizados, com `title` como tooltip; o cartão do plano Livre some e aparece o botão expandir.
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
  - **Esquerda**: status com um ponto de 8px (pulsando em rec, 1.2s), "GRAVANDO"/"PAUSADO", timer mm:ss de 80px (fica `#8A9599` quando pausado), "Captando o áudio da consulta". Abaixo, a forma de onda: 32 barras, altura máx. 96px, cada barra com `scaleY 0.2→1` alternado, duração `0.55 + (i%5)*0.12 s`, delay `(i*0.07)%0.6 s`. As barras são teal (a cada 7ª, ink) e, pausadas, ficam congeladas em `#C8CFCB`. Rodapé: "Pausar/Continuar" (outline, 60px) + "Finalizar e analisar" (primário, flex 1).
  - **Direita**: "PARA UMA BOA GRAVAÇÃO". São 4 dicas numeradas (01–04, número mono teal-text, texto 15px `#2B373C`, divisores `#EDF0EE`): consentimento; notebook entre você e o paciente; ambiente silencioso; pode pausar e continuar. No rodapé fica o box `#F7F8F7` (raio 16) "A transcrição vem depois": "Ao finalizar, o áudio é transcrito e anonimizado antes de gerar a anamnese e a nota."
  - ⚠ **Não há transcrição em tempo real.** Durante a gravação, só o áudio é captado. A transcrição, a separação de vozes e a anonimização acontecem depois de "Finalizar e analisar", no job de processamento.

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
7. **Gravação V1** (timer + onda + aviso "A transcrição vem depois" + pausar/finalizar) e **V2**, a recomendada: Iniciar → Pausar → {Apagar (com confirmação em bottom sheet) | Continuar | Concluir}.
8. **Upload**, **Processando**, **Resultado** com 4 abas (Anamnese, Hipóteses, Med-Score, Exame), **Foco na banca** e **Perfil**.

Tokens de React Native: `tokens/theme.ts`.

---

### 10. Criar conta (`signup`) — web
Tela dividida em flex-wrap. À esquerda, o painel ink (`flex: 1 1 320px`) traz o logo, "Leva dois minutos." e a lista de passos: círculo de 28px com o número; concluído = teal-bright com ✓; atual = borda paper; pendente = borda `#3A464C`. À direita, o formulário (`flex: 3 1 520px`, conteúdo com max-width 600). No topo: "‹ Voltar" e "Já tem conta? Entrar".
- **Passo 1, Sua conta**: Nome completo, E-mail, Senha (mostrar/ocultar + 3 regras ao vivo), Confirmar senha e Celular (+55, máscara `(11) 91234-5678`). As regras de validação são as mesmas do mobile. Os erros aparecem só depois de clicar em "Continuar" com algum campo inválido: borda `#A43C2F` e mensagem embaixo do campo. O CTA fica `#8A9599` até tudo estar válido. Embaixo, o aviso com links para `/termos` e `/privacidade`.
- **Passo 2, Banca e padrão**: chips de banca, segmented Porto/SOAP e toggle "Apagar áudio após análise". O navegador pede o microfone só na primeira gravação, não no cadastro.
- **Passo 3, Plano**: segmented Mensal / Anual (tag "−25%") + 2 cartões selecionáveis. **Livre** (R$ 0, para sempre, sem cartão): 3 consultas/mês, anamnese Porto ou SOAP, hipótese principal. **Internato** (ink, badge "Mais escolhido"): R$ 39/mês ou R$ 29/mês no anual (R$ 348/ano); consultas ilimitadas, Med-Score com checklist OSCE, estatísticas da banca, exame físico focado, histórico por especialidade. Selecionado = anel de 3px teal-bright (Internato) ou de 2px ink (Livre). Com o Livre, o CTA "Criar conta no Livre" pula o pagamento.
- **Passo 4, Pagamento** (só no Internato): bloco de pagamento (abaixo). CTA "Assinar por R$ 348/ano" (ou R$ 39/mês); com Pix, "Já paguei".
- **Criando a conta** (`creating`): spinner + 3 passos (Criando a conta → Salvando suas escolhas → Ativando o Internato / Preparando o painel), depois Início.

**Bloco de pagamento** (usado no cadastro e em Assinar): segmented de ciclo; cartão-resumo ("Internato · anual", "Equivale a R$ 29/mês · renova em …", "Total hoje R$ 348,00"); segmented Cartão de crédito / Pix.
- **Cartão**: número (16 dígitos, agrupado de 4 em 4), validade MM/AA (mês entre 1 e 12), CVV (3–4 dígitos) e nome impresso (em maiúsculas), em grid de 2 colunas com número e nome ocupando a largura toda. Inputs em Plex Mono.
- **Pix**: QR Code (148px), "Aguardando pagamento", instrução e "Copiar código Pix". No mensal: "você recebe um novo código todo mês".
- Rodapé: "Pagamento seguro. Cancele quando quiser, sem multa."

### 11. Assinatura (`billing`) — item novo na sidebar
- **Cartão do plano** (ink): "SEU PLANO" + badge (Ativa = teal; Cancelada = warn; Grátis = `#222E34`), nome, linha de preço, renovação e uso.
  - **Livre**: barra "n de 3 consultas usadas em novembro", "As consultas renovam em 1º de dezembro.", botão "Assinar o Internato".
  - **Internato**: "Consultas ilimitadas", "Próxima cobrança em …" e, se mensal, "Mudar para anual · economize R$ 120".
  - **Cancelada**: "Acesso até … Depois disso, você volta para o Livre." + "Reativar assinatura".
- **Lateral**: forma de pagamento (Cartão •••• 4242 / Pix) + o que está incluído (Internato); ou "O Internato libera" (Livre).
- **Pagamentos**: tabela Data | Descrição | Valor | Status (badge "Pago") | Recibo ("Baixar").
- "Cancelar assinatura" (danger) abre um modal: "Você mantém o acesso até … Seu histórico continua salvo." com os botões "Cancelar assinatura" / "Manter assinatura".
- Depois de assinar pela tela Assinar, aparece o banner teal-tint "Assinatura ativa. Consultas ilimitadas liberadas."

### 12. Assinar (`upgrade`)
"‹ Assinatura", título "Assinar o Internato", bloco de pagamento (max-width 600) + CTA, e o cartão ink "O que muda" ao lado. "Processando…" por cerca de 1.2s, depois volta para Assinatura com o banner.

### Regras do plano Livre (gating)
- Sidebar: cartão "Plano Livre · n de 3 consultas este mês", com barra e "Assinar o Internato ›".
- Ao tentar Gravar ou Nova consulta com 3/3 usadas, abre o modal: "Você usou as 3 consultas do mês". Ações: "Assinar o Internato" / "Agora não".
- Resultado: o Med-Score e o checklist no rail e a aba Exame físico viram um cartão bloqueado (borda tracejada `#C8CFCB`, eyebrow "PLANO INTERNATO", título, explicação e "Assinar o Internato").
- Foco na banca: o conteúdo inteiro vira um cartão bloqueado.
- O uso só é contado quando a análise termina.
- Tweak `plano` (Internato | Livre) troca o estado inicial do protótipo.

### Estado adicional
- `subscription`: `{ plan: free|pro, cycle: monthly|annual, status: active|canceled, renewsAt, paymentMethod: { type: card|pix, last4, exp } }`
- `usage`: `{ used, limit: 3, resetsAt }`, só no Livre.
- `invoices[]`: `{ date, description, amount, status, receiptUrl }`
- O cartão nunca toca o backend próprio: tokenize com o gateway escolhido.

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
- **Gravação**: `status: idle|recording|paused`, `elapsedSec`, blob/chunks de áudio. Não há transcrição em tempo real: o áudio só é enviado ao finalizar.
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
- `design/ClinWise Web.dc.html`: app web completo (13 telas, com cadastro, assinatura e pagamento; protótipo navegável).
- `design/ClinWise App.dc.html`: índice navegável das 22 telas mobile.
- `design/ClinWiseScreen.dc.html`: todas as telas mobile e sua lógica.
- `design/support.js`, `design/image-slot.js`: runtime necessário só para abrir os protótipos. Não portar.
- `reference/`: API, modelo de dados, arquitetura e **ClinWise Fluxo de Abertura de Conta.dc.html** (especificação do cadastro web + mobile).
- `tokens/theme.ts`: tema de React Native.
