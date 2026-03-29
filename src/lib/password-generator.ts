import type { GeneratorOptions } from "@/types";

const LOWERCASE = "abcdefghjkmnpqrstuvwxyz";
const UPPERCASE = "ABCDEFGHJKMNPQRSTUVWXYZ";
const NUMBERS = "23456789";
const NUMBERS_ALL = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{}:;,.?";
const AMBIGUOUS = /[O0Il1]/g;

export const defaultGeneratorOptions: GeneratorOptions = {
  length: 20,
  includeUppercase: true,
  includeLowercase: true,
  includeNumbers: true,
  includeSymbols: true,
  excludeAmbiguous: true,
};

export function generatePassword(options: GeneratorOptions) {
  let charset = "";

  if (options.includeLowercase) charset += LOWERCASE;
  if (options.includeUppercase) charset += UPPERCASE;
  if (options.includeNumbers) charset += options.excludeAmbiguous ? NUMBERS : NUMBERS_ALL;
  if (options.includeSymbols) charset += SYMBOLS;

  const safeCharset = options.excludeAmbiguous ? charset.replace(AMBIGUOUS, "") : charset;

  if (!safeCharset) {
    return "";
  }

  const array = new Uint32Array(options.length);
  crypto.getRandomValues(array);

  return Array.from(array, (value) => safeCharset[value % safeCharset.length]).join("");
}

export function getPasswordStrength(password: string) {
  if (!password) return { label: "Empty", score: 0 };

  let score = 0;

  if (password.length >= 12) score += 1;
  if (password.length >= 18) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 2) return { label: "Weak", score };
  if (score <= 4) return { label: "Good", score };

  return { label: "Strong", score };
}
