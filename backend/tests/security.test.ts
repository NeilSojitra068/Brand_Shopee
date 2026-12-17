import test from "node:test";
import assert from "node:assert/strict";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createApp } from "../src/app.ts";
import {
  createRequireOwner,
  extractBearerToken,
} from "../src/middleware/requireOwner.ts";

function createMockSupabase(options: {
  userId?: string | null;
  authError?: boolean;
  role?: "owner" | "customer" | null;
  profileError?: boolean;
}) {
  return {
    auth: {
      async getUser() {
        if (options.authError || !options.userId) {
          return {
            data: { user: null },
            error: new Error("Invalid token"),
          };
        }
        return {
          data: { user: { id: options.userId } },
          error: null,
        };
      },
    },
    from(table: string) {
      if (table === "profiles") {
        return {
          select() {
            return {
              eq() {
                return {
                  async single() {
                    if (options.profileError || !options.role) {
                      return { data: null, error: new Error("Not found") };
                    }
                    return { data: { role: options.role }, error: null };
                  },
                };
              },
            };
          },
        };
      }
      if (table === "store_settings") {
        return {
          upsert(payload: Record<string, unknown>) {
            return {
              select() {
                return {
                  async single() {
                    return { data: payload, error: null };
                  },
                };
              },
            };
          },
        };
      }
      return {};
    },
    storage: {
      from() {
        return {
          async upload(path: string) {
            return { data: { path }, error: null };
          },
          getPublicUrl(path: string) {
            return {
              data: {
                publicUrl: `https://example.supabase.co/storage/v1/object/public/brand-shopee-media/${path}`,
              },
            };
          },
          async remove() {
            return { data: [], error: null };
          },
        };
      },
    },
  } as unknown as SupabaseClient;
}

test("extractBearerToken parses Bearer header safely", () => {
  assert.equal(extractBearerToken(undefined), null);
  assert.equal(extractBearerToken("Basic abc123"), null);
  assert.equal(extractBearerToken("Bearer "), null);
  assert.equal(extractBearerToken("Bearer jwt-token-123"), "jwt-token-123");
});

test("GET /health returns 200 without auth", async () => {
  const app = createApp({
    ownerMiddleware: createRequireOwner(() => null),
  });
  const res = await app.request("/health");
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
});

test("admin routes return 401 when Authorization header is missing or invalid", async () => {
  const app = createApp({
    ownerMiddleware: createRequireOwner(() =>
      createMockSupabase({ authError: true })
    ),
  });

  const missing = await app.request("/api/admin/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ store_name: "Brand Shopee" }),
  });
  assert.equal(missing.status, 401);

  const invalid = await app.request("/api/admin/settings", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer bad-token",
    },
    body: JSON.stringify({ store_name: "Brand Shopee" }),
  });
  assert.equal(invalid.status, 401);
});

test("admin routes return 403 for authenticated non-owner users", async () => {
  const app = createApp({
    ownerMiddleware: createRequireOwner(() =>
      createMockSupabase({ userId: "user-1", role: "customer" })
    ),
  });

  const res = await app.request("/api/admin/brands", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer customer-jwt",
    },
    body: JSON.stringify({ name: "Biba" }),
  });
  assert.equal(res.status, 403);
});

test("admin routes return 503 when Supabase env is missing", async () => {
  const app = createApp({
    ownerMiddleware: createRequireOwner(() => null),
  });

  const res = await app.request("/api/admin/settings", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer some-jwt",
    },
    body: JSON.stringify({ store_name: "Brand Shopee" }),
  });
  assert.equal(res.status, 503);
});

test("CORS allows configured Vercel origin and blocks unknown origins", async () => {
  const app = createApp({
    corsOrigin: "https://brand-shopee.vercel.app",
    ownerMiddleware: createRequireOwner(() =>
      createMockSupabase({ userId: "owner-1", role: "owner" })
    ),
  });

  const allowed = await app.request("/api/admin/settings", {
    method: "OPTIONS",
    headers: {
      Origin: "https://brand-shopee.vercel.app",
      "Access-Control-Request-Method": "PUT",
    },
  });
  assert.equal(
    allowed.headers.get("Access-Control-Allow-Origin"),
    "https://brand-shopee.vercel.app"
  );

  const blocked = await app.request("/api/admin/settings", {
    method: "OPTIONS",
    headers: {
      Origin: "https://evil.example.com",
      "Access-Control-Request-Method": "PUT",
    },
  });
  assert.equal(blocked.headers.get("Access-Control-Allow-Origin"), null);
});

test("admin routes reject invalid UUIDs, invalid JSON, and spoofed uploads", async () => {
  const app = createApp({
    ownerMiddleware: createRequireOwner(() =>
      createMockSupabase({ userId: "owner-1", role: "owner" })
    ),
  });

  const badUuid = await app.request("/api/admin/products/not-a-uuid", {
    method: "DELETE",
    headers: { Authorization: "Bearer owner-jwt" },
  });
  assert.equal(badUuid.status, 400);

  const badJson = await app.request("/api/admin/brands", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer owner-jwt",
    },
    body: "{invalid-json",
  });
  assert.equal(badJson.status, 400);

  const spoofedForm = new FormData();
  spoofedForm.append(
    "file",
    new File([Buffer.from("not-really-a-png")], "fake.png", {
      type: "image/png",
    })
  );
  spoofedForm.append("folder", "products");

  const spoofedUpload = await app.request("/api/admin/storage", {
    method: "POST",
    headers: { Authorization: "Bearer owner-jwt" },
    body: spoofedForm,
  });
  assert.equal(spoofedUpload.status, 400);

  const validPng = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);
  const validForm = new FormData();
  validForm.append(
    "file",
    new File([validPng], "real.png", { type: "image/png" })
  );
  validForm.append("folder", "products");

  const validUpload = await app.request("/api/admin/storage", {
    method: "POST",
    headers: { Authorization: "Bearer owner-jwt" },
    body: validForm,
  });
  assert.equal(validUpload.status, 200);
  const uploadJson = await validUpload.json();
  assert.match(uploadJson.storage_path, /^products\/.+\.png$/);
});
