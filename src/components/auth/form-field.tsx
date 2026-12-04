"use client";

import type { HTMLInputTypeAttribute, InputHTMLAttributes, RefObject } from "react";

interface TextFieldProps {
  id: string;
  name: string;
  label: string;
  type?: HTMLInputTypeAttribute;
  autoComplete: string;
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  enterKeyHint?: InputHTMLAttributes<HTMLInputElement>["enterKeyHint"];
  spellCheck?: boolean;
  autoCapitalize?: string;
  autoCorrect?: string;
  placeholder?: string;
  value: string;
  error?: string;
  required?: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onBlur: () => void;
}

/**
 * Accessible labeled text/email input field with inline error feedback.
 */
export function TextField({
  id,
  name,
  label,
  type = "text",
  autoComplete,
  inputMode,
  enterKeyHint = "next",
  spellCheck,
  autoCapitalize,
  autoCorrect,
  placeholder,
  value,
  error,
  required = true,
  inputRef,
  onChange,
  onBlur,
}: TextFieldProps) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required ? (
          <>
            {" "}
            <span aria-hidden="true" className="text-terracotta">
              *
            </span>
          </>
        ) : null}
      </label>

      <input
        ref={inputRef}
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        enterKeyHint={enterKeyHint}
        spellCheck={spellCheck}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        placeholder={placeholder}
        required={required}
        value={value}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={errorId}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        className={`min-h-12 w-full rounded-xl border bg-canvas/50 px-3.5 py-2.5 text-base text-ink transition-colors placeholder:text-ink-muted/70 focus:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
          error
            ? "border-terracotta"
            : "border-linen-strong hover:border-sage/60"
        }`}
      />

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

interface FormAlertProps {
  message: string | null;
  alertRef?: RefObject<HTMLDivElement | null>;
}

/**
 * Accessible alert banner for form submission errors.
 */
export function FormAlert({ message, alertRef }: FormAlertProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      ref={alertRef}
      tabIndex={-1}
      role="alert"
      aria-live="assertive"
      className="flex items-start gap-2.5 rounded-xl border border-terracotta/30 bg-terracotta-tint px-3.5 py-3 text-sm text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-terracotta text-xs font-bold text-white"
      >
        !
      </span>
      <span>{message}</span>
    </div>
  );
}
