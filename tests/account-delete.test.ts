import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/account/delete/route";

const state = vi.hoisted(() => ({ email: "", deleted: [] as string[] }));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: { id: "u1", email: state.email } }, error: null }),
      signOut: async () => ({ error: null }),
    },
  }),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createSupabaseAdminClient: () => ({
    auth: {
      admin: {
        deleteUser: async (id: string) => {
          state.deleted.push(id);
          return { error: null };
        },
      },
    },
  }),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({ auth: { signInWithPassword: async () => ({ error: null }) } }),
}));

const post = () =>
  POST(
    new Request("http://localhost", { method: "POST", body: JSON.stringify({ password: "pw" }) })
  );

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://supabase.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
  vi.stubEnv("NEXT_PUBLIC_DEMO_EMAIL", "demo.student@dreampath.example");
  state.deleted = [];
});

describe("POST /api/account/delete", () => {
  it("refuses to delete the shared demo account", async () => {
    state.email = "Demo.Student@dreampath.example";
    const res = await post();
    expect(res.status).toBe(403);
    expect(state.deleted).toEqual([]);
  });

  it("still deletes a student's own account", async () => {
    state.email = "p05@dreampath.example";
    const res = await post();
    expect(res.status).toBe(200);
    expect(state.deleted).toEqual(["u1"]);
  });
});
