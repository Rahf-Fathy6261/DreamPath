import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/admin/participants/route";

const PASSWORD = "a-long-admin-password";

interface FakeUser {
  id: string;
  email: string;
  last_sign_in_at?: string;
}

const db = vi.hoisted(() => ({
  users: [] as { id: string; email: string; last_sign_in_at?: string }[],
  xp: new Map<string, number>(),
  profiles: [] as string[],
  failCreate: false,
}));

vi.mock("@/lib/supabase/admin", () => ({
  createSupabaseAdminClient: () => ({
    auth: {
      admin: {
        listUsers: async () => ({ data: { users: [...db.users] }, error: null }),
        deleteUser: async (id: string) => {
          db.users = db.users.filter((user) => user.id !== id);
          db.xp.delete(id);
          return { error: null };
        },
        createUser: async ({ email }: { email: string }) => {
          if (db.failCreate) return { data: { user: null }, error: new Error("offline") };
          const user: FakeUser = { id: `new-${email}`, email };
          db.users.push(user);
          return { data: { user }, error: null };
        },
      },
    },
    from: (table: string) => ({
      select: () => ({
        in: async () => ({
          data: [...db.xp].map(([id, total_xp]) => ({ id, total_xp })),
          error: null,
        }),
      }),
      insert: async (row: { id: string; username?: string }) => {
        if (table === "user_progress") db.xp.set(row.id, 0);
        if (table === "profiles") db.profiles.push(row.username!);
        return { error: null };
      },
    }),
  }),
}));

const post = (body: unknown) =>
  POST(new Request("http://localhost", { method: "POST", body: JSON.stringify(body) }));

beforeEach(() => {
  vi.stubEnv("ADMIN_PASSWORD", PASSWORD);
  vi.stubEnv("NEXT_PUBLIC_DEMO_PASSWORD", "dummy-account-password");
  vi.spyOn(console, "error").mockImplementation(() => {});
  db.users = [
    { id: "old-18", email: "p18@dreampath.example", last_sign_in_at: "2026-12-18T16:54:22Z" },
    { id: "real", email: "student@example.com" },
  ];
  db.xp = new Map([
    ["old-18", 296],
    ["real", 500],
  ]);
  db.profiles = [];
  db.failCreate = false;
});

describe("the admin endpoint that resets usability test accounts", () => {
  it("refuses a wrong password and changes nothing", async () => {
    const response = await post({ password: "a-wrong-admin-password", reset: "P18" });

    expect(response.status).toBe(401);
    expect(db.xp.get("old-18")).toBe(296);
  });

  it("stays closed when the admin password is missing or short", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "");
    expect((await post({ password: "" })).status).toBe(503);
    vi.stubEnv("ADMIN_PASSWORD", "short");
    expect((await post({ password: "short" })).status).toBe(503);
  });

  it("lists P01 to P22 and nobody else", async () => {
    const { accounts } = await (await post({ password: PASSWORD })).json();

    expect(accounts).toHaveLength(22);
    expect(accounts[17]).toEqual({
      id: "P18",
      totalXp: 296,
      lastSignInAt: "2026-12-18T16:54:22Z",
    });
    expect(accounts[0]).toEqual({ id: "P01", totalXp: null, lastSignInAt: null });
  });

  it("replaces the account, so an old browser cannot put its progress back", async () => {
    const response = await post({ password: PASSWORD, reset: "P18" });
    const { accounts } = await response.json();

    expect(accounts[17]).toEqual({ id: "P18", totalXp: 0, lastSignInAt: null });
    expect(db.users.some((user) => user.id === "old-18")).toBe(false);
    expect(db.profiles).toEqual(["P18"]);
    expect(db.xp.get("real")).toBe(500);
  });

  it("never accepts an account outside the test accounts", async () => {
    for (const reset of ["P23", "p18", "student@example.com", "Demo Student"]) {
      expect((await post({ password: PASSWORD, reset })).status).toBe(400);
    }
    expect(db.users).toHaveLength(2);
  });

  it("can be run again after stopping halfway", async () => {
    db.failCreate = true;
    expect((await post({ password: PASSWORD, reset: "P18" })).status).toBe(500);

    db.failCreate = false;
    const { accounts } = await (await post({ password: PASSWORD, reset: "P18" })).json();
    expect(accounts[17].totalXp).toBe(0);
  });
});
