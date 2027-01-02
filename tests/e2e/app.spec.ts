import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

const email = process.env.E2E_TEST_EMAIL;
const password = process.env.E2E_TEST_PASSWORD;
const hasTestAccount = Boolean(email && password);
const hasSupabaseConfig = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

function createSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Supabase URL and publishable key are required for E2E tests.",
    );
  }

  return createClient(url, publishableKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}

async function createAuthenticatedSupabaseClient() {
  if (!email || !password) {
    throw new Error("E2E test account credentials are required.");
  }

  const supabase = createSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error)
    throw new Error(
      `Could not authenticate E2E test account: ${error.message}`,
    );
  return supabase;
}

test.describe("live application", () => {
  test("redirects signed-out visitors away from list data", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page).toHaveURL(/\/login\/?$/);
    await expect(
      page.getByRole("heading", { name: "Welcome back" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "My Lists" })).toHaveCount(
      0,
    );
  });

  test("requires login and signup fields", async ({ page }) => {
    await page.goto("/login");

    const loginEmail = page.getByLabel("Email");
    const loginPassword = page.getByLabel("Password");
    await page.getByRole("button", { name: "Log In" }).click();
    expect(
      await loginEmail.evaluate(
        (input) => (input as HTMLInputElement).validity.valueMissing,
      ),
    ).toBe(true);
    expect(
      await loginPassword.evaluate(
        (input) => (input as HTMLInputElement).validity.valueMissing,
      ),
    ).toBe(true);

    await page.goto("/signup");
    const signupEmail = page.getByLabel("Email");
    const signupPassword = page.getByLabel("Password");
    const confirmPassword = page.getByLabel("Confirm password");
    await page.getByRole("button", { name: "Sign Up" }).click();
    expect(
      await signupEmail.evaluate(
        (input) => (input as HTMLInputElement).validity.valueMissing,
      ),
    ).toBe(true);
    expect(
      await signupPassword.evaluate(
        (input) => (input as HTMLInputElement).validity.valueMissing,
      ),
    ).toBe(true);
    expect(
      await confirmPassword.evaluate(
        (input) => (input as HTMLInputElement).validity.valueMissing,
      ),
    ).toBe(true);
  });

  test("shows a clear error for incorrect login credentials", async ({
    page,
  }) => {
    test.skip(
      !hasTestAccount,
      "Configure E2E_TEST_EMAIL and E2E_TEST_PASSWORD.",
    );

    await page.goto("/login");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(`${password}-incorrect`);
    await page.getByRole("button", { name: "Log In" }).click();

    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page).toHaveURL(/\/login\/?$/);
  });

  test("shows a duplicate-account error during signup", async ({ page }) => {
    test.skip(
      !hasTestAccount,
      "Configure E2E_TEST_EMAIL and E2E_TEST_PASSWORD.",
    );

    await page.goto("/signup");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password").fill(password!);
    await page.getByLabel("Confirm password").fill(password!);
    await page.getByRole("button", { name: "Sign Up" }).click();

    await expect(page.getByRole("alert")).toContainText(
      "An account with this email already exists",
    );
  });

  test("persists list and item actions across refresh and logout", async ({
    page,
  }) => {
    test.skip(
      !hasTestAccount,
      "Configure E2E_TEST_EMAIL and E2E_TEST_PASSWORD.",
    );

    const supabase = await createAuthenticatedSupabaseClient();
    const listName = `e2e-${randomUUID()}`;
    const renamedListName = `${listName}-renamed`;
    const itemText = `item-${randomUUID()}`;
    const editedItemText = `${itemText}-edited`;
    let listId: string | undefined;

    try {
      await page.goto("/login");
      await page.getByLabel("Email").fill(email!);
      await page.getByLabel("Password").fill(password!);
      await page.getByRole("button", { name: "Log In" }).click();

      await expect(page).toHaveURL(/\/$/);
      await expect(page.getByRole("button", { name: "Log Out" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Log In" })).toHaveCount(0);
      await expect(page.getByRole("link", { name: "Sign Up" })).toHaveCount(0);

      await page.reload();
      await expect(page.getByRole("button", { name: "Log Out" })).toBeVisible();

      await page.getByPlaceholder("List name").fill(listName);
      await page.getByRole("button", { name: "+ Create List" }).click();
      await expect(page.getByRole("heading", { name: listName })).toBeVisible();

      const { data: list, error: listError } = await supabase
        .from("lists")
        .select("id")
        .eq("name", listName)
        .single();
      if (listError) throw listError;
      listId = list.id;

      const { data: anonymousRows, error: anonymousReadError } =
        await createSupabaseClient()
          .from("lists")
          .select("id")
          .eq("id", listId);
      expect(anonymousReadError !== null || anonymousRows?.length === 0).toBe(
        true,
      );

      const { error: anonymousWriteError } = await createSupabaseClient()
        .from("lists")
        .insert({ name: `anon-${randomUUID()}` });
      expect(anonymousWriteError).not.toBeNull();

      const listRow = page
        .getByTestId("list-row")
        .filter({ hasText: listName });
      await page.getByPlaceholder("What do you need to do?").fill(itemText);
      await page.getByRole("button", { name: "Add Task" }).click();

      const itemRow = page
        .getByTestId("item-row")
        .filter({ hasText: itemText });
      await expect(itemRow).toBeVisible();
      await expect(listRow.locator("span").last()).toHaveText("1");

      await page.reload();
      await page.getByTestId("list-row").filter({ hasText: listName }).click();
      await expect(page.getByRole("heading", { name: listName })).toBeVisible();
      await expect(page.getByText(itemText, { exact: true })).toBeVisible();

      const refreshedItemRow = page
        .getByTestId("item-row")
        .filter({ hasText: itemText });
      const checkbox = refreshedItemRow.getByRole("checkbox");
      await checkbox.check();
      await expect(page.getByText("0 open · 1 completed")).toBeVisible();
      await expect(
        refreshedItemRow.getByText(itemText, { exact: true }),
      ).toHaveClass(/line-through/);

      await checkbox.uncheck();
      await expect(page.getByText("1 open · 0 completed")).toBeVisible();
      await expect(
        refreshedItemRow.getByText(itemText, { exact: true }),
      ).not.toHaveClass(/line-through/);

      await refreshedItemRow.getByRole("button", { name: "Edit" }).click();
      await refreshedItemRow
        .locator('input:not([type="checkbox"])')
        .fill(editedItemText);
      await refreshedItemRow.getByRole("button", { name: "Save" }).click();
      await expect(
        page.getByText(editedItemText, { exact: true }),
      ).toBeVisible();

      await page.once("dialog", (dialog) => dialog.accept(renamedListName));
      await page.getByTestId("rename-list").click();
      await expect(
        page.getByRole("heading", { name: renamedListName }),
      ).toBeVisible();

      const editedItemRow = page
        .getByTestId("item-row")
        .filter({ hasText: editedItemText });
      await editedItemRow.getByRole("button", { name: "Delete" }).click();
      await expect(page.getByText(editedItemText, { exact: true })).toHaveCount(
        0,
      );
      await expect(page.getByText("0 open · 0 completed")).toBeVisible();

      await page.getByTestId("delete-list").click();
      const deleteConfirmation = page.getByRole("alertdialog");
      await expect(deleteConfirmation).toBeVisible();
      await expect(deleteConfirmation).toContainText(
        `Delete "${renamedListName}" and all its tasks?`,
      );
      await deleteConfirmation.getByRole("button", { name: "Cancel" }).click();
      await expect(
        page.getByTestId("list-row").filter({ hasText: renamedListName }),
      ).toHaveCount(1);

      await page.getByTestId("delete-list").click();
      await page
        .getByRole("alertdialog")
        .getByRole("button", { name: "Delete list" })
        .click();
      await expect(
        page.getByTestId("list-row").filter({ hasText: renamedListName }),
      ).toHaveCount(0);

      await page.getByRole("button", { name: "Log Out" }).click();
      await expect(page).toHaveURL(/\/login\/?$/);
    } finally {
      if (listId) {
        await supabase.from("lists").delete().eq("id", listId);
      }
      await supabase.auth.signOut();
    }
  });

  test("blocks anonymous REST API access to list rows", async () => {
    test.skip(
      !hasTestAccount || !hasSupabaseConfig,
      "Configure E2E account secrets and Supabase repository variables.",
    );

    const owner = await createAuthenticatedSupabaseClient();
    const listName = `e2e-rls-${randomUUID()}`;
    let listId: string | undefined;

    try {
      const { data: list, error } = await owner
        .from("lists")
        .insert({ name: listName })
        .select("id")
        .single();
      if (error) throw error;
      listId = list.id;

      const { data, error: readError } = await createSupabaseClient()
        .from("lists")
        .select("id")
        .eq("id", listId);

      expect(readError !== null || data?.length === 0).toBe(true);

      const { error: writeError } = await createSupabaseClient()
        .from("lists")
        .insert({ name: `anon-${randomUUID()}` });
      expect(writeError).not.toBeNull();
    } finally {
      if (listId) await owner.from("lists").delete().eq("id", listId);
      await owner.auth.signOut();
    }
  });
});
