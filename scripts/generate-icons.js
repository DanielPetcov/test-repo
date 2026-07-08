import sharp from "sharp";
import fs from "fs";
import { fileURLToPath } from "url";
import path from "path";

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceIcon = path.join(__dirname, "../src/assets/hero.png");
const outputDir = path.join(__dirname, "../public/icons");

console.log(sourceIcon);

// Create output directory if it doesn't exist
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function generateIcons() {
  console.log("Generating PWA icons...");

  for (const size of sizes) {
    const outputPath = path.join(outputDir, `icon-${size}x${size}.png`);

    await sharp(sourceIcon)
      .resize(size, size, {
        fit: "contain",
        background: { r: 255, g: 255, b: 255, alpha: 0 },
      })
      .png()
      .toFile(outputPath);

    console.log(`Generated: icon-${size}x${size}.png`);
  }

  // Generate maskable icon with padding for safe area
  const maskableSize = 512;
  const padding = Math.floor(maskableSize * 0.1); // 10% padding

  await sharp(sourceIcon)
    .resize(maskableSize - padding * 2, maskableSize - padding * 2, {
      fit: "contain",
      background: { r: 255, g: 255, b: 255, alpha: 0 },
    })
    .extend({
      top: padding,
      bottom: padding,
      left: padding,
      right: padding,
      background: { r: 52, g: 152, b: 219, alpha: 1 }, // theme color
    })
    .png()
    .toFile(path.join(outputDir, "maskable-icon-512x512.png"));

  console.log("Generated: maskable-icon-512x512.png");
  console.log("Icon generation complete!");
}

generateIcons().catch(console.error);
