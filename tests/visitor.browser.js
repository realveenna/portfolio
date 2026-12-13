// Run at /playground with playwright-cli run-code --filename=tests/visitor.browser.js.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- CLI function expression
async page => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await page.locator('label:has(input[value="Cursor"])').click();
  const button = page.getByRole("button", { name: "Preview link state" });
  const slider = page.getByRole("slider", { name: "Resting dot size" });
  const path = page.locator('svg[class*="visitor"] path');
  const check = (condition, message) => { if (!condition) throw Error(message); };
  const defaults = async () => {
    const values = await slider.evaluate(node =>
      Array.from(node.parentElement.parentElement.querySelectorAll('input')).map(input => input.value));
    check(values.join() === "11,23,32,1,0.68,0.55,19,25,0.18,#a4f5d8", values.join());
  };
  const verify = async (node, x) => {
    await page.waitForTimeout(80);
    check(await node.evaluate(el => getComputedStyle(el).cursor === "none" &&
      Array.from(el.querySelectorAll("*")).every(child => getComputedStyle(child).cursor === "none")),
    "Native cursor visible");
    check(await path.evaluate((p, x) => !!p.getAttribute("d") &&
      (x === undefined || Math.abs(new DOMMatrix(getComputedStyle(p.parentNode).transform).m41 - x) < 2), x),
    "Missing or stuck visitor");
  };
  await defaults();
  await button.hover();
  await verify(button);
  await page.mouse.down();
  await verify(button);
  await page.mouse.up();
  await verify(button);
  await slider.hover();
  const box = await slider.boundingBox();
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * .69, y);
  await page.mouse.down();
  for (const fraction of [.5, .25, .1]) {
    const x = box.x + box.width * fraction;
    await page.mouse.move(x, y + (fraction === .25 ? 32 : 0), { steps: 5 });
    await verify(slider, x);
  }
  await page.mouse.up();
  check(await slider.inputValue() !== "11", "Range did not change");
  await page.getByRole("button", { name: "Reset cursor" }).click();
  await defaults();
  const link = page.getByRole("link", { name: "View artwork" }).first();
  await link.locator("svg").hover();
  await verify(link);
  await page.locator('label:has(input[value="Components"])').click();
  const editor = page.getByPlaceholder("Add a title");
  await editor.hover();
  check(!await path.getAttribute("d") && await editor.evaluate(el => getComputedStyle(el).cursor !== "none"),
    "Editing cursor fallback");
  await page.locator('label:has(input[value="Cursor"])').click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await button.hover();
  check(!await path.getAttribute("d") && await button.evaluate(el => getComputedStyle(el).cursor !== "none"),
    "Reduced motion fallback");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  return "Visitor settings, button press, slider capture, reset, nested SVG and reduced motion passed";
}
