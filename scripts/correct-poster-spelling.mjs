import sharp from 'sharp';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Only these text regions are edited; logos, photographs, prices and schedules stay intact.
const corrections = {
  7: [
    ['Complimentary', 65, 747, 215, 28, 'banner'],
    ['Alternate Days', 597, 548, 133, 23, 'gold'],
    ['8 times', 342, 912, 76, 18, 'meal'],
    ['4 times', 448, 912, 77, 18, 'meal'],
  ],
  10: [
    ['Complimentary', 64, 757, 216, 29, 'banner'],
    ['Alternate Days', 597, 508, 133, 23, 'gold'],
    ['Kizhi', 436, 644, 44, 23, 'white'],
    ['8 times', 342, 920, 76, 18, 'meal'],
    ['4 times', 448, 920, 77, 18, 'meal'],
  ],
  14: [
    ['Complimentary', 64, 773, 216, 29, 'banner'],
    ['Alternate Days', 247, 729, 108, 23, 'gold'],
    ['Kizhi', 442, 589, 44, 23, 'white'],
    ['Njavara Kizhi', 442, 612, 106, 24, 'white'],
    ['8 times', 342, 933, 76, 18, 'meal'],
    ['4 times', 448, 933, 77, 18, 'meal'],
  ],
  21: [
    ['Complimentary', 64, 780, 216, 28, 'banner'],
    ['Alternate Days', 249, 737, 108, 23, 'gold'],
    ['Kizhi', 446, 591, 44, 24, 'white'],
    ['Njavara Kizhi', 446, 615, 106, 25, 'white'],
    ['8 times', 342, 932, 76, 18, 'meal'],
    ['4 times', 448, 932, 77, 18, 'meal'],
  ],
  28: [
    ['Complimentary', 64, 778, 216, 28, 'banner'],
    ['Alternate Days', 247, 733, 108, 23, 'gold'],
    ['Kizhi', 442, 591, 44, 24, 'white'],
    ['Njavara Kizhi', 442, 615, 106, 25, 'white'],
    ['8 times', 342, 934, 76, 18, 'meal'],
    ['4 times', 448, 934, 77, 18, 'meal'],
  ],
  40: [
    ['Complimentary', 64, 777, 216, 28, 'banner'],
    ['Alternate Days', 250, 730, 109, 23, 'gold'],
    ['Kizhi', 443, 589, 44, 25, 'white'],
    ['Njavara Kizhi', 443, 613, 106, 25, 'white'],
    ['8 times', 342, 934, 76, 19, 'meal'],
    ['4 times', 448, 934, 77, 19, 'meal'],
  ],
};

export async function correctPosterSpelling(input, days) {
  const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.width !== 768 || info.height !== 1152 || !corrections[days]) {
    throw new Error(`Unexpected source artwork for ${days}-day poster; review text coordinates before editing.`);
  }
  const original = Buffer.from(data);
  const overlays = [];
  const regions = [];
  for (const [label, left, top, width, height, style] of corrections[days]) {
    const dark = style === 'banner' || style === 'meal';
    let xMin = left + width, yMin = top + height, xMax = left, yMax = top;
    for (let y = top; y < top + height; y++) {
      for (let x = left; x < left + width; x++) {
        const i = (y * info.width + x) * 3;
        const [r, g, b] = original.subarray(i, i + 3);
        const foreground = dark ? r < 110 && g < 150 && b < 100
          : style === 'gold' ? r > 160 && g > 130 && b < 140 : r > 160 && g > 160 && b > 100;
        if (foreground) {
          xMin = Math.min(xMin, x); xMax = Math.max(xMax, x);
          yMin = Math.min(yMin, y); yMax = Math.max(yMax, y);
        }
      }
    }
    if (xMax - xMin < width * .45 || yMax - yMin < 8) {
      throw new Error(`Could not isolate "${label}" on ${days}-day poster.`);
    }
    xMin--; yMin--; xMax++; yMax++;
    for (let y = yMin; y <= yMax; y++) {
      const fraction = (y - yMin + 1) / (yMax - yMin + 2);
      for (let x = xMin; x <= xMax; x++) {
        for (let c = 0; c < 3; c++) {
          const above = original[((yMin - 1) * info.width + x) * 3 + c];
          const below = original[((yMax + 1) * info.width + x) * 3 + c];
          data[(y * info.width + x) * 3 + c] = Math.round(above * (1 - fraction) + below * fraction);
        }
      }
    }
    const color = dark ? '#173c13' : style === 'gold' ? '#ffdc42' : '#f6f3db';
    const family = style === 'banner' ? 'Times New Roman' : 'Arial Narrow';
    const glyphs = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="80"><text x="2" y="50" font-family="${family}" font-weight="bold" font-size="40" fill="${color}">${label}</text></svg>`))
      .trim().png().toBuffer();
    const rendered = await sharp(glyphs).resize({ width: xMax - xMin - 1, height: yMax - yMin - 1, fit: 'inside' }).png().toBuffer();
    overlays.push({ input: rendered, left: xMin + 1, top: yMin + 1 });
    regions.push({ label, left: xMin, top: yMin, width: xMax - xMin + 1, height: yMax - yMin + 1 });
  }
  const buffer = await sharp(data, { raw: info }).composite(overlays).webp({ lossless: true }).toBuffer();
  const output = await sharp(buffer).removeAlpha().raw().toBuffer();
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 3;
      if (original.subarray(i, i + 3).equals(output.subarray(i, i + 3))) continue;
      if (!regions.some(r => x >= r.left && x < r.left + r.width && y >= r.top && y < r.top + r.height)) {
        throw new Error(`Artwork changed outside the spelling regions on the ${days}-day poster.`);
      }
    }
  }
  return buffer;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [source, destination] = process.argv.slice(2);
  if (!source || !destination || resolve(source) === resolve(destination)) {
    throw new Error('Provide separate source and output folders containing the original package-N.webp files.');
  }
  await mkdir(destination, { recursive: true });
  for (const days of Object.keys(corrections)) {
    const filename = `package-${days}.webp`;
    const corrected = await correctPosterSpelling(await readFile(join(source, filename)), days);
    await writeFile(join(destination, filename), corrected);
    console.log(`Corrected ${filename}; all pixels outside the text regions verified unchanged.`);
  }
}
