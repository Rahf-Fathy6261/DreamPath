import { beforeEach, expect, it, vi } from "vitest";
import { getDataOwner, setDataOwner } from "@/features/auth/dataOwner";
import { useGuideStore } from "@/features/guide/useGuideStore";
import { useOnboardingDraft } from "@/features/onboarding/useOnboardingDraft";
import { startDemoStudent } from "@/features/onboarding/useDemoEntry";
import { useProfileStore } from "@/features/profile/useProfileStore";
import { useProgressionStore } from "@/features/progression/useProgressionStore";

const auth = vi.hoisted(() => ({ signOut: vi.fn(), signInWithPassword: vi.fn() }));

vi.mock("@/lib/supabase/client", () => ({
  isSupabaseConfigured: () => true,
  createSupabaseBrowserClient: () => ({ auth }),
}));

beforeEach(() => {
  vi.stubGlobal("window", { localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
  auth.signOut.mockReset().mockResolvedValue({ error: null });
  auth.signInWithPassword.mockReset();
  // What the last person on this device left behind.
  setDataOwner("earlier-student");
  useProfileStore.setState({ nickname: "Aiman", educationLevel: "Form 5", isOnboarded: true });
  useProgressionStore.setState({ totalXp: 170, completedActivityIds: ["lesson-1"] });
  useGuideStore.setState({ status: "done" });
});

it("starts every demo at 0 with no account", async () => {
  await startDemoStudent();

  expect(auth.signInWithPassword).not.toHaveBeenCalled();
  expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  expect(getDataOwner()).toBeNull();
  expect(useProgressionStore.getState()).toMatchObject({ totalXp: 0, completedActivityIds: [] });
  expect(useProfileStore.getState()).toMatchObject({
    nickname: "Demo Student",
    educationLevel: "Form 2",
    favouriteSubjects: ["Mathematics", "Computing & Tech"],
    leaderboardOptIn: false,
    isOnboarded: false,
  });
  expect(useOnboardingDraft.getState()).toMatchObject({
    educationLevel: "Form 2",
    quizAnswers: {},
  });
  expect(useGuideStore.getState().status).toBe("new");
});

it("still starts when the network is down", async () => {
  auth.signOut.mockRejectedValue(new TypeError("Failed to fetch"));
  await startDemoStudent();
  expect(useProgressionStore.getState().totalXp).toBe(0);
});
