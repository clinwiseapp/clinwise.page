import { isAccessTokenExpiring } from "@/lib/api/decodeAccessToken";

/**
 * Coordenação da sessão entre abas.
 *
 * O backend rotaciona o refresh token a cada uso e trata o reuso como roubo (revoga a família
 * inteira). Duas abas renovando ao mesmo tempo com o mesmo cookie derrubariam a sessão.
 * Por isso:
 * - o refresh roda dentro de um Web Lock (`navigator.locks`), um de cada vez entre abas;
 * - quem renova avisa as outras abas pelo BroadcastChannel, com o access token novo;
 * - quem estava esperando o lock e já recebeu um token válido não chama o backend.
 *
 * O access token só fica em memória. O BroadcastChannel é da mesma origem e não sai do navegador.
 */

const LOCK_NAME = "clinwise-auth-refresh";
const CHANNEL_NAME = "clinwise-auth";
const MARGIN_SECONDS = 60;

type SessionMessage =
  | { type: "token"; accessToken: string }
  | { type: "signed-out" };

let channel: BroadcastChannel | null = null;
let latestToken: string | null = null;

function getChannel() {
  if (!channel && typeof BroadcastChannel !== "undefined") {
    channel = new BroadcastChannel(CHANNEL_NAME);
  }

  return channel;
}

/** Recebe os avisos das outras abas. Devolve a função para cancelar. */
export function subscribeSession(handlers: { onToken: (token: string) => void; onSignedOut: () => void }) {
  const ch = getChannel();

  if (!ch) {
    return () => undefined;
  }

  const listener = (event: MessageEvent<SessionMessage>) => {
    if (event.data?.type === "token") {
      latestToken = event.data.accessToken;
      handlers.onToken(event.data.accessToken);
    } else if (event.data?.type === "signed-out") {
      latestToken = null;
      handlers.onSignedOut();
    }
  };

  ch.addEventListener("message", listener);
  return () => ch.removeEventListener("message", listener);
}

export function broadcastToken(accessToken: string) {
  latestToken = accessToken;
  getChannel()?.postMessage({ type: "token", accessToken } satisfies SessionMessage);
}

export function broadcastSignedOut() {
  latestToken = null;
  getChannel()?.postMessage({ type: "signed-out" } satisfies SessionMessage);
}

/**
 * Executa `refresh` com exclusão entre abas. Se, ao conseguir o lock, outra aba já tiver
 * publicado um access token válido, devolve esse token sem chamar o backend.
 */
export async function withRefreshLock(refresh: () => Promise<string>): Promise<string> {
  const run = async () => {
    if (latestToken && !isAccessTokenExpiring(latestToken, MARGIN_SECONDS)) {
      return latestToken;
    }

    const token = await refresh();
    broadcastToken(token);
    return token;
  };

  if (typeof navigator !== "undefined" && navigator.locks?.request) {
    return navigator.locks.request(LOCK_NAME, run);
  }

  // Navegador sem Web Locks (raro): segue só com o single-flight da aba.
  return run();
}
