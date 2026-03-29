export type RegisterInput = {
  email: string;
  password: string;
  confirmPassword: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type ForgotPasswordRequestInput = {
  email: string;
};

export type ResetPasswordWithCodeInput = {
  email: string;
  code: string;
  newPassword: string;
  confirmPassword: string;
};

export type EncryptedFieldPayload = {
  cipherText: string;
  iv: string;
};

export type SecuritySetupInput = {
  masterKeySalt: string;
  masterKeyIterations: number;
  masterPasswordVerifierSalt: string;
  masterPasswordVerifierHash: string;
  wrappedVaultKey: string;
  wrappedVaultKeyIv: string;
  recoveryKeySalt: string;
  recoveryKeyIterations: number;
  recoveryWrappedVaultKey: string;
  recoveryWrappedVaultKeyIv: string;
  recoveryKeyHint?: string;
};

export type SecurityEnvelope = {
  masterKeySalt: string;
  masterKeyIterations: number;
  masterPasswordVerifierSalt: string;
  wrappedVaultKey: string;
  wrappedVaultKeyIv: string;
  recoveryKeySalt: string;
  recoveryKeyIterations: number;
  recoveryWrappedVaultKey: string;
  recoveryWrappedVaultKeyIv: string;
};

export type CreateCredentialInput = {
  siteUrl: string;
  displayName?: string;
  username: EncryptedFieldPayload;
  password: EncryptedFieldPayload;
  hint?: EncryptedFieldPayload | null;
};

export type UpdateCredentialInput = CreateCredentialInput & {
  id: string;
};

export type CredentialListItem = {
  id: string;
  siteUrl: string;
  siteHost: string;
  displayName: string | null;
  createdAt: Date;
  updatedAt: Date;
  passwordAgeDays: number;
  passwordRotationDue: boolean;
};

export type CredentialDetail = CredentialListItem & {
  encryptedUsername: string;
  usernameIv: string;
  encryptedPassword: string;
  passwordIv: string;
  encryptedHint: string | null;
  hintIv: string | null;
};

export type PasswordRotationSummary = {
  dueCount: number;
  nextCount: number;
};

export type GeneratorOptions = {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  excludeAmbiguous: boolean;
};

export type MasterPasswordRewrapInput = {
  currentMasterPasswordVerifierHash: string;
  masterKeySalt: string;
  masterKeyIterations: number;
  masterPasswordVerifierSalt: string;
  masterPasswordVerifierHash: string;
  wrappedVaultKey: string;
  wrappedVaultKeyIv: string;
};
