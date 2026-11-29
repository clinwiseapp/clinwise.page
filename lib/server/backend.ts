import "server-only";

/**
 * Acesso do servidor do Next (BFF) ao backend. Só roda em route handlers.
 *
 * `API_URL` é variável de SERVIDOR (sem NEXT_PUBLIC_): não entra no bundle do navegador.
 * Ela não é um segredo, mas assim o endereço do backend não precisa ser público.
 */
export function apiUrl(): string {
  const url = process.env.API_URL;

  if (!url) {
    throw new Error("API_URL não configurada.");
  }

  return url.replace(/\/+$/, "");
}

/** Limite do backend para X-Device-Name (AuthModule.DeviceNameMaxLength = 120). */
const DEVICE_NAME_MAX = 120;

/**
 * "Chrome - Windows", "Safari - iOS"… Sem versão, só para a lista de sessões.
 * Só ASCII: header HTTP com byte fora do ASCII faz o Kestrel responder 400 sem corpo.
 */
export function deviceNameFromUserAgent(userAgent: string | null): string {
  const ua = userAgent ?? "";

  const browser =
    /Edg\//.test(ua) ? "Edge" :
    /OPR\//.test(ua) ? "Opera" :
    /Firefox\//.test(ua) ? "Firefox" :
    /Chrome\//.test(ua) ? "Chrome" :
    /Safari\//.test(ua) ? "Safari" :
    "Navegador";

  const os =
    /iPhone|iPad|iPod/.test(ua) ? "iOS" :
    /Android/.test(ua) ? "Android" :
    /Windows/.test(ua) ? "Windows" :
    /Mac OS X/.test(ua) ? "macOS" :
    /Linux/.test(ua) ? "Linux" :
    "web";

  return `${browser} - ${os}`.slice(0, DEVICE_NAME_MAX);
}

export type BackendResponse = {
  status: number;
  body: unknown;
};

/** POST JSON no backend. Falha de rede vira 502 com ProblemDetails, como o app espera. */
export async function postToBackend(path: string, body: unknown, request: Request): Promise<BackendResponse> {
  try {
    const response = await fetch(`${apiUrl()}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Client-Kind": "web",
        "X-Device-Name": deviceNameFromUserAgent(request.headers.get("user-agent")),
      },
      body: JSON.stringify(body ?? {}),
      cache: "no-store",
    });

    const text = await response.text();
    let parsed: unknown = null;

    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = null;
    }

    return { status: response.status, body: parsed };
  } catch {
    return { status: 502, body: { title: "BadGateway", status: 502 } };
  }
}
