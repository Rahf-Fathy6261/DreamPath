"use client";

import React, { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button, Card, Modal, PageHeader } from "@/components/ui";
import type { ParticipantAccount } from "@/features/admin/participants";

// For the research team only, so the text is in English and not in the student dictionaries.
const STATUS_ERRORS: Record<number, string> = {
  401: "That password is wrong.",
  503: "The admin page isn't set up. Check ADMIN_PASSWORD, the service role key and the demo password in the hosting settings.",
};

const formatDate = (value: string) =>
  new Date(value).toLocaleString("en-MY", { dateStyle: "medium", timeStyle: "short" });

export function ResetAccountsView() {
  const [password, setPassword] = useState("");
  const [accounts, setAccounts] = useState<ParticipantAccount[] | null>(null);
  const [selected, setSelected] = useState<ParticipantAccount | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const send = async (reset?: string): Promise<boolean> => {
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const response = await fetch("/api/admin/participants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, reset }),
      });
      if (!response.ok) {
        setError(STATUS_ERRORS[response.status] ?? "That didn't work. Try again.");
        return false;
      }
      setAccounts(((await response.json()) as { accounts: ParticipantAccount[] }).accounts);
      return true;
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    if (!selected) return;
    if (await send(selected.id)) {
      setDone(`${selected.id} is reset. Sign in to it again on the test device.`);
      setSelected(null);
    }
  };

  const errorText = error && (
    <p role="alert" className="text-sm font-semibold text-error">
      {error}
    </p>
  );

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-4 sm:p-8">
      <PageHeader
        title="Reset test accounts"
        subtitle="For the usability testing team. Only P01 to P22 can be reset."
      />

      {!accounts ? (
        <Card>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send();
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="text-sm font-bold text-on-surface">
                Admin password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-hairline bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>
            {errorText}
            <Button type="submit" loading={busy}>
              Show accounts
            </Button>
          </form>
        </Card>
      ) : (
        <>
          <p
            role="status"
            className="sticky top-4 z-10 rounded-xl border border-hairline bg-surface-container-lowest px-4 py-3 text-sm font-semibold text-on-surface shadow-card empty:hidden"
          >
            {done}
          </p>
          <Card padding="none" className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-hairline text-on-surface-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Account
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    XP
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Last sign-in
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Reset</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.id} className="border-b border-hairline last:border-0">
                    <th scope="row" className="px-4 py-2.5 font-bold">
                      {account.id}
                    </th>
                    <td className="px-4 py-2.5">{account.totalXp ?? "Missing"}</td>
                    <td className="px-4 py-2.5">
                      {account.lastSignInAt ? formatDate(account.lastSignInAt) : "Never"}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Button
                        size="sm"
                        variant="secondary"
                        aria-label={`Reset ${account.id}`}
                        onClick={() => {
                          setError(null);
                          setSelected(account);
                        }}
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        Reset
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}

      <Modal
        open={selected !== null}
        onClose={() => {
          if (!busy) setSelected(null);
        }}
        title={`Reset ${selected?.id}?`}
        description={`Its ${selected?.totalXp ?? 0} XP and all its progress will be deleted. This can't be undone. If a student really used this account, save their results first.`}
      >
        <div className="space-y-4">
          {errorText}
          <div className="flex justify-end gap-2.5">
            <Button variant="secondary" disabled={busy} onClick={() => setSelected(null)}>
              Cancel
            </Button>
            <Button
              loading={busy}
              onClick={handleReset}
              className="bg-error text-on-error hover:bg-error hover:opacity-90"
            >
              Reset {selected?.id}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
