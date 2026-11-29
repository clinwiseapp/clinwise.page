# ClinWise · App web (dentro deste projeto)

A landing e o app web são o mesmo projeto Next.js, publicados juntos na Vercel. O app mobile
(`clinwise.client.mobile`, Expo) continua separado. Os tipos, os serviços e as regras de sessão foram
portados de lá.

> Este repositório é **público**. Nada de chave, senha, URL SAS ou `.env` aqui: as variáveis ficam no
> `.env.local` (ignorado pelo git) e em *Settings → Environment Variables* na Vercel.

## Rotas

| Rota | O quê | Tela do protótipo |
|---|---|---|
| `/` | landing | — |
| `/entrar` | login | bottom sheet de login |
| `/cadastro` (`#email=` da landing; `?etapa=banca` na retomada) | cadastro em etapas | 03–10 |
| `/inicio` | Início | 11–12 |
| `/gravar` · `/enviar` | gravar no navegador · enviar arquivo | 14 · 15 |
| `/consultas/[id]/processando` | progresso | 16 |
| `/consultas/[id]` | resultado (4 abas) | 17–20 |
| `/estudo` · `/perfil` | foco na banca · perfil | 21 · 22 |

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

Na Vercel, aponte *Preview* para a homologação e *Production* para a produção. Os *Preview deployments* de
um repositório público ficam acessíveis por URL.

**Nunca no front nem na Vercel:** chave do Storage, chave privada do JWT, chaves do Azure OpenAI e do Speech,
senha do Postgres. Elas ficam só nos *secrets* do Container App.

## Pendências para o app funcionar de ponta a ponta

1. **CORS no Blob Storage** (*Resource sharing (CORS)* → *Blob service*):
   - origem: o domínio do site (e `http://localhost:3000` só onde for ambiente de teste);
   - métodos: `PUT, OPTIONS`;
   - headers permitidos: `content-type,x-ms-blob-type,x-ms-version`;
   - headers expostos: `etag,x-ms-request-id`;
   - max age: `3600`.

   No Azurite local, aplicar a mesma regra.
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

## Telas a portar do mobile

Prontas: `/entrar` e o topo da `/inicio`. As outras rotas têm um `ScreenPlaceholder`.

Ao portar, lembre que:
- o `Alert.alert` vira diálogo próprio;
- na gravação, a duração vem do recorder, porque o webm do MediaRecorder costuma informar `Infinity`;
- vale avisar no `beforeunload` durante a gravação e usar a Wake Lock API;
- o microfone exige HTTPS (ou `localhost`).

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
