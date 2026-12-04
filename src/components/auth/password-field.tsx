"use client";

import { useState, type RefObject } from "react";

interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  value: string;
  error?: string;
  helperText?: string;
  minLength?: number;
  maxLength?: number;
  inputRef?: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export function PasswordField({
  id,
  name,
  label,
  autoComplete,
  value,
  error,
  helperText,
  minLength,
  maxLength = 128,
  inputRef,
  onChange,
  onBlur,
}: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const warningId = `${id}-toggle-warning`;
  const describedBy = [helperId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}{" "}
          <span aria-hidden="true" className="text-terracotta">
            *
          </span>
        </label>
        <button
          type="button"
          aria-pressed={showPassword}
          aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          aria-describedby={warningId}
          onClick={() => setShowPassword((prev) => !prev)}
          className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-ink-soft transition-colors hover:bg-oat hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
        >
          {showPassword ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="size-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"
              />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="size-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
              />
            </svg>
          )}
          <span>{showPassword ? "Sembunyikan" : "Tampilkan"}</span>
        </button>
      </div>

      <span id={warningId} className="sr-only">
        Peringatan: opsi ini akan menampilkan kata sandi di layar.
      </span>

      <input
        ref={inputRef}
        id={id}
        name={name}
        type={showPassword ? "text" : "password"}
        autoComplete={autoComplete}
        enterKeyHint="done"
        minLength={minLength}
        maxLength={maxLength}
        required
        value={value}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        className={`min-h-12 w-full rounded-xl border bg-canvas/55 px-4 py-2.5 text-base text-ink transition-colors placeholder:text-ink-muted/70 focus:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
          error
            ? "border-terracotta"
            : "border-linen-strong hover:border-sage/50"
        }`}
      />

      {helperText ? (
        <p id={helperId} className="text-xs text-ink-muted">
          {helperText}
        </p>
      ) : null}

      {error ? (
        <p
          id={errorId}
          role="status"
          aria-live="polite"
          className="flex items-center gap-1.5 text-sm text-terracotta"
        >
          <span aria-hidden="true">!</span>
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
