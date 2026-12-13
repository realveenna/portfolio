// Run on /playground with playwright-cli run-code --filename=tests/construction.browser.js.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- CLI expects a function expression.
async page => {
  const check = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  const choose = label => page.locator("label").filter({
    has: page.locator('input[name="category"]'), hasText: label,
  }).click();
  const study = page.getByRole("region", { name: "Card construction" });
  const card = study.locator('[data-component="Card"]');
  const play = study.getByRole("button", { name: /Build card|Replay/ });
  const skip = study.getByRole("button", { name: "Skip" });
  const overlay = study.locator("[data-overlay]");

  async function finished() {
    await page.locator('section[aria-label="Card construction"][data-phase="finished"]').waitFor();
    check(!await overlay.isVisible(), "Overlay remained after handoff");
    check(await study.locator("[data-skeleton]").count() === 0, "Leftover skeleton");
    check(await card.evaluate(node => !node.inert && node.querySelector("a").tabIndex === 0 &&
      getComputedStyle(node.querySelector("img")).opacity === "1" &&
      getComputedStyle(node.querySelector("a path")).strokeDasharray === "none"),
      "Image, SVG or interactive handoff incomplete");
    check(await card.isVisible() && await card.locator("h3").innerText() === "Afterglow", "Incomplete card");
    check(await card.evaluate(node => [node, ...node.children].every(el => {
      const css = getComputedStyle(el);
      return css.opacity === "1" && css.clipPath === "none" && css.visibility === "visible";
    })), "Residual construction styles");
  }

  await page.reload();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 850 });
  await choose("Cursor");
  const settings = study.getByText("Construction settings", { exact: true });
  await settings.click();
  check(await study.getByLabel("Element mode").inputValue() === "staggered", "Default element mode");
  await study.getByLabel("Element mode").selectOption("sequential");
  await settings.click();
  await play.focus();
  await play.press("Enter");
  await overlay.waitFor();
  check(await overlay.evaluate(el => el.getAttribute("aria-hidden") === "true" &&
    getComputedStyle(el).pointerEvents === "none"), "Overlay intercepts visitors");
  await play.press("Space");
  await skip.press("Enter");
  await finished();
  check(await play.evaluate(el => el.matches(":focus-visible")), "Focus lost on skip");

  await play.click();
  await overlay.waitFor();
  await page.waitForFunction(() => {
    const box = document.querySelector("[data-selection]").getBoundingClientRect();
    return box.width > 20 && box.height === 0;
  }, undefined, { timeout: 5000 });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.waitForFunction(() => {
    const stage = document.querySelector('section[aria-label="Card construction"]');
    const selection = stage.querySelector("[data-selection]").getBoundingClientRect();
    const shell = stage.querySelector('[data-component="Card"]').getBoundingClientRect();
    return stage.dataset.phase === "building" &&
      ["width", "height", "x", "y"].every(key => Math.abs(selection[key] - shell[key]) < 1);
  }, undefined, { timeout: 8000 });
  await page.waitForFunction(() => {
    const stage = document.querySelector('section[aria-label="Card construction"]');
    const shell = stage.querySelector('[data-component="Card"]');
    return stage.querySelector('[data-tool="type"]') && shell.inert &&
      getComputedStyle(shell.querySelector("h3")).clipPath.startsWith("polygon") &&
      stage.querySelector('[data-caret][data-active=true]') &&
      getComputedStyle(shell.querySelector("p")).visibility === "hidden" &&
      getComputedStyle(stage.querySelector('[data-tool="type"]')).opacity === "0";
  }, undefined, { timeout: 5500 });
  const height = (await card.boundingBox()).height;
  await card.locator("[data-skeleton]").waitFor({ timeout: 9000 });
  check(await card.locator("img").evaluate(el => getComputedStyle(el).opacity === "0"),
    "Image before reveal");
  check(await card.locator("[data-skeleton]").count() === 1, "Duplicated or missing placeholder");
  await study.getByRole("button", { name: "Pause" }).click();
  const progress = card.locator("[data-skeleton] > div");
  const value = await progress.getAttribute("style");
  await page.waitForTimeout(200);
  check(await progress.getAttribute("style") === value, "Progress moved during pause");
  await study.getByRole("button", { name: "Resume" }).click();
  await overlay.locator('[data-tool="draw"]').waitFor({ timeout: 14000 });
  await finished();
  check((await card.boundingBox()).height === height, "Layout shifted during construction");
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Mobile overflow");

  await study.getByText("Construction settings", { exact: true }).click();
  const speed = study.getByRole("slider", { name: "Playback ×" });
  await speed.press("End");
  check(await speed.inputValue() === "3", "Speed control");
  await study.getByText("Construction settings", { exact: true }).click();
  await play.click();
  await card.locator("[data-skeleton]").waitFor();
  await play.click();
  check(await card.locator("[data-skeleton]").count() === 1, "Replay leaked the old overlay");
  await skip.click();
  await finished();
  await play.click();
  await overlay.waitFor();
  await study.getByRole("button", { name: "Pause" }).click();
  await choose("Typography");
  await page.waitForFunction(() => document.querySelector('section[aria-label="Card construction"]').dataset.phase === "finished");
  await choose("Cursor");
  await finished();
  await play.click();
  await overlay.waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await finished();
  check(!await play.isVisible(), "Motion controls still active");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  return "Keyboard, replay, skip, resize, completion, cancellation and reduced motion passed";
}
