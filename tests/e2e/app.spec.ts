import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

const email = process.env.E2E_TEST_EMAIL;
const password = process.env.E2E_TEST_PASSWORD;
const secondEmail = process.env.E2E_SECOND_TEST_EMAIL;
const secondPassword = process.env.E2E_SECOND_TEST_PASSWORD;
const hasTestAccount = Boolean(email && password);
const hasTwoTestAccounts = Boolean(
  email && password && secondEmail && secondPassword,
);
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

async function createAuthenticatedSupabaseClient(
  accountEmail = email,
  accountPassword = password,
) {
  if (!accountEmail || !accountPassword) {
    throw new Error("E2E test account credentials are required.");
  }

  const supabase = createSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: accountEmail,
    password: accountPassword,
  });

  if (error)
    throw new Error(
      `Could not authenticate E2E account ${accountEmail}: ${error.message}`,
    );
  return supabase;
}

function expectAuthorizationDenied(
  error: { code: string; message: string } | null,
  operation: string,
) {
  expect(error, `${operation} should be rejected`).not.toBeNull();
  expect(
    error?.code,
    `${operation} should be a PostgreSQL authorization error`,
  ).toBe("42501");
  expect(error?.message).toMatch(/permission denied|row-level security/i);
}

function expectRlsFiltered(
  result: { data: unknown[] | null; error: unknown },
  operation: string,
) {
  expect(
    result.error,
    `${operation} should not return a database error`,
  ).toBeNull();
  expect(
    result.data,
    `${operation} must not expose another user's row`,
  ).toEqual([]);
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
    const signupPassword = page.getByLabel("Password", { exact: true });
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

    await expect(page.locator("main p[role='alert']")).toBeVisible();
    await expect(page).toHaveURL(/\/login\/?$/);
  });

  test("shows a duplicate-account error during signup", async ({ page }) => {
    test.skip(
      !hasTestAccount,
      "Configure E2E_TEST_EMAIL and E2E_TEST_PASSWORD.",
    );

    await page.goto("/signup");
    await page.getByLabel("Email").fill(email!);
    await page.getByLabel("Password", { exact: true }).fill(password!);
    await page.getByLabel("Confirm password").fill(password!);
    await page.getByRole("button", { name: "Sign Up" }).click();

    await expect(page.locator("main p[role='alert']")).toContainText(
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
      const authResponses: string[] = [];
      page.on("response", (response) => {
        const path = new URL(response.url()).pathname;
        if (path.startsWith("/auth/v1/")) {
          authResponses.push(`${path} ${response.status()}`);
        }
      });

      await page.goto("/login");
      await page.getByLabel("Email").fill(email!);
      await page.getByLabel("Password").fill(password!);
      await page.getByRole("button", { name: "Log In" }).click();

      const loginAlert = page.locator("main p[role='alert']");
      try {
        await page.waitForFunction(
          () => {
            const error = document
              .querySelector("main p[role='alert']")
              ?.textContent?.trim();
            return window.location.pathname === "/" || Boolean(error);
          },
          null,
          { timeout: 10_000 },
        );
      } catch (error) {
        const loginError = (await loginAlert.count())
          ? await loginAlert.textContent()
          : null;
        const failure = error instanceof Error ? error.message : String(error);
        throw new Error(
          `UI login did not complete at ${new URL(page.url()).pathname}; ` +
            `error=${loginError ?? "none"}; auth responses=${authResponses.join(", ") || "none"}; ` +
            failure,
        );
      }

      const loginError = (await loginAlert.count())
        ? await loginAlert.textContent()
        : null;
      if (loginError) throw new Error(`UI login failed: ${loginError}`);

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

      const refreshedItemRow = page.getByTestId("item-row").filter({
        has: page.getByRole("checkbox", { name: new RegExp(itemText) }),
      });
      const checkbox = refreshedItemRow.getByRole("checkbox");
      const waitForTaskState = async (
        expectedStatus: string,
        operation: string,
      ) => {
        try {
          await page.waitForFunction(
            (status) => {
              const error = document
                .querySelector("main p[role='alert']")
                ?.textContent?.trim();
              return document.body.innerText.includes(status) || Boolean(error);
            },
            expectedStatus,
            { timeout: 8_000 },
          );
        } catch (error) {
          const taskAlert = page.locator("main p[role='alert']");
          const taskError = (await taskAlert.count())
            ? await taskAlert.textContent()
            : null;
          const isChecked = await checkbox.isChecked();
          const failure =
            error instanceof Error ? error.message : String(error);
          throw new Error(
            `${operation} did not complete; checked=${isChecked}; ` +
              `error=${taskError ?? "none"}; ${failure}`,
          );
        }
      };

      await checkbox.click();
      await waitForTaskState("0 open · 1 completed", "Completing task");
      const toggleAlert = page.locator("main p[role='alert']");
      const toggleError = (await toggleAlert.count())
        ? await toggleAlert.textContent()
        : null;
      if (toggleError)
        throw new Error(`Completing task failed: ${toggleError}`);
      await expect(checkbox).toBeChecked();
      await expect(page.getByText("0 open · 1 completed")).toBeVisible();
      await expect(
        refreshedItemRow.getByText(itemText, { exact: true }),
      ).toHaveClass(/line-through/);

      await checkbox.click();
      await waitForTaskState("1 open · 0 completed", "Reopening task");
      const reopenAlert = page.locator("main p[role='alert']");
      const reopenError = (await reopenAlert.count())
        ? await reopenAlert.textContent()
        : null;
      if (reopenError) throw new Error(`Reopening task failed: ${reopenError}`);
      await expect(checkbox).not.toBeChecked();
      await expect(page.getByText("1 open · 0 completed")).toBeVisible();
      await expect(
        refreshedItemRow.getByText(itemText, { exact: true }),
      ).not.toHaveClass(/line-through/);

      await refreshedItemRow.getByRole("button", { name: "Edit" }).click();
      const editInput = refreshedItemRow.locator(
        'input:not([type="checkbox"])',
      );
      await expect(editInput).toBeEditable();
      await editInput.fill(editedItemText, { timeout: 5_000 });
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

  test("rejects anonymous REST API access with authorization errors", async () => {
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

      if (readError) {
        expectAuthorizationDenied(readError, "Anonymous list read");
      } else {
        expect(data).toEqual([]);
      }

      const { error: writeError } = await createSupabaseClient()
        .from("lists")
        .insert({ name: `anon-${randomUUID()}` });
      expectAuthorizationDenied(writeError, "Anonymous list write");
    } finally {
      if (listId) await owner.from("lists").delete().eq("id", listId);
      await owner.auth.signOut();
    }
  });

  test("isolates lists and items between two authenticated users", async () => {
    test.skip(
      !hasTwoTestAccounts,
      "Configure separate E2E_TEST_* and E2E_SECOND_TEST_* accounts.",
    );
    expect(secondEmail?.trim().toLowerCase()).not.toBe(
      email?.trim().toLowerCase(),
    );

    const userA = await createAuthenticatedSupabaseClient();
    const userB = await createAuthenticatedSupabaseClient(
      secondEmail,
      secondPassword,
    );
    const suffix = randomUUID();
    const listAName = `e2e-owner-a-${suffix}`;
    const listBName = `e2e-owner-b-${suffix}`;
    const itemABody = `e2e-item-a-${suffix}`;
    const itemBBody = `e2e-item-b-${suffix}`;
    let listAId: string | undefined;
    let listBId: string | undefined;
    let itemAId: string | undefined;
    let itemBId: string | undefined;

    try {
      const { data: userAData, error: userAIdentityError } =
        await userA.auth.getUser();
      if (userAIdentityError) throw userAIdentityError;
      if (!userAData.user) throw new Error("User A's session has no user.");

      const { data: userBData, error: userBIdentityError } =
        await userB.auth.getUser();
      if (userBIdentityError) throw userBIdentityError;
      if (!userBData.user) throw new Error("User B's session has no user.");
      expect(userAData.user.id).not.toBe(userBData.user.id);

      const { data: listA, error: listAError } = await userA
        .from("lists")
        .insert({ name: listAName })
        .select("id")
        .single();
      if (listAError) throw listAError;
      if (!listA) throw new Error("User A's test list was not created.");
      listAId = listA.id;

      const { data: itemA, error: itemAError } = await userA
        .from("items")
        .insert({ list_id: listAId, body: itemABody })
        .select("id")
        .single();
      if (itemAError) throw itemAError;
      if (!itemA) throw new Error("User A's test item was not created.");
      itemAId = itemA.id;

      const { data: listB, error: listBError } = await userB
        .from("lists")
        .insert({ name: listBName })
        .select("id")
        .single();
      if (listBError) throw listBError;
      if (!listB) throw new Error("User B's test list was not created.");
      listBId = listB.id;

      const { data: itemB, error: itemBError } = await userB
        .from("items")
        .insert({ list_id: listBId, body: itemBBody })
        .select("id")
        .single();
      if (itemBError) throw itemBError;
      if (!itemB) throw new Error("User B's test item was not created.");
      itemBId = itemB.id;

      expectRlsFiltered(
        await userA.from("lists").select("id").eq("id", listBId),
        "User A reading User B's list",
      );
      expectRlsFiltered(
        await userA.from("items").select("id").eq("id", itemBId),
        "User A reading User B's item",
      );
      expectRlsFiltered(
        await userA
          .from("lists")
          .update({ name: `${listBName}-changed-by-a` })
          .eq("id", listBId)
          .select("id"),
        "User A updating User B's list",
      );
      expectRlsFiltered(
        await userA
          .from("items")
          .update({ body: `${itemBBody}-changed-by-a`, is_done: true })
          .eq("id", itemBId)
          .select("id"),
        "User A updating User B's item",
      );
      expectRlsFiltered(
        await userA.from("lists").delete().eq("id", listBId).select("id"),
        "User A deleting User B's list",
      );
      expectRlsFiltered(
        await userA.from("items").delete().eq("id", itemBId).select("id"),
        "User A deleting User B's item",
      );

      expectRlsFiltered(
        await userB.from("lists").select("id").eq("id", listAId),
        "User B reading User A's list",
      );
      expectRlsFiltered(
        await userB.from("items").select("id").eq("id", itemAId),
        "User B reading User A's item",
      );
      expectRlsFiltered(
        await userB
          .from("lists")
          .update({ name: `${listAName}-changed-by-b` })
          .eq("id", listAId)
          .select("id"),
        "User B updating User A's list",
      );
      expectRlsFiltered(
        await userB
          .from("items")
          .update({ body: `${itemABody}-changed-by-b`, is_done: true })
          .eq("id", itemAId)
          .select("id"),
        "User B updating User A's item",
      );
      expectRlsFiltered(
        await userB.from("lists").delete().eq("id", listAId).select("id"),
        "User B deleting User A's list",
      );
      expectRlsFiltered(
        await userB.from("items").delete().eq("id", itemAId).select("id"),
        "User B deleting User A's item",
      );

      const { data: ownListA, error: ownListAError } = await userA
        .from("lists")
        .select("name")
        .eq("id", listAId)
        .single();
      if (ownListAError) throw ownListAError;
      expect(ownListA.name).toBe(listAName);

      const { data: ownItemA, error: ownItemAError } = await userA
        .from("items")
        .select("body, is_done")
        .eq("id", itemAId)
        .single();
      if (ownItemAError) throw ownItemAError;
      expect(ownItemA).toEqual({ body: itemABody, is_done: false });

      const { data: ownListB, error: ownListBError } = await userB
        .from("lists")
        .select("name")
        .eq("id", listBId)
        .single();
      if (ownListBError) throw ownListBError;
      expect(ownListB.name).toBe(listBName);

      const { data: ownItemB, error: ownItemBError } = await userB
        .from("items")
        .select("body, is_done")
        .eq("id", itemBId)
        .single();
      if (ownItemBError) throw ownItemBError;
      expect(ownItemB).toEqual({ body: itemBBody, is_done: false });
    } finally {
      const cleanupResults = await Promise.all([
        listAId
          ? userA.from("lists").delete().eq("id", listAId)
          : Promise.resolve({ error: null }),
        listBId
          ? userB.from("lists").delete().eq("id", listBId)
          : Promise.resolve({ error: null }),
      ]);
      const signOutResults = await Promise.all([
        userA.auth.signOut(),
        userB.auth.signOut(),
      ]);
      const cleanupError = cleanupResults.find((result) => result.error)?.error;
      if (cleanupError) throw cleanupError;
      const signOutError = signOutResults.find((result) => result.error)?.error;
      if (signOutError) throw signOutError;
    }
  });
});
