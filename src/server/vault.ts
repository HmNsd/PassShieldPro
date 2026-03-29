import { prisma } from "@/lib/prisma";
import { getPasswordAgeDays, isPasswordRotationDue } from "@/lib/utils";
import type { CredentialDetail, CredentialListItem, SecurityEnvelope } from "@/types";

export async function getUserSecurityEnvelope(userId: string): Promise<SecurityEnvelope | null> {
  const record = await prisma.userSecurity.findUnique({
    where: { userId },
  });

  if (!record) {
    return null;
  }

  return {
    masterKeySalt: record.masterKeySalt,
    masterKeyIterations: record.masterKeyIterations,
    masterPasswordVerifierSalt: record.masterPasswordVerifierSalt,
    wrappedVaultKey: record.wrappedVaultKey,
    wrappedVaultKeyIv: record.wrappedVaultKeyIv,
    recoveryKeySalt: record.recoveryKeySalt,
    recoveryKeyIterations: record.recoveryKeyIterations,
    recoveryWrappedVaultKey: record.recoveryWrappedVaultKey,
    recoveryWrappedVaultKeyIv: record.recoveryWrappedVaultKeyIv,
  };
}

export async function getCredentialList(userId: string, query?: string): Promise<CredentialListItem[]> {
  const credentials = await prisma.credential.findMany({
    where: {
      userId,
      ...(query
        ? {
            OR: [
              { siteUrl: { contains: query, mode: "insensitive" } },
              { siteHost: { contains: query, mode: "insensitive" } },
              { displayName: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: {
      updatedAt: "desc",
    },
    select: {
      id: true,
      siteUrl: true,
      siteHost: true,
      displayName: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return credentials.map((credential) => ({
    ...credential,
    passwordAgeDays: getPasswordAgeDays(credential.updatedAt),
    passwordRotationDue: isPasswordRotationDue(credential.updatedAt),
  }));
}

export async function getCredentialDetail(
  userId: string,
  credentialId: string,
): Promise<CredentialDetail | null> {
  const credential = await prisma.credential.findFirst({
    where: {
      id: credentialId,
      userId,
    },
    select: {
      id: true,
      siteUrl: true,
      siteHost: true,
      displayName: true,
      encryptedUsername: true,
      usernameIv: true,
      encryptedPassword: true,
      passwordIv: true,
      encryptedHint: true,
      hintIv: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!credential) {
    return null;
  }

  return {
    ...credential,
    passwordAgeDays: getPasswordAgeDays(credential.updatedAt),
    passwordRotationDue: isPasswordRotationDue(credential.updatedAt),
  };
}

export function getPasswordRotationSummary(credentials: CredentialListItem[]) {
  return credentials.reduce(
    (summary, credential) => {
      if (credential.passwordRotationDue) {
        summary.dueCount += 1;
      } else if (credential.passwordAgeDays >= 75) {
        summary.nextCount += 1;
      }

      return summary;
    },
    { dueCount: 0, nextCount: 0 },
  );
}
