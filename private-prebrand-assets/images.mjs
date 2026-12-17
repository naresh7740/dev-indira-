import sharp from "sharp";
import fs from "node:fs";
const dir = process.argv[2] + "/";
for (const [i, key] of ["ee4e", "971c", "8894", "0fc4", "ccda"].entries()) {
  const input =
    dir + fs.readdirSync(dir).find((n) => n.startsWith("exec-" + key));
  const { width, height } = await sharp(input).metadata();
  await sharp(input)
    .resize(400)
    .png()
    .toFile("node_modules/check" + i + ".png");
  if (!i) {
    await sharp(input)
      .resize(1450)
      .webp({ quality: 90 })
      .toFile("public/hero.webp");
    continue;
  }
  const cols = i === 1 ? 3 : i === 4 ? 4 : 5,
    w = Math.floor(width / cols),
    h = Math.floor(height / (i === 1 ? 2 : 4));
  for (let j = 0; j < (i === 1 ? 3 : i === 4 ? 15 : 20); j++)
    await sharp(input)
      .extract({
        left: (j % cols) * w,
        top:
          i === 3
            ? Math.floor([0, 0.305, 0.56, 0.785][Math.floor(j / cols)] * height)
            : Math.floor(j / cols) * h,
        width: w,
        height:
          i === 3
            ? Math.floor(
                [0.305, 0.255, 0.225, 0.215][Math.floor(j / cols)] * height,
              )
            : h,
      })
      .webp({ quality: 92 })
      .toFile(
        "public/" + (i === 1 ? "c" + j : "p" + ((i - 2) * 20 + j)) + ".webp",
      );
}
