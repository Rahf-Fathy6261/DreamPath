import { signOutStudent } from "@/features/auth/authActions";
import { clearLocalStudentData, restartAt } from "@/features/auth/resetLocalData";
import { useProfileStore } from "@/features/profile/useProfileStore";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

/** Ends the Supabase session, removing it from this device even when the network is down. */
export async function endSession(): Promise<void> {
  try {
    await signOutStudent();
  } catch {
    // The local sign-out below still has to run.
  }
  try {
    await createSupabaseBrowserClient()?.auth.signOut({ scope: "local" });
  } catch {
    // The session has already been removed from this device.
  }
}

/**
 * Signs the student out. Cloud accounts keep their data online, so this device is cleared.
 * Without an account the local progress is the only copy, so it is kept.
 */
export async function signOutAndRestart(hasCloudSession: boolean): Promise<void> {
  if (hasCloudSession) {
    await endSession();
    clearLocalStudentData();
  } else {
    useProfileStore.getState().setIsOnboarded(false);
  }
  restartAt("/onboarding");
}

/** For after an account or local data is deleted. Nothing here may write to a store. */
export async function wipeDeviceAndRestart(): Promise<void> {
  await endSession();
  clearLocalStudentData();
  restartAt("/onboarding");
}
