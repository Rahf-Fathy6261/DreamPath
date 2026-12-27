import { clearLocalStudentData } from "@/features/auth/resetLocalData";
import { useGuideStore } from "@/features/guide/useGuideStore";
import { useReadStore } from "@/features/notifications/useNotifications";
import { useProfileStore } from "@/features/profile/useProfileStore";
import { useProgressionStore } from "@/features/progression/useProgressionStore";
import { useSettingsStore } from "@/features/settings/useSettingsStore";

/**
 * Gives a newly registered or demo student a clean browser: no earlier XP, skills or career, and
 * Dreamy's guide starts again. Settings, including the chosen language, are kept. Done in memory
 * (no reload) so onboarding can continue.
 */
export function resetStudentStores(): void {
  const settings = useSettingsStore.getState();
  clearLocalStudentData();
  // Writing the settings back saves them again after the clear above.
  useSettingsStore.setState(settings, true);
  useProfileStore.setState(useProfileStore.getInitialState(), true);
  useProgressionStore.setState(useProgressionStore.getInitialState(), true);
  useReadStore.setState(useReadStore.getInitialState(), true);
  useGuideStore.setState(useGuideStore.getInitialState(), true);
}
