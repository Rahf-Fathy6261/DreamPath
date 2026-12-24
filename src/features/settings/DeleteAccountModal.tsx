"use client";

import React, { useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { Button, Modal } from "@/components/ui";
import { copy as settingsCopy } from "@/content/i18n/sections/settings";
import { wipeDeviceAndRestart } from "@/features/settings/accountActions";
import { useLocale } from "@/lib/useLocale";

export interface DeleteAccountModalProps {
  open: boolean;
  onClose: () => void;
  isSupabaseSession: boolean;
}

type ErrorKey = keyof (typeof settingsCopy)["en"]["deleteModal"]["errors"];

/** The API answers in English, so students see a translated message chosen by status code. */
const STATUS_ERRORS: Record<number, ErrorKey> = {
  400: "badRequest",
  401: "unauthorized",
  403: "sharedAccount",
  503: "unavailable",
};

export function DeleteAccountModal({ open, onClose, isSupabaseSession }: DeleteAccountModalProps) {
  const locale = useLocale();
  const t = settingsCopy[locale];
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);

  const handleClose = () => {
    if (submitting) return;
    setPassword("");
    setError(null);
    onClose();
  };

  const handleConfirmDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSupabaseSession && !password) {
      setError("missingPassword");
      return;
    }

    setSubmitting(true);

    // Without an account there is no password to check: the data only exists on this device.
    if (isSupabaseSession) {
      try {
        const res = await fetch("/api/account/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        });
        if (!res.ok) {
          setError(STATUS_ERRORS[res.status] ?? "failed");
          setSubmitting(false);
          return;
        }
      } catch {
        setError("network");
        setSubmitting(false);
        return;
      }
    }

    await wipeDeviceAndRestart();
  };

  const confirmLabel = isSupabaseSession ? t.deleteModal.confirmCloud : t.deleteModal.confirmLocal;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isSupabaseSession ? t.deleteAccount : t.deleteLocal}
    >
      <form onSubmit={handleConfirmDelete} className="space-y-4">
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-error-container text-on-surface border border-hairline">
          <AlertTriangle className="w-5 h-5 text-error shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs leading-relaxed">
            {isSupabaseSession ? t.deleteModal.cloudWarning : t.deleteModal.localWarning}
          </p>
        </div>

        {isSupabaseSession && (
          <div className="space-y-1.5">
            <label htmlFor="delete-account-password" className="text-xs font-bold text-on-surface">
              {t.deleteModal.passwordLabel}
            </label>
            <input
              id="delete-account-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.deleteModal.passwordPlaceholder}
              className="w-full rounded-xl border border-hairline bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
            />
          </div>
        )}

        {error && (
          <p role="alert" className="text-xs font-semibold text-error">
            {t.deleteModal.errors[error]}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="secondary" onClick={handleClose} disabled={submitting}>
            {t.deleteModal.cancel}
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="bg-error text-on-error hover:bg-error hover:opacity-90"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? t.deleteModal.deleting : confirmLabel}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
