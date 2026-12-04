"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { FormAlert, TextField } from "./form-field";
import { PasswordField } from "./password-field";
import { validateEmail, validateName, validatePassword } from "./validation";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
}

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (errors.name && !validateName(value)) {
      setErrors((prev) => ({ ...prev, name: undefined }));
    }
  }

  function handleEmailChange(value: string) {
    setEmail(value);
    if (errors.email && !validateEmail(value)) {
      setErrors((prev) => ({ ...prev, email: undefined }));
    }
  }

  function handlePasswordChange(value: string) {
    setPassword(value);
    if (errors.password && !validatePassword(value, { enforceMinLength: true })) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
  }

  function handleBlur(field: keyof RegisterErrors) {
    if (field === "name" && name.length > 0) {
      setErrors((prev) => ({ ...prev, name: validateName(name) }));
    }
    if (field === "email" && email.length > 0) {
      setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
    }
    if (field === "password" && password.length > 0) {
      setErrors((prev) => ({
        ...prev,
        password: validatePassword(password, { enforceMinLength: true }),
      }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const nextErrors: RegisterErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password, { enforceMinLength: true }),
    };

    if (nextErrors.name || nextErrors.email || nextErrors.password) {
      setErrors(nextErrors);
      if (nextErrors.name) {
        nameRef.current?.focus();
      } else if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.password) {
        passwordRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setIsPending(true);

    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (error) {
        setServerError(error.message || "Belum bisa membuat akun baru.");
        setIsPending(false);
        requestAnimationFrame(() => alertRef.current?.focus());
        return;
      }

      router.push("/workspace");
      router.refresh();
    } catch {
      setServerError("Belum bisa mendaftar saat ini. Silakan coba lagi.");
      setIsPending(false);
      requestAnimationFrame(() => alertRef.current?.focus());
    }
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
    >
      <FormAlert message={serverError} alertRef={alertRef} />

      <TextField
        id="name"
        name="name"
        label="Nama lengkap"
        type="text"
        autoComplete="name"
        enterKeyHint="next"
        placeholder="Nadia Putri"
        value={name}
        error={errors.name}
        inputRef={nameRef}
        onChange={handleNameChange}
        onBlur={() => handleBlur("name")}
      />

      <TextField
        id="email"
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        inputMode="email"
        enterKeyHint="next"
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        placeholder="nama@contoh.com"
        value={email}
        error={errors.email}
        inputRef={emailRef}
        onChange={handleEmailChange}
        onBlur={() => handleBlur("email")}
      />

      <PasswordField
        id="password"
        name="password"
        label="Kata sandi"
        autoComplete="new-password"
        helperText="Gunakan minimal 8 karakter."
        minLength={8}
        value={password}
        error={errors.password}
        inputRef={passwordRef}
        onChange={handlePasswordChange}
        onBlur={() => handleBlur("password")}
      />

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-2xl bg-sage px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_-6px_rgba(76,112,92,0.5)] transition-colors hover:bg-sage-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Membuat akun…" : "Buat Akun Gratis"}
      </button>
    </form>
  );
}
