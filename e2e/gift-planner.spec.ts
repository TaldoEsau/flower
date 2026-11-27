import { expect, test } from "@playwright/test";

test("agenda do presente gera links com calendário", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Agenda do presente")).toBeVisible();

  await page.getByLabel("E-mail que recebe o link").fill("teste@gmail.com");

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const picks = [5, 12, Math.min(20, lastDay)].filter((day, index, all) => all.indexOf(day) === index);

  for (const day of picks) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    await page.getByRole("button", { name: key }).click();
  }

  await expect(page.getByText(`${picks.length}/3 data(s)`)).toBeVisible();
  await expect(page.getByLabel("Horário do e-mail")).toHaveCount(0);

  await page.getByRole("button", { name: "Cadastrar agenda" }).click();
  await expect(page.getByText("Links para teste@gmail.com")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("link", { name: /\/p\// })).toHaveCount(picks.length);
});
