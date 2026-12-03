/**
 * Renderuje karuzelę: każda klatka kompozycji to jeden slajd, więc wynikiem jest
 * seria PNG gotowa do wrzucenia jako post (np. `out/rewind/01.png` ... `09.png`).
 * Jeśli istnieje kompozycja `<ID>Strip`, powstaje też podgląd całej karuzeli
 * jako jeden obraz (`podglad-cala-karuzela.png`).
 *
 * Użycie: node scripts/render-carousel.mjs <ID> [katalog-wyjściowy] [--scale=0.5]
 * Przykład: npm run remotion:carousel
 */
import fs from "node:fs";
import path from "node:path";
import {bundle} from "@remotion/bundler";
import {getCompositions, renderStill} from "@remotion/renderer";

const [compositionId, outDirArg, ...flags] = process.argv.slice(2);

if (!compositionId) {
  console.error("Podaj ID kompozycji, np. node scripts/render-carousel.mjs PostRewind2026 out/rewind");
  process.exit(1);
}

const repoRoot = path.resolve(import.meta.dirname, "..");
const outDir = path.resolve(repoRoot, outDirArg ?? path.join("out", compositionId));
const scaleFlag = flags.find((flag) => flag.startsWith("--scale="));
const scale = scaleFlag ? Number(scaleFlag.slice("--scale=".length)) : 1;

if (!Number.isFinite(scale) || scale <= 0) {
  console.error("Skala musi być liczbą większą od 0, np. --scale=0.5");
  process.exit(1);
}

fs.mkdirSync(outDir, {recursive: true});

const serveUrl = await bundle({
  entryPoint: path.join(repoRoot, "src", "index.ts"),
  outDir: path.join(repoRoot, "out", ".bundle-carousel"),
  enableCaching: false
});

const compositions = await getCompositions(serveUrl, {logLevel: "warn"});
const composition = compositions.find((item) => item.id === compositionId);

if (!composition) {
  const available = compositions.map((item) => item.id).join(", ");
  console.error(`Nie znaleziono kompozycji ${compositionId}. Dostępne: ${available}`);
  process.exit(1);
}

for (let frame = 0; frame < composition.durationInFrames; frame += 1) {
  const fileName = `${String(frame + 1).padStart(2, "0")}.png`;
  await renderStill({
    composition,
    serveUrl,
    output: path.join(outDir, fileName),
    frame,
    imageFormat: "png",
    scale,
    overwrite: true,
    logLevel: "warn"
  });
  console.log(`OK ${fileName} (klatka ${frame})`);
}

// Podgląd całej karuzeli: slajdy obok siebie na jednym wspólnym tle.
const strip = compositions.find((item) => item.id === `${compositionId}Strip`);

if (strip) {
  const stripFile = "podglad-cala-karuzela.png";
  const stripScale = Math.min(scale, 0.4);
  await renderStill({
    composition: strip,
    serveUrl,
    output: path.join(outDir, stripFile),
    frame: 0,
    imageFormat: "png",
    scale: stripScale,
    overwrite: true,
    logLevel: "warn"
  });
  console.log(`OK ${stripFile} (cała karuzela ${strip.width}x${strip.height}, skala ${stripScale})`);
}

console.log(`Gotowe: ${composition.durationInFrames} slajdów w ${outDir}`);
