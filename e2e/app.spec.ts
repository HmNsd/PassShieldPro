import { expect, test } from "@playwright/test";

import {
  createTestUser,
  expectCredentialCard,
  expectStatusText,
  openDetailAction,
  registerAndLogin,
  setupMasterPassword,
  unlockVault,
} from "./helpers";

test.describe("PassShieldPro app", () => {
  test("public pages render and private pages redirect", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Keep all your credentials secure in one place." }),
    ).toBeVisible();
    await expect(page).toHaveTitle(/Secure password manager and encrypted password vault/);

    await page.goto("/generator");
    await expect(
      page.getByRole("heading", { name: "Create strong passwords on demand." }),
    ).toBeVisible();

    await page.goto("/vault");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("user can register, set up a master password, create and edit a credential", async ({
    page,
  }) => {
    const user = createTestUser();

    await registerAndLogin(page, user);
    await setupMasterPassword(page, user.masterPassword);
    await unlockVault(page, user.masterPassword);

    await expect(
      page.getByPlaceholder("Search by site URL, host, or display name"),
    ).toBeVisible();

    await page.getByRole("link", { name: "Add credential" }).click();
    await expect(page).toHaveURL(/\/vault\/new$/);
    await unlockVault(page, user.masterPassword);

    await page.getByPlaceholder("https://github.com").fill("https://github.com");
    await page.getByPlaceholder("Personal GitHub").fill("GitHub Personal");
    await page.getByPlaceholder("username or email").fill("dev@example.com");
    await page.getByPlaceholder("Vault password").fill("VaultSecret123!");
    await page
      .getByPlaceholder("A private reminder that helps you identify this login.")
      .fill("Primary account");
    await page.getByRole("button", { name: "Save credential" }).click();

    await expect(page).toHaveURL(/\/vault\/[a-z0-9]+$/);
    await expectCredentialCard(page, "GitHub Personal");

    await openDetailAction(page, "Reveal");
    await expectStatusText(page, "Primary account");
    await expectStatusText(page, "VaultSecret123!");

    await page.getByRole("link", { name: "Edit" }).click();
    await expect(page).toHaveURL(/\/edit$/);
    await unlockVault(page, user.masterPassword);

    const displayName = page.getByPlaceholder("Personal GitHub");
    await displayName.fill("GitHub Updated");
    await page.getByRole("button", { name: "Update credential" }).click();

    await expect(page).toHaveURL(/\/vault\/[a-z0-9]+$/);
    await expectCredentialCard(page, "GitHub Updated");
  });

  test("security settings allow password updates for an unlocked user", async ({ page }) => {
    const user = createTestUser();

    await registerAndLogin(page, user);
    await setupMasterPassword(page, user.masterPassword);

    await page.goto("/settings/security");
    await unlockVault(page, user.masterPassword);

    await page.getByPlaceholder(/^Current master password$/).fill(user.masterPassword);
    await page.getByPlaceholder(/^New master password$/).fill(user.nextMasterPassword);
    await page
      .getByPlaceholder(/^Confirm new master password$/)
      .fill(user.nextMasterPassword);
    await page.getByRole("button", { name: "Update master password" }).click();
    await expectStatusText(page, "Master password updated for future unlocks.");

    await page.getByRole("button", { name: "Generate new recovery key" }).click();
    await expectStatusText(page, "A new recovery key has been generated. Save it now.");

    await page.getByPlaceholder("Current login password").fill(user.loginPassword);
    await page.getByPlaceholder("New login password").fill(user.nextLoginPassword);
    await page.getByPlaceholder("Confirm new password").fill(user.nextLoginPassword);
    await page.getByRole("button", { name: "Save login password" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("forgot password lets a user reset the login password with an email code", async ({
    page,
  }) => {
    const user = createTestUser();

    await page.goto("/register");
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Login password").fill(user.loginPassword);
    await page.getByLabel("Confirm password").fill(user.loginPassword);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/login\?registered=1$/, { timeout: 10_000 });

    await page.goto("/forgot-password");
    await page.getByRole("textbox", { name: "Email" }).first().fill(user.email);
    await page.getByRole("button", { name: "Send verification code" }).click();
    await expect(
      page.getByText("If that email exists in PassShieldPro, a verification code has been sent."),
    ).toBeVisible();

    const codeText = await page.getByText("Development reset code:").textContent();
    const code = codeText?.match(/\d{6}/)?.[0];

    expect(code).toBeTruthy();

    await page.getByRole("textbox", { name: "Email" }).nth(1).fill(user.email);
    await page.getByPlaceholder("123456").fill(code!);
    await page.locator("#forgot-password-new-password").fill(user.nextLoginPassword);
    await page.locator("#forgot-password-confirm-password").fill(user.nextLoginPassword);
    await page.getByRole("button", { name: "Reset password" }).click();

    await expect(page).toHaveURL(/\/login\?reset=1$/);
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Login password").fill(user.nextLoginPassword);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/(vault|setup-master)$/);
  });
});
