import { useState } from "react";
import { useRouter } from "next/navigation";
import { resetStudentStores } from "@/features/onboarding/resetStudentStores";
import { useOnboardingDraft } from "@/features/onboarding/useOnboardingDraft";
import { resetAccountLoads } from "@/features/progression/sync";
import { endSession } from "@/features/settings/accountActions";

/** Always a new student at 0 XP, kept in this browser only: a shared account would keep old progress. */
export async function startDemoStudent(): Promise<void> {
  await endSession();
  resetAccountLoads();
  // The stores' starting values are the demo student.
  resetStudentStores();
  useOnboardingDraft.getState().loadDemoStudent();
}

/** The "Demo Student" button, shared by the landing page and the first onboarding step. */
export function useDemoEntry() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const startDemo = async () => {
    setSubmitting(true);
    await startDemoStudent();
    setSubmitting(false);
    router.push("/onboarding/invite");
  };

  return { startDemo, submitting };
}
