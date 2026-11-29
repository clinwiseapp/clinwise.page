# ClinWise · App web (dentro deste projeto)

A landing e o app web são o mesmo projeto Next.js, publicados juntos na Vercel. O app mobile
(`clinwise.client.mobile`, Expo) continua separado. Os tipos, os serviços e as regras de sessão foram
portados de lá.

> Este repositório é **público**. Nada de chave, senha, URL SAS ou `.env` aqui: as variáveis ficam no
> `.env.local` (ignorado pelo git) e em *Settings → Environment Variables* na Vercel.

## Rotas

O visual do app segue o handoff de design em `docs/design_handoff_clinwise_app/` (README e
`design/ClinWise Web.dc.html`): Manrope, sidebar escura flutuante e recolhível (212px ↔ 76px, escolha guardada no navegador), só tema claro. Os tokens estão no
`tailwind.config.ts` (`line`, `tone`, `night`, `teal`, `warn`, `positive`) e as peças em `components/app/ui.tsx`.

| Rota | O quê | Tela do protótipo web |
|---|---|---|
| `/` | landing | — |
| `/entrar` | login | 1 · Entrar |
| `/cadastro` (`#email=` da landing; `?etapa=banca` na retomada) | criar conta: Sua conta → Banca e padrão → Plano → Criando a conta (sem Pagamento até existir gateway; a conta nasce no Livre) | 10 · Criar conta (`reference/ClinWise Fluxo de Abertura de Conta.dc.html`) |
| `/inicio` | Início | 2 · Início |
| `/nova` (`?especialidade=`) | especialidade, gravar ou enviar arquivo | 3 · Nova consulta |
| `/gravar` (`?especialidade=`) | gravação no navegador | 4 · Gravação |
| `/enviar` | redireciona para `/nova` | — |
| `/consultas/[id]/processando` | progresso | 5 · Processando |
| `/consultas/[id]` | resultado (Anamnese, Hipóteses, Exame físico + Med-Score ao lado) | 6 · Resultado |
| `/historico` | histórico com busca e filtro | 7 · Histórico |
| `/estudo` · `/perfil` | foco na banca · perfil | 8 · 9 |
| `/assinatura` | plano, uso do mês e renovação (só leitura; `GET /me/subscription`). Assinar, cancelar e pagamentos esperam o gateway | 11 · Assinatura |

`app/(product)` tem os providers (React Query e sessão) e fica fora do índice de busca.
`app/(product)/(app)` é a área logada (`AppShell`).

## Como as chamadas saem do navegador

```
navegador ──► /api/auth/{login,signup,refresh,logout}  (route handler, BFF)  ──► API /v1/auth/*
          ──► /api/v1/*                                  (rewrite do Next)     ──► API /v1/*
          ──► PUT <storage>/…?sig=…                      (direto, URL SAS)     ──► Blob Storage
```

- **Mesmo domínio para a API.** O rewrite de `/api/v1/*` em `next.config.mjs` evita o CORS na API, e o
  endereço do backend (`API_URL`, variável de servidor) não vai para o bundle.
- **`/api/v1/auth/*` é bloqueado** no `middleware.ts`. Login e refresh só passam pelo BFF.
- **Upload direto no storage.** O áudio (até 60 min) não passa pela Vercel, que tem limite de corpo nas
  functions. Isso exige **CORS no serviço Blob** para a origem do site (ver "Pendências").
- O header `X-Client-Kind: web` vai em toda chamada. O backend grava `client = web` no refresh token e no
  consentimento. O BFF envia `X-Device-Name` como `Chrome - Windows`: **só ASCII**, porque um byte fora do
  ASCII faz o Kestrel responder 400 sem corpo.

## Sessão

- **Refresh token:** fica no cookie `cw_rt`, com `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api/auth` e
  validade de 30 dias. O JavaScript não lê o cookie, e o navegador só o envia ao BFF. A resposta do BFF nunca
  traz o refresh token.
- **Marca de sessão:** o cookie `cw_signed=1` não carrega nenhum dado. O middleware usa para redirecionar e o
  app usa para decidir se tenta o refresh ao carregar.
- **Access token:** fica só em memória (`Service`). É renovado com 60 s de folga e também ao receber 401,
  sempre pela renovação única.
- **Várias abas:** o backend revoga a família inteira se o mesmo refresh token for usado duas vezes. Por isso
  o refresh roda num Web Lock (`lib/session/refreshLock.ts`), e quem renova avisa as outras abas pelo
  BroadcastChannel. Login e logout também se propagam entre abas.
- **CSRF:** além do `SameSite=Strict`, o BFF recusa POST cujo `Origin` não seja o próprio site.
- **Redirecionamento aberto:** o `?next=` do login só aceita caminho interno.

## Variáveis

| Variável | Onde é lida | Pública? |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | build (metadata, sitemap) | sim |
| `NEXT_PUBLIC_FEATURES` | build (`lib/config/features.ts`) | sim |
| `API_URL` | build (rewrite) **e** runtime (BFF) | não vai ao navegador (não é segredo) |
| `STORAGE_ORIGIN` | build (CSP `connect-src`) | sim (aparece no header) |

Na Vercel, aponte *Preview* para a homologação e *Production* para a produção (passo a passo em
"Deploy na Vercel", abaixo). Os *Preview deployments* de
um repositório público ficam acessíveis por URL.

**Nunca no front nem na Vercel:** chave do Storage, chave privada do JWT, chaves do Azure OpenAI e do Speech,
senha do Postgres. Elas ficam só nos *secrets* do Container App.

## Deploy na Vercel: variáveis de ambiente

> Este repositório é público: aqui ficam só nomes e exemplos. Os **valores reais** de cada ambiente estão em
> `clinwise.docs/homologacao-azure-2026-11.md` (seção 13).

### Por que as variáveis importam duas vezes

```
git push ──► Vercel faz o BUILD (next build) ──► deploy no ar (EXECUÇÃO: route handlers, middleware)
              lê NEXT_PUBLIC_*, API_URL e          lê API_URL a cada login/refresh (BFF)
              STORAGE_ORIGIN e grava no pacote
```

- **No build:** o `next.config.mjs` grava o rewrite `/api/v1/* → API_URL` e o CSP (com `STORAGE_ORIGIN`). As
  `NEXT_PUBLIC_*` entram no JavaScript do navegador.
- **Na execução:** o BFF (`app/api/auth/[action]/route.ts`) lê `API_URL` a cada chamada.
- **Consequência:** criar ou alterar uma variável **não muda o site que já está no ar**. É preciso um **build novo**
  (Redeploy ou novo push).

### Secret ou Config?

Ao adicionar uma variável (*Settings → Environment Variables → Add*), a Vercel pergunta o tipo:

| Tipo | Quando usar | Neste projeto |
|---|---|---|
| **Config** | Valores não sensíveis; continuam legíveis para quem tem acesso ao projeto | `API_URL`, `STORAGE_ORIGIN`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_FEATURES` |
| **Secret** | Senhas, chaves de API e tokens; o valor nunca mais aparece depois de salvo | Nenhuma por enquanto. No futuro, por exemplo, uma chave compartilhada entre o BFF e a API (nunca com `NEXT_PUBLIC_`) |

Os dois tipos funcionam igual no build e na execução. A diferença é só se dá para ver o valor depois.

**Regra de ouro:** uma variável `NEXT_PUBLIC_*` **nunca** pode ser Secret nem conter segredo, porque ela vai para o
JavaScript que qualquer visitante baixa.

### Passo a passo

1. *Vercel → projeto → **Settings → Environment Variables** → Add Environment Variable*.
2. Para cada linha da tabela abaixo:
   - **Type:** Config.
   - **Key:** o nome exato, em maiúsculas e sem espaços. O `CLIENT_KEY…` que aparece no campo é só um exemplo.
   - **Value:** sem aspas e sem barra no fim.
   - **Environments:** conforme a tabela.
   - **Note** (opcional): de onde vem o valor (ex.: "API de homologação, Container App").

   | Key | Exemplo de valor | Environments |
   |---|---|---|
   | `API_URL` | `https://<api>/v1` | Production e Preview |
   | `STORAGE_ORIGIN` | `https://<conta>.blob.core.windows.net` | Production e Preview |
   | `NEXT_PUBLIC_SITE_URL` | `https://www.<dominio>` | Production |
   | `NEXT_PUBLIC_FEATURES` (opcional) | `nota,banca` (padrão) | Production e Preview |

3. **Save** em cada uma.
4. **Redeploy:** *Deployments* → último deploy → **⋯ → Redeploy**. Espere o status **Ready**, que leva cerca de 1 a 2 min.
   Para o *Preview*, um push em outra branch já gera o build com as variáveis.

### Como conferir

```bash
SITE=https://www.<dominio>
curl -s $SITE/api/v1/bancas | head -c 120                                   # JSON {"value":{"items":[…
curl -s -D - -o /dev/null $SITE/ | grep -io "connect-src[^;]*"             # deve incluir a origem do storage
curl -s -X POST $SITE/api/auth/refresh -H "Origin: $SITE"                   # {"title":"Unauthorized"…} (sem cookie: esperado)
```
Na tela `/entrar`, um login com senha errada deve mostrar "E-mail ou senha incorretos." (resposta 401 da API).

### Diagnóstico

| Sintoma | Causa | O que fazer |
|---|---|---|
| `POST /api/auth/login` → **502** | `API_URL` ausente na execução, ou a Vercel não alcança a API (URL errada, sem `https`, API fora do ar) | Conferir o valor; abrir `<API_URL sem /v1>/v1/health` no navegador; Redeploy |
| `/api/v1/*` → **404** com a página do Next | O build foi feito **sem** `API_URL` (rewrite não gravado) | Conferir se a variável está no ambiente certo (Production/Preview) e fazer Redeploy |
| `connect-src 'self'` sem o storage | Build sem `STORAGE_ORIGIN` | Igual ao anterior |
| Login 403 `Forbidden` | POST sem `Origin` do próprio site (chamada de fora ou proxy que remove o header) | Normal para chamadas de fora; no navegador não acontece |
| Upload do áudio falha com erro de rede no navegador | Falta CORS no Blob Storage para a origem do site (no `npm run dev`, `http://localhost:3000`) | Pendência 1 abaixo |
| Local: login funciona, mas toda tela dá 401 "Sua sessão expirou" | `API_URL` mudou no `.env.local` com o `npm run dev` rodando. O BFF lê a variável a cada chamada e já usa a nova; o rewrite de `/api/v1/*` foi montado na partida e segue na antiga (ex.: backend local no Docker, que não reconhece o token da homologação) | Reiniciar o `npm run dev` |

**Ocorrido em 28/11/2026:** a primeira publicação do app web foi ao ar sem as variáveis. O login dava 502 e
`/api/v1/bancas`, 404. A solução foi cadastrar as variáveis como **Config** e fazer o **Redeploy**.

## Pendências para o app funcionar de ponta a ponta

1. **CORS no Blob Storage** (*Storage account* → *Settings* → *Resource sharing (CORS)* → aba **Blob service**):

   | Campo | Homologação (`stclinwisehml001`) | Produção (storage próprio) |
   |---|---|---|
   | Allowed origins | `http://localhost:3000,https://www.clinwiseapp.com.br` | `https://www.clinwiseapp.com.br` |
   | Allowed methods | `PUT, OPTIONS` | `PUT, OPTIONS` |
   | Allowed headers | `content-type,x-ms-blob-type,x-ms-version` | igual |
   | Exposed headers | `etag,x-ms-request-id` | igual |
   | Max age | `3600` | igual |

   Sem espaços entre os valores e sem barra no fim da origem. Se o portal recusar as duas origens juntas,
   crie uma linha por origem. No Azurite local, aplicar a mesma regra.

   **Quem depende da regra.** Só o **navegador** aplica CORS. Por isso:
   - **App web** (publicado ou local): sem a origem dele na regra, o PUT do áudio falha com erro de rede.
     O resto (login, histórico, resultado, perfil) funciona, porque passa pelo servidor do Next e não pelo storage.
   - **App mobile**: não é afetado. O app nativo não passa por CORS.
   - **`http://localhost:3000`**: só o app web rodando com `npm run dev` precisa dessa origem. Sem ela, o resto
     funciona localmente, mas o envio de áudio não.

   **Por que o `localhost` não é uma brecha.** O CORS não protege o storage: ele só impede que um site
   faça o envio pelo navegador de outra pessoa, e `curl`, Postman ou scripts o ignoram. O que protege é a
   **URL SAS** que a API emite:
   - só para usuário logado;
   - para um único blob, o da consulta;
   - só com permissão de criar e gravar (`sp=cw`: sem ler, listar nem apagar);
   - com validade de 15 minutos (`UploadUrlLifetime` em `AudioService`).

   Sem essa URL não se grava nada, e quem a tiver já consegue usá-la sem navegador. Mesmo assim, o storage de
   **produção** deve ter só o domínio do site. O `localhost` fica no de homologação, que é onde se testa.
2. **Formato de áudio da gravação:** o `MediaRecorder` grava em `audio/webm` (Opus) no Chrome, Edge e
   Firefox, e em `audio/mp4` no Safari.
   - O backend já aceita `audio/webm` e `audio/ogg` (`AudioMimeTypes` e o CHECK do banco).
   - A transcrição rápida do Azure Speech, usada pelo backend, aceita os dois sem conversão.
   - Antes do `POST /consultations`, use `normalizeAudioMime` (`lib/audio/mime.ts`): o backend recusa
     `audio/webm;codecs=opus`.
   - Nos bancos que já existem, aplicar `clinwise.database/migrations/2026-11-28_audio_mime_webm_ogg.sql`.
3. **IP do cliente no rate limit de `/auth`:** o login e o refresh saem da Vercel, então o backend vê o IP
   dela e todos os usuários dividem o mesmo limite. Opção: o BFF envia o IP do cliente num header assinado
   com um segredo compartilhado (variável **de servidor**, nunca `NEXT_PUBLIC_`), e o backend só confia
   nesse header com o segredo certo.
4. **Páginas `/termos` e `/privacidade`:** o consentimento LGPD do cadastro depende delas.
5. **CSP com nonce** no lugar de `'unsafe-inline'` em `script-src`.

## Diferenças em relação ao protótipo web

- **Sem transcrição ao vivo na gravação:** a API só transcreve depois de finalizar. O cartão da direita
  mostra dicas no lugar das falas, e o subtítulo do timer mostra o microfone em uso.
- **Sem coluna de duração** na Início e no Histórico: `GET /consultations` não devolve `durationSec` no resumo.
- **Banca dos sonhos** é trocada num diálogo no Perfil: os chips do Foco na banca não alteram o perfil (regra da API).
- **"Esqueci a senha"** vira um aviso: ainda não há recuperação de senha na API.
- **Foto do login:** pendente. O painel usa um gradiente sobre ink (ver o comentário em `app/(product)/entrar/page.tsx`).
- Abaixo de 768px a sidebar vira barra no topo e navegação inferior (o protótipo não cobre). A Assinatura fica só na sidebar do desktop.
- Ainda falta portar o cadastro (`/cadastro`, telas mobile 03–10).

## Como foi verificado (28/11/2026)

`tsc`, `next lint` e `next build` sem erros. Com `next start` contra a API local (Docker):
- `/inicio` sem sessão redireciona para `/entrar?next=%2Finicio`;
- `/api/v1/auth/login` devolve 404;
- `/api/v1/bancas` passa pelo proxy;
- POST sem `Origin` devolve 403;
- login inválido devolve o ProblemDetails do backend (`InvalidCredentials`);
- o cadastro grava os cookies e não devolve o refresh token no corpo;
- `/api/v1/me` com Bearer devolve 200;
- o refresh rotaciona o cookie;
- o reuso do cookie antigo devolve 401, limpa os cookies e revoga a família;
- o logout limpa os cookies;
- no banco, `identity.refresh_tokens.client = web` e `device_name = Chrome - Windows`.

Ainda não foi testado num navegador de verdade: a tela de login com o redirecionamento e o refresh
entre abas.
