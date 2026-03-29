import { z } from "zod";

const encryptedFieldSchema = z.object({
  cipherText: z.string().min(1),
  iv: z.string().min(1),
});

export const registerSchema = z
  .object({
    email: z.string().email(),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const forgotPasswordRequestSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordWithCodeSchema = z
  .object({
    email: z.string().email(),
    code: z.string().regex(/^\d{6}$/, "Enter the 6-digit verification code."),
    newPassword: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const securitySetupSchema = z.object({
  masterKeySalt: z.string().min(1),
  masterKeyIterations: z.number().int().min(100000),
  masterPasswordVerifierSalt: z.string().min(1),
  masterPasswordVerifierHash: z.string().min(1),
  wrappedVaultKey: z.string().min(1),
  wrappedVaultKeyIv: z.string().min(1),
  recoveryKeySalt: z.string().min(1),
  recoveryKeyIterations: z.number().int().min(100000),
  recoveryWrappedVaultKey: z.string().min(1),
  recoveryWrappedVaultKeyIv: z.string().min(1),
  recoveryKeyHint: z.string().max(100).optional(),
});

export const credentialSchema = z.object({
  siteUrl: z.string().min(1),
  displayName: z.string().max(100).optional(),
  username: encryptedFieldSchema,
  password: encryptedFieldSchema,
  hint: encryptedFieldSchema.nullish(),
});

export const updateCredentialSchema = credentialSchema.extend({
  id: z.string().cuid(),
});

export const changeLoginPasswordSchema = z
  .object({
    currentPassword: z.string().min(8),
    newPassword: z.string().min(8),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
  });

export const rewrapVaultKeySchema = z.object({
  currentMasterPasswordVerifierHash: z.string().min(1),
  masterKeySalt: z.string().min(1),
  masterKeyIterations: z.number().int().min(100000),
  masterPasswordVerifierSalt: z.string().min(1),
  masterPasswordVerifierHash: z.string().min(1),
  wrappedVaultKey: z.string().min(1),
  wrappedVaultKeyIv: z.string().min(1),
});

export const recoveryKeySchema = z.object({
  recoveryKeySalt: z.string().min(1),
  recoveryKeyIterations: z.number().int().min(100000),
  recoveryWrappedVaultKey: z.string().min(1),
  recoveryWrappedVaultKeyIv: z.string().min(1),
  recoveryKeyHint: z.string().max(100).optional(),
});
