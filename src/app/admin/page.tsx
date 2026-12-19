import type { Metadata } from "next";
import { ResetAccountsView } from "@/features/admin/ResetAccountsView";

export const metadata: Metadata = {
  title: "DreamPath admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <ResetAccountsView />;
}
