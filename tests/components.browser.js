// Run with playwright-cli run-code --filename=tests/components.browser.js on /playground.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- The CLI evaluates one function expression.
async page => {
  function check(condition, message) {
    if (!condition) throw new Error(message);
  }
  const category = name => page.getByText(name, { exact: true })
    .filter({ has: page.locator('input[name="category"]') });
  const library = page.getByRole("region", { name: "Components" });
  await category("Components").click();
  const roots = await library.locator("[data-component]").evaluateAll(nodes =>
    [...new Set(nodes.map(node => node.dataset.component))]);
  check(roots.length === 13, "Missing component specimens");
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    check(await library.evaluate(node => node.scrollWidth <= node.clientWidth), "Overflow at " + width);
    const columns = await library.locator("#cards [data-component=Grid]").evaluate(node =>
      getComputedStyle(node).gridTemplateColumns.split(" ").length);
    check(columns === (width < 640 ? 1 : width < 1024 ? 2 : 3), "Grid at " + width);
  }

  const next = library.getByRole("button", { name: "Next plate" });
  const previous = library.getByRole("button", { name: "Previous plate" });
  await library.getByRole("link", { name: "Fields" }).focus();
  await page.keyboard.press("Tab");
  check(await next.evaluate(el => el.matches(":focus-visible") && getComputedStyle(el).outlineStyle === "solid"),
    "Keyboard focus missing");
  const caption = library.locator("figcaption");
  const first = await caption.innerText();
  await page.keyboard.press("Enter");
  check(await caption.innerText() !== first, "Next plate did not update");
  await page.keyboard.press("Tab");
  check(await previous.evaluate(el => el.matches(":focus-visible")), "Previous plate focus");
  await page.keyboard.press("Space");
  check(await caption.innerText() === first, "Previous plate did not restore caption");
  const fields = library.getByRole("textbox");
  check(await fields.count() === 3 && await fields.last().isDisabled(), "Input states");
  const details = await fields.evaluateAll(nodes => nodes.map(node => ({
    label: node.labels[0]?.textContent, height: node.getBoundingClientRect().height,
    descriptions: node.getAttribute("aria-describedby")?.split(" ").map(id => document.getElementById(id)?.textContent),
  })));
  check(details.every(({ label, height }, i) => label && height >= [44, 48, 56][i]), "Input labels or sizes");
  check(await fields.nth(1).getAttribute("aria-invalid") === "true" &&
    details[1].descriptions?.length === 2 && details[1].descriptions.every(Boolean), "Input descriptions");

  await category("Shape & depth").click();
  const samples = page.locator('[aria-controls="button-states"]');
  check(await samples.count() === 6, "Missing button styles");
  for (const [i, size] of ["Small", "Medium", "Large"].entries()) {
    await page.getByText(size, { exact: true }).filter({ has: page.locator("input") }).click();
    const heights = await samples.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().height));
    check(heights.every(height => height >= [44, 48, 56][i]), "Button target size");
  }
  for (const sample of await samples.all()) {
    await sample.click();
    const states = page.locator("#button-states .ds-button");
    check(await states.count() === 5 && await states.last().isDisabled(), "Button states");
    check(await states.first().getAttribute("data-variant") === await sample.getAttribute("data-variant"),
      "Wrong selected variant");
  }

  await category("Motion").click();
  const signature = page.locator('section[aria-label="Motion"] [data-variant="signature"]');
  const slider = page.getByRole("slider", { name: "Border drawn" });
  await slider.press("Home");
  check(await signature.getAttribute("href") === null && await signature.getAttribute("inert") !== null,
    "Drawing must gate navigation");
  check(await signature.locator("[data-border]").evaluate(el =>
    parseFloat(getComputedStyle(el).strokeDashoffset) === 100), "Base path is not empty");
  await slider.press("End");
  check(await signature.getAttribute("href") === "#cover", "Navigation did not recover");
  const path = await signature.locator("[data-border]").getAttribute("d");
  check(path && path === await signature.locator("[data-signal]").getAttribute("d"), "Mismatched paths");
  await category("Components").click();
  return { roots, details };
}
