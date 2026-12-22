/**
 * Prepare phone photos for the evaluation.
 *
 *   npm run eval:prep -- --in "C:\\Users\\me\\Pictures\\climbing" --out eval/images
 *
 * - Applies the EXIF rotation. Phones store many photos sideways plus a "rotate me" flag: your browser
 *   honors the flag, but the model may not, so hold coordinates would be rotated 90 degrees wrong.
 * - Downscales to at most --max pixels on the long edge (default 1600) and saves JPEG.
 * - Strips ALL metadata, including GPS location and camera/owner info.
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";

function arg(name: string, fallback?: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

const EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".avif", ".tif", ".tiff"]);

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : EXTS.has(path.extname(e.name).toLowerCase()) ? [p] : [];
  });
}

async function main() {
  const inDir = arg("in");
  if (!inDir) throw new Error('Usage: npm run eval:prep -- --in <folder with photos> [--out eval/images] [--max 1600]');
  const outDir = path.resolve(arg("out", "eval/images")!);
  const max = Number(arg("max", "1600"));
  fs.mkdirSync(outDir, { recursive: true });

  const files = walk(path.resolve(inDir)).sort();
  if (files.length === 0) throw new Error(`No photos found in ${inDir}`);
  const used = new Set(fs.readdirSync(outDir));
  let ok = 0, failed = 0;

  for (const file of files) {
    let base = path.basename(file, path.extname(file)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "photo";
    let name = `${base}.jpg`;
    for (let n = 2; used.has(name); n++) name = `${base}-${n}.jpg`;
    try {
      const meta = await sharp(file).metadata();
      const rotated = (meta.orientation ?? 1) > 1;
      const info = await sharp(file)
        .rotate() // apply EXIF orientation, then drop the flag
        .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toFile(path.join(outDir, name)); // sharp strips metadata unless asked to keep it
      used.add(name);
      ok++;
      console.log(`${path.basename(file)} -> ${name}  ${meta.width}x${meta.height} -> ${info.width}x${info.height}${rotated ? `  (rotated, EXIF orientation ${meta.orientation})` : ""}`);
    } catch (e) {
      failed++;
      console.log(`FAILED ${path.basename(file)}: ${(e as Error).message}${/\.(heic|heif)$/i.test(file) ? "  (iPhone HEIC? export it as JPEG, or set the iPhone to Most Compatible)" : ""}`);
    }
  }
  console.log(`\nDone: ${ok} prepared, ${failed} failed. Output: ${outDir}\nNext: open eval/label.html in your browser and label these photos.`);
  if (failed && !ok) process.exit(1);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
