import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

// Offline only. Use the image codec already installed with Next.
const require = createRequire(import.meta.url);
const sharp = require(require.resolve("sharp", { paths: [require.resolve("next")] }));
const file = name => fileURLToPath(new URL(name, import.meta.url));
const master = file("../private/portrait-master.png");
const { data, info } = await sharp(master).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const fingerprint = createHash("sha256").update(data).digest("hex");
if (info.width !== 1122 || info.height !== 1402 || info.channels !== 3 ||
    fingerprint !== "fb7b3e89b4cac0defca5d1cb46fcfd3099993f31493f1039964a79bffc2729ca") {
  throw Error("The master does not match the approved portrait.");
}

// Match the mask viewBox. Only the derivative is cropped. No scale or face edits.
const crop = { left: 238, top: 49, width: 636, height: 636 };
const { width, height } = crop;
const rgb = await sharp(data, { raw: info }).extract(crop).raw().toBuffer();
const alpha = await sharp(file("./portrait-mask.svg")).extractChannel("alpha").blur(2.1).raw().toBuffer();
if (alpha.length !== width * height) throw Error("Unexpected mask dimensions.");
const raw = { width, height, channels: 4 };
const masked = Buffer.alloc(width * height * 4);
for (let i = 0; i < alpha.length; i++) {
  // Discard the original backdrop, including hidden RGB.
  if (!alpha[i]) continue;
  rgb.copy(masked, 4 * i, 3 * i, 3 * i + 3);
  masked[4 * i + 3] = alpha[i];
}
const luminance = Buffer.from(masked);
for (let i = 0; i < luminance.length; i += 4) {
  const tone = Math.round(.2126 * masked[i] + .7152 * masked[i + 1] + .0722 * masked[i + 2]);
  luminance.fill(tone, i, i + 3);
}

for (const [name, pixels] of [
  ["../private/portrait-masked.png", masked],
  ["../app/playground/portrait/portrait-luminance.png", luminance],
]) {
  const output = file(name);
  if (process.argv.includes("--check")) {
    const saved = await sharp(await readFile(output)).raw().toBuffer();
    if (!saved.equals(pixels)) throw Error("Portrait derivative mismatch in " + name);
  } else {
    await writeFile(output, await sharp(pixels, { raw }).png().toBuffer(), { flag: "wx" });
  }
}
