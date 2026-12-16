"use client";

import { Check } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FormAlert, TextField } from "@/components/auth/form-field";
import { PasswordField } from "@/components/auth/password-field";
import {
  validateEmail,
  validateName,
  validatePassword,
} from "@/components/auth/validation";
import { authClient } from "@/lib/auth-client";

interface EditProfileFormProps {
  initialName: string;
  initialEmail: string;
}

interface ProfileErrors {
  name?: string;
  email?: string;
}

export function EditProfileForm({
  initialName,
  initialEmail,
}: EditProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [isPasswordPending, setIsPasswordPending] = useState(false);
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const currentPasswordRef = useRef<HTMLInputElement>(null);
  const newPasswordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const passwordAlertRef = useRef<HTMLDivElement>(null);

  function handleNameChange(value: string) {
    setName(value);
    setSuccessMessage(null);
    if (errors.name && validateName(value) === undefined) {
      setErrors((prev) => ({ ...prev, name: undefined }));
    }
  }

  function handleEmailChange(value: string) {
    setEmail(value);
    setSuccessMessage(null);
    if (errors.email && validateEmail(value) === undefined) {
      setErrors((prev) => ({ ...prev, email: undefined }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    const nextErrors = {
      name: validateName(name),
      email: validateEmail(email),
    };

    if (nextErrors.name || nextErrors.email) {
      setErrors(nextErrors);
      if (nextErrors.name) nameRef.current?.focus();
      else emailRef.current?.focus();
      return;
    }

    setErrors({});
    setIsPending(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setServerError(result.error || "Profil belum bisa diperbarui.");
        requestAnimationFrame(() => alertRef.current?.focus());
        return;
      }

      setSuccessMessage("Perubahan profil berhasil disimpan.");
      router.refresh();
    } catch {
      setServerError("Belum bisa menyimpan profil saat ini. Silakan coba lagi.");
      requestAnimationFrame(() => alertRef.current?.focus());
    } finally {
      setIsPending(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    const nextErrors = {
      currentPassword: validatePassword(currentPassword),
      newPassword: validatePassword(newPassword, { enforceMinLength: true }),
      confirmPassword:
        !confirmPassword
          ? "Ulangi kata sandi baru kamu."
          : confirmPassword !== newPassword
            ? "Konfirmasi kata sandi tidak sama."
            : undefined,
    };

    if (nextErrors.currentPassword || nextErrors.newPassword || nextErrors.confirmPassword) {
      setPasswordErrors(nextErrors);
      if (nextErrors.currentPassword) currentPasswordRef.current?.focus();
      else if (nextErrors.newPassword) newPasswordRef.current?.focus();
      else confirmPasswordRef.current?.focus();
      return;
    }

    setPasswordErrors({});
    setIsPasswordPending(true);

    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions,
      });

      if (error) {
        setPasswordError(
          error.message === "Invalid password"
            ? "Kata sandi saat ini tidak sesuai."
            : error.message || "Kata sandi belum bisa diperbarui.",
        );
        requestAnimationFrame(() => passwordAlertRef.current?.focus());
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Kata sandi berhasil diperbarui.");
      router.refresh();
    } catch {
      setPasswordError("Belum bisa mengubah kata sandi saat ini. Silakan coba lagi.");
      requestAnimationFrame(() => passwordAlertRef.current?.focus());
    } finally {
      setIsPasswordPending(false);
    }
  }

  const initial = name.trim().slice(0, 1).toUpperCase() || "S";
  const hasChanges =
    name.trim() !== initialName.trim() ||
    email.trim().toLowerCase() !== initialEmail.trim().toLowerCase();

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">
          Pengaturan
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Profil
        </h1>
      </header>

      <section className="calm-card overflow-hidden" aria-labelledby="profile-heading">
        <div className="border-b border-linen px-5 py-5 sm:px-7">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div
                role="img"
                aria-label={`Avatar ${name || "pengguna"}`}
                className="inline-flex size-16 items-center justify-center rounded-2xl bg-sage-tint text-xl font-semibold text-sage-deep"
              >
                {initial}
              </div>
            </div>
            <div className="min-w-0">
              <h2 id="profile-heading" className="font-serif text-lg font-semibold text-ink">
                Edit profil
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                Perbarui informasi akun yang tampil di Sereva.
              </p>
            </div>
          </div>
        </div>

        <form
          method="post"
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 px-5 py-6 sm:px-7"
        >
          <FormAlert message={serverError} alertRef={alertRef} />

          {successMessage ? (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-sage/25 bg-sage-tint px-3.5 py-3 text-sm text-sage-deep"
            >
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          ) : null}

          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="profile-name"
              name="name"
              label="Nama lengkap"
              type="text"
              autoComplete="name"
              placeholder="Nama kamu"
              value={name}
              error={errors.name}
              inputRef={nameRef}
              onChange={handleNameChange}
              onBlur={() => {
                if (name.length > 0) {
                  setErrors((prev) => ({ ...prev, name: validateName(name) }));
                }
              }}
            />

            <TextField
              id="profile-email"
              name="email"
              label="Alamat email"
              type="email"
              autoComplete="email"
              inputMode="email"
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              placeholder="nama@contoh.com"
              value={email}
              error={errors.email}
              inputRef={emailRef}
              onChange={handleEmailChange}
              onBlur={() => {
                if (email.length > 0) {
                  setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
                }
              }}
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-linen pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                setName(initialName);
                setEmail(initialEmail);
                setErrors({});
                setServerError(null);
                setSuccessMessage(null);
              }}
              disabled={isPending || !hasChanges}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-linen-strong px-4 text-sm font-semibold text-ink-soft transition-colors hover:bg-oat disabled:cursor-not-allowed disabled:opacity-40"
            >
              Batalkan
            </button>
            <button
              type="submit"
              disabled={isPending || !hasChanges}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-sage px-5 text-sm font-semibold text-white transition-colors hover:bg-sage-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Menyimpan…" : "Simpan perubahan"}
            </button>
          </div>
        </form>
      </section>

      <section className="calm-card mt-5 overflow-hidden" aria-labelledby="password-heading">
        <div className="border-b border-linen px-5 py-5 sm:px-7">
          <h2 id="password-heading" className="font-serif text-lg font-semibold text-ink">
            Kata sandi
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            Gunakan kata sandi yang kuat dan unik untuk akun kamu.
          </p>
        </div>

        <form
          method="post"
          noValidate
          onSubmit={handlePasswordSubmit}
          className="flex flex-col gap-5 px-5 py-6 sm:px-7"
        >
          <FormAlert message={passwordError} alertRef={passwordAlertRef} />

          {passwordSuccess ? (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-sage/25 bg-sage-tint px-3.5 py-3 text-sm text-sage-deep"
            >
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{passwordSuccess}</span>
            </div>
          ) : null}

          <PasswordField
            id="current-password"
            name="currentPassword"
            label="Kata sandi saat ini"
            autoComplete="current-password"
            value={currentPassword}
            error={passwordErrors.currentPassword}
            inputRef={currentPasswordRef}
            onChange={(value) => {
              setCurrentPassword(value);
              setPasswordSuccess(null);
              if (passwordErrors.currentPassword) {
                setPasswordErrors((prev) => ({ ...prev, currentPassword: undefined }));
              }
            }}
            onBlur={() => {
              if (currentPassword) {
                setPasswordErrors((prev) => ({
                  ...prev,
                  currentPassword: validatePassword(currentPassword),
                }));
              }
            }}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <PasswordField
              id="new-password"
              name="newPassword"
              label="Kata sandi baru"
              autoComplete="new-password"
              helperText="Minimal 8 karakter."
              minLength={8}
              value={newPassword}
              error={passwordErrors.newPassword}
              inputRef={newPasswordRef}
              onChange={(value) => {
                setNewPassword(value);
                setPasswordSuccess(null);
                if (passwordErrors.newPassword) {
                  setPasswordErrors((prev) => ({ ...prev, newPassword: undefined }));
                }
              }}
              onBlur={() => {
                if (newPassword) {
                  setPasswordErrors((prev) => ({
                    ...prev,
                    newPassword: validatePassword(newPassword, { enforceMinLength: true }),
                  }));
                }
              }}
            />

            <PasswordField
              id="confirm-password"
              name="confirmPassword"
              label="Ulangi kata sandi baru"
              autoComplete="new-password"
              value={confirmPassword}
              error={passwordErrors.confirmPassword}
              inputRef={confirmPasswordRef}
              onChange={(value) => {
                setConfirmPassword(value);
                setPasswordSuccess(null);
                if (passwordErrors.confirmPassword) {
                  setPasswordErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
              }}
              onBlur={() => {
                if (confirmPassword) {
                  setPasswordErrors((prev) => ({
                    ...prev,
                    confirmPassword:
                      confirmPassword !== newPassword
                        ? "Konfirmasi kata sandi tidak sama."
                        : undefined,
                  }));
                }
              }}
            />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-linen px-3.5 py-3 text-sm text-ink-soft">
            <input
              type="checkbox"
              checked={revokeOtherSessions}
              onChange={(event) => setRevokeOtherSessions(event.target.checked)}
              className="mt-0.5 size-4 accent-sage"
            />
            <span>
              Keluar dari perangkat lain setelah kata sandi diganti
              <span className="mt-0.5 block text-xs text-ink-muted">
                Sesi pada perangkat ini tetap aktif.
              </span>
            </span>
          </label>

          <div className="flex border-t border-linen pt-5 sm:justify-end">
            <button
              type="submit"
              disabled={
                isPasswordPending ||
                !currentPassword ||
                !newPassword ||
                !confirmPassword
              }
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-sage px-5 text-sm font-semibold text-white transition-colors hover:bg-sage-deep disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {isPasswordPending ? "Mengubah…" : "Ubah kata sandi"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
