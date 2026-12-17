import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Context, Next } from "hono";

export type AppVariables = {
  supabase: SupabaseClient;
  userId: string;
};

export type SupabaseClientFactory = (accessToken: string) => SupabaseClient | null;

function defaultSupabaseClientFactory(accessToken: string): SupabaseClient | null {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  return token.length > 0 ? token : null;
}

export function createRequireOwner(
  clientFactory: SupabaseClientFactory = defaultSupabaseClientFactory
) {
  return async function requireOwner(
    c: Context<{ Variables: AppVariables }>,
    next: Next
  ) {
    const token = extractBearerToken(c.req.header("Authorization"));
    if (!token) {
      return c.json({ error: "Authentication required." }, 401);
    }

    const supabase = clientFactory(token);
    if (!supabase) {
      return c.json({ error: "Supabase is not configured on the server." }, 503);
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return c.json({ error: "Authentication required." }, 401);
    }

    const { data: profile, error: profError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profError || profile?.role !== "owner") {
      return c.json({ error: "Forbidden: Owner access required." }, 403);
    }

    c.set("supabase", supabase);
    c.set("userId", user.id);
    await next();
  };
}

export const requireOwner = createRequireOwner();
