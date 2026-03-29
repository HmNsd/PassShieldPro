"use server";

import { randomInt } from "node:crypto";
import { hash, compare } from "bcryptjs";
import { revalidatePath } from "next/cache";

import { sendPasswordResetCodeEmail, RESET_CODE_EXPIRY_MINUTES } from "@/lib/mailer";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
  prisma,
} from "@/lib/prisma";
import { normalizeUrl } from "@/lib/utils";
import {
  changeLoginPasswordSchema,
  credentialSchema,
  forgotPasswordRequestSchema,
  recoveryKeySchema,
  registerSchema,
  resetPasswordWithCodeSchema,
  rewrapVaultKeySchema,
  securitySetupSchema,
  updateCredentialSchema,
} from "@/lib/validation";
import { requireUser } from "@/server/auth";
import type {
  CreateCredentialInput,
  MasterPasswordRewrapInput,
  SecuritySetupInput,
  UpdateCredentialInput,
} from "@/types";

type ActionResult =
  | { success: true; id?: string }
  | { success: false; error: string };

type PasswordResetRequestResult =
  | { success: true; debugCode?: string }
  | { success: false; error: string };

export async function registerUserAction(input: {
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const email = parsed.data.email.toLowerCase();
  try {
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      return { success: false, error: "An account already exists for this email." };
    }

    const passwordHash = await hash(parsed.data.password, 12);

    await prisma.user.create({
      data: {
        email,
        passwordHash,
      },
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return { success: false, error: DATABASE_UNAVAILABLE_MESSAGE };
    }

    throw error;
  }

  return { success: true };
}

export async function requestPasswordResetAction(input: {
  email: string;
}): Promise<PasswordResetRequestResult> {
  const parsed = forgotPasswordRequestSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Enter a valid email." };
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    if (!user) {
      return { success: true };
    }

    const code = String(randomInt(100000, 1000000));
    const codeHash = await hash(code, 10);
    const expiresAt = new Date(Date.now() + RESET_CODE_EXPIRY_MINUTES * 60 * 1000);

    await prisma.$transaction([
      prisma.passwordResetCode.updateMany({
        where: {
          userId: user.id,
          consumedAt: null,
        },
        data: {
          consumedAt: new Date(),
        },
      }),
      prisma.passwordResetCode.create({
        data: {
          userId: user.id,
          codeHash,
          expiresAt,
        },
      }),
    ]);

    const delivery = await sendPasswordResetCodeEmail({
      email: user.email,
      code,
    });

    return { success: true, debugCode: delivery.debugCode };
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return { success: false, error: DATABASE_UNAVAILABLE_MESSAGE };
    }

    if (error instanceof Error) {
      return { success: false, error: error.message };
    }

    throw error;
  }
}

export async function resetPasswordWithCodeAction(input: {
  email: string;
  code: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<ActionResult> {
  const parsed = resetPasswordWithCodeSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid reset request." };
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (!user) {
      return { success: false, error: "The verification code is invalid or expired." };
    }

    const resetRecord = await prisma.passwordResetCode.findFirst({
      where: {
        userId: user.id,
        consumedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!resetRecord || resetRecord.attempts >= 5) {
      return { success: false, error: "The verification code is invalid or expired." };
    }

    const validCode = await compare(parsed.data.code, resetRecord.codeHash);

    if (!validCode) {
      await prisma.passwordResetCode.update({
        where: { id: resetRecord.id },
        data: {
          attempts: {
            increment: 1,
          },
        },
      });

      return { success: false, error: "The verification code is invalid or expired." };
    }

    const passwordHash = await hash(parsed.data.newPassword, 12);
    const consumedAt = new Date();

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          sessionVersion: {
            increment: 1,
          },
        },
      }),
      prisma.passwordResetCode.updateMany({
        where: {
          userId: user.id,
          consumedAt: null,
        },
        data: {
          consumedAt,
        },
      }),
    ]);
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return { success: false, error: DATABASE_UNAVAILABLE_MESSAGE };
    }

    throw error;
  }

  revalidatePath("/login");

  return { success: true };
}

export async function setupMasterPasswordAction(
  input: SecuritySetupInput,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = securitySetupSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, error: "The encrypted setup payload is invalid." };
  }

  try {
    const existing = await prisma.userSecurity.findUnique({
      where: { userId: user.id },
    });

    if (existing) {
      return { success: false, error: "Master password is already configured." };
    }

    await prisma.userSecurity.create({
      data: {
        userId: user.id,
        ...parsed.data,
      },
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return { success: false, error: DATABASE_UNAVAILABLE_MESSAGE };
    }

    throw error;
  }

  revalidatePath("/vault");
  revalidatePath("/settings/security");

  return { success: true };
}

export async function createCredentialAction(
  input: CreateCredentialInput,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = credentialSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, error: "Credential data is invalid." };
  }

  try {
    const normalized = normalizeUrl(parsed.data.siteUrl);
    const credential = await prisma.credential.create({
      data: {
        userId: user.id,
        siteUrl: normalized.siteUrl,
        siteHost: normalized.siteHost,
        displayName: parsed.data.displayName?.trim() || null,
        encryptedUsername: parsed.data.username.cipherText,
        usernameIv: parsed.data.username.iv,
        encryptedPassword: parsed.data.password.cipherText,
        passwordIv: parsed.data.password.iv,
        encryptedHint: parsed.data.hint?.cipherText ?? null,
        hintIv: parsed.data.hint?.iv ?? null,
      },
    });

    await prisma.vaultEvent.create({
      data: {
        userId: user.id,
        credentialId: credential.id,
        type: "CREATED",
      },
    });

    revalidatePath("/vault");

    return { success: true, id: credential.id };
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return { success: false, error: DATABASE_UNAVAILABLE_MESSAGE };
    }

    return { success: false, error: "Please enter a valid website URL." };
  }
}

export async function updateCredentialAction(
  input: UpdateCredentialInput,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = updateCredentialSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, error: "Credential update is invalid." };
  }

  const existing = await prisma.credential.findFirst({
    where: {
      id: parsed.data.id,
      userId: user.id,
    },
  });

  if (!existing) {
    return { success: false, error: "Credential not found." };
  }

  try {
    const normalized = normalizeUrl(parsed.data.siteUrl);

    await prisma.credential.update({
      where: { id: existing.id },
      data: {
        siteUrl: normalized.siteUrl,
        siteHost: normalized.siteHost,
        displayName: parsed.data.displayName?.trim() || null,
        encryptedUsername: parsed.data.username.cipherText,
        usernameIv: parsed.data.username.iv,
        encryptedPassword: parsed.data.password.cipherText,
        passwordIv: parsed.data.password.iv,
        encryptedHint: parsed.data.hint?.cipherText ?? null,
        hintIv: parsed.data.hint?.iv ?? null,
        version: {
          increment: 1,
        },
      },
    });

    await prisma.vaultEvent.create({
      data: {
        userId: user.id,
        credentialId: existing.id,
        type: "UPDATED",
      },
    });

    revalidatePath("/vault");
    revalidatePath(`/vault/${existing.id}`);

    return { success: true, id: existing.id };
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return { success: false, error: DATABASE_UNAVAILABLE_MESSAGE };
    }

    return { success: false, error: "Please enter a valid website URL." };
  }
}

export async function deleteCredentialAction(credentialId: string): Promise<ActionResult> {
  const user = await requireUser();

  const existing = await prisma.credential.findFirst({
    where: {
      id: credentialId,
      userId: user.id,
    },
  });

  if (!existing) {
    return { success: false, error: "Credential not found." };
  }

  try {
    await prisma.credential.delete({
      where: { id: existing.id },
    });

    await prisma.vaultEvent.create({
      data: {
        userId: user.id,
        type: "DELETED",
      },
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return { success: false, error: DATABASE_UNAVAILABLE_MESSAGE };
    }

    throw error;
  }

  revalidatePath("/vault");

  return { success: true };
}

export async function logVaultEventAction(
  type: "REVEALED" | "COPIED",
  credentialId: string,
): Promise<void> {
  const user = await requireUser();

  const credential = await prisma.credential.findFirst({
    where: {
      id: credentialId,
      userId: user.id,
    },
    select: { id: true },
  });

  if (!credential) {
    return;
  }

  try {
    await prisma.vaultEvent.create({
      data: {
        userId: user.id,
        credentialId,
        type,
      },
    });
  } catch (error) {
    if (!isDatabaseUnavailableError(error)) {
      throw error;
    }
  }
}

export async function changeLoginPasswordAction(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = changeLoginPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid password change." };
  }

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!dbUser) {
      return { success: false, error: "User not found." };
    }

    const valid = await compare(parsed.data.currentPassword, dbUser.passwordHash);

    if (!valid) {
      return { success: false, error: "Current login password is incorrect." };
    }

    const passwordHash = await hash(parsed.data.newPassword, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        sessionVersion: {
          increment: 1,
        },
      },
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return { success: false, error: DATABASE_UNAVAILABLE_MESSAGE };
    }

    throw error;
  }

  return { success: true };
}

export async function updateMasterPasswordWrapAction(
  input: MasterPasswordRewrapInput,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = rewrapVaultKeySchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, error: "New master-password encryption payload is invalid." };
  }

  const security = await prisma.userSecurity.findUnique({
    where: { userId: user.id },
    select: {
      masterPasswordVerifierHash: true,
    },
  });

  if (!security) {
    return { success: false, error: "Master password is not configured." };
  }

  if (parsed.data.currentMasterPasswordVerifierHash !== security.masterPasswordVerifierHash) {
    return { success: false, error: "Current master password is incorrect." };
  }

  try {
    await prisma.userSecurity.update({
      where: { userId: user.id },
      data: {
        masterKeySalt: parsed.data.masterKeySalt,
        masterKeyIterations: parsed.data.masterKeyIterations,
        masterPasswordVerifierSalt: parsed.data.masterPasswordVerifierSalt,
        masterPasswordVerifierHash: parsed.data.masterPasswordVerifierHash,
        wrappedVaultKey: parsed.data.wrappedVaultKey,
        wrappedVaultKeyIv: parsed.data.wrappedVaultKeyIv,
      },
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return { success: false, error: DATABASE_UNAVAILABLE_MESSAGE };
    }

    throw error;
  }

  revalidatePath("/settings/security");

  return { success: true };
}

export async function regenerateRecoveryKeyAction(input: {
  recoveryKeySalt: string;
  recoveryKeyIterations: number;
  recoveryWrappedVaultKey: string;
  recoveryWrappedVaultKeyIv: string;
  recoveryKeyHint?: string;
}): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = recoveryKeySchema.safeParse(input);

  if (!parsed.success) {
    return { success: false, error: "Recovery-key payload is invalid." };
  }

  try {
    await prisma.userSecurity.update({
      where: { userId: user.id },
      data: parsed.data,
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return { success: false, error: DATABASE_UNAVAILABLE_MESSAGE };
    }

    throw error;
  }

  revalidatePath("/settings/security");

  return { success: true };
}
