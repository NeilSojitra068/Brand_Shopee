import { createClient } from "@/lib/supabase/client";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "")
  .trim()
  .replace(/\/+$/, "");

export function getApiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath;
}

async function getValidAccessToken(forceRefresh = false): Promise<string | null> {
  const supabase = createClient();
  if (!supabase) return null;

  if (forceRefresh) {
    const { data, error } = await supabase.auth.refreshSession();
    if (error) return null;
    return data.session?.access_token ?? null;
  }

  const { data } = await supabase.auth.getSession();
  const session = data.session;
  if (!session) return null;

  const expiresAtMs = (session.expires_at ?? 0) * 1000;
  const isExpiringSoon = expiresAtMs > 0 && expiresAtMs - Date.now() < 60_000;

  if (isExpiringSoon) {
    const { data: refreshed, error } = await supabase.auth.refreshSession();
    if (!error && refreshed.session?.access_token) {
      return refreshed.session.access_token;
    }
  }

  return session.access_token;
}

/**
 * Authenticated fetch wrapper for owner/admin API calls.
 * Attaches the Supabase Bearer JWT and retries once on 401 after refreshing the session.
 */
export async function adminFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const url = getApiUrl(path);
  const token = await getValidAccessToken(false);

  const buildHeaders = (accessToken: string | null): Headers => {
    const headers = new Headers(init.headers);
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
    return headers;
  };

  let response = await fetch(url, {
    ...init,
    headers: buildHeaders(token),
  });

  if (response.status === 401 && token) {
    const refreshedToken = await getValidAccessToken(true);
    if (refreshedToken && refreshedToken !== token) {
      response = await fetch(url, {
        ...init,
        headers: buildHeaders(refreshedToken),
      });
    }
  }

  return response;
}
