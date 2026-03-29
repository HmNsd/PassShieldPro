import { expect, type Locator, type Page } from "@playwright/test";

export function createTestUser() {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    email: `e2e-${suffix}@example.com`,
    loginPassword: "LoginPass123!",
    nextLoginPassword: "NextLoginPass123!",
    masterPassword: "MasterPass123!",
    nextMasterPassword: "NextMasterPass123!",
  };
}

export async function registerAndLogin(page: Page, user: ReturnType<typeof createTestUser>) {
  await page.goto("/register");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Login password").fill(user.loginPassword);
  await page.getByLabel("Confirm password").fill(user.loginPassword);
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page).toHaveURL(/\/login\?registered=1$/, { timeout: 10_000 });
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Login password").fill(user.loginPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/(vault|setup-master)$/);
}

export async function setupMasterPassword(page: Page, masterPassword: string) {
  await expect(page).toHaveURL(/\/setup-master$/);
  await page.getByLabel(/^Master password$/).fill(masterPassword);
  await page.getByLabel(/^Confirm master password$/).fill(masterPassword);
  await page.getByRole("button", { name: "Create encrypted vault" }).click();

  await expect(page.getByText("Save this recovery key now")).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Continue to vault" }).click();
  await expect(page).toHaveURL(/\/vault$/);
}

export async function unlockVault(page: Page, masterPassword: string) {
  const unlockButton = page.getByRole("button", { name: "Unlock vault" });

  if (await unlockButton.isVisible()) {
    await page.getByLabel(/^Master password$/).fill(masterPassword);
    await unlockButton.click();
  }
}

export async function expectCredentialCard(page: Page, title: string) {
  await expect(page.getByRole("heading", { level: 2, name: title })).toBeVisible({
    timeout: 10_000,
  });
}

export async function openDetailAction(page: Page, buttonName: string) {
  const button = page.getByRole("button", { name: buttonName });
  await expect(button).toBeVisible();
  await button.click();
}

export async function expectStatusText(scope: Locator | Page, text: string) {
  await expect(scope.getByText(text)).toBeVisible();
}
