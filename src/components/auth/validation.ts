const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Masukkan alamat email kamu.";
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return "Masukkan alamat email yang valid, contohnya nama@contoh.com.";
  }
  return undefined;
}

export function validateName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Masukkan nama lengkap kamu.";
  }
  if (trimmed.length < 2) {
    return "Nama lengkap minimal terdiri dari 2 karakter.";
  }
  return undefined;
}

export function validatePassword(
  value: string,
  options: { enforceMinLength?: boolean } = {},
): string | undefined {
  if (!value) {
    return "Masukkan kata sandi kamu.";
  }
  if (options.enforceMinLength && value.length < 8) {
    return "Kata sandi minimal 8 karakter.";
  }
  if (value.length > 128) {
    return "Kata sandi maksimal 128 karakter.";
  }
  return undefined;
}
