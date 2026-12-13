// Run from /playground via playwright-cli run-code --filename=tests/comparison.browser.js.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- CLI function expression
async page => {
  const check = (condition, message) => {
    if (!condition) throw Error(message);
  };
  await page.setViewportSize({ width: 1360, height: 960 });
  await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "dark" });
  await page.reload();
  await page.locator("label").filter({ has: page.locator('input[name="category"]'), hasText: "Cursor" }).click();
  const study = page.getByRole("region", { name: "Card construction" });
  const button = name => study.getByRole("button", { name, exact: true });
  const panel = study.getByText("Construction settings", { exact: true });
  const stages = study.locator("dl dd:first-of-type").filter({ hasText: "Complete" });
  const cards = study.locator("[data-stage]");
  await button("Compare").click();
  await panel.click();
  await study.getByRole("slider", { name: "Playback ×" }).press("End");
  await panel.click();
  await button("Compare Both").click();
  await cards.last().locator("[data-skeleton]").waitFor({ timeout: 5000 });
  await button("Pause").click();
  const stats = await study.locator("dl").allInnerTexts();
  check(!await cards.first().locator("[data-skeleton]").isVisible(), "Sequential media started early");
  check(Number(await study.locator("dl").last().locator("dd").nth(3).innerText()) > 1, "No overlap");
  await page.waitForTimeout(250);
  check(String(stats) === String(await study.locator("dl").allInnerTexts()), "Paused clock changed");
  await button("Resume").click();
  await stages.nth(1).waitFor({ timeout: 11000 });
  const totals = (await study.locator("dl").evaluateAll(items => items.map(dl =>
    parseFloat(dl.querySelectorAll("dd")[2].textContent))));
  check(totals[0] > totals[1], "Sequential should take longer");
  await study.getByLabel("Right mode").selectOption("staggered");
  await button("Replay right").click();
  check(await stages.count() === 1, "Independent replay affected left");
  await button("Cancel").click();
  check(!await study.locator("[inert], [data-skeleton]").count(), "Incomplete cancellation");
  await button("Grouped cards").click();
  check(await cards.count() === 3 && await cards.getByText(/Colour study/i).count() === 3, "Group membership");
  await button("Play").click();
  await study.getByText("Geometry", { exact: true }).filter({ visible: true }).nth(2).waitFor();
  await button("Skip").click();
  await button("Independent groups").click();
  await panel.click();
  await study.getByLabel("Group order").selectOption("reverse");
  await panel.click();
  await button("Play").click();
  await study.locator("dl").last().getByText("Geometry").waitFor();
  check(await study.locator("dl").first().getByText("Queued").isVisible(), "Group order");
  await button("Skip").click();
  check(!await study.locator("[inert], [data-skeleton]").count(), "Group skip leaked");
  return { stats, totals };
}
