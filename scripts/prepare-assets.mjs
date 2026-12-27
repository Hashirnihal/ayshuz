import sharp from 'sharp';
import { mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const source = process.argv[2];
if (!source) throw new Error('Pass the directory containing the supplied attachment folders.');
const output = join(import.meta.dirname, '..', 'public', 'images');
await mkdir(output, { recursive: true });
const attachments = {
  'package-7': '9de04fd1-fb00-41f0-9d1b-88891ecde5aa',
  'package-10': '9af9c9be-4a77-47b4-97a3-23f3d7f93400',
  'package-14': '6471eed9-f559-46ac-8c3b-af443408360c',
  'package-21': 'b15dc32e-1dbc-411d-ba7c-4888cc491aed',
  'package-28': '968811d4-48ab-4175-9656-636016165f38',
  'package-40': '10f51abe-9e3d-461f-a5d9-5bc2ee38fd15',
  outpatient: 'a4ea5904-f927-4893-b62f-2eed224edbdc',
  centre: '936c6ee4-048f-4c4c-97f2-0c6c83f99dbe',
  wellness: 'b013d8be-a1c0-4b35-80fb-7639cfc8e5aa',
  brand: '7d63859d-bc36-4fe8-9b4d-eb0a6caa1815',
};
const originals = {};
for (const [name, directory] of Object.entries(attachments)) {
  const folder = join(source, directory);
  const files = (await readdir(folder)).filter(file => /\.(png|jpe?g)$/i.test(file));
  if (files.length !== 1) throw new Error(`Expected one image in ${directory}`);
  originals[name] = join(folder, files[0]);
  if (name !== 'brand') {
    await sharp(originals[name]).webp({ quality: 86 }).toFile(join(output, `${name}.webp`));
  }
}
await sharp(originals['package-14'])
  .extract({ left: 0, top: 0, width: 252, height: 460 })
  .webp({ quality: 92 }).toFile(join(output, 'mother-baby.webp'));
await sharp(originals.brand)
  .extract({ left: 39, top: 20, width: 245, height: 245 })
  .resize(320, 320).webp({ quality: 90 }).toFile(join(output, 'logo.webp'));
await sharp(originals.brand)
  .extract({ left: 109, top: 35, width: 108, height: 111 })
  .resize(180, 180, { fit: 'contain', background: '#fbf5e8' })
  .png().toFile(join(output, 'icon.png'));
await sharp(originals.wellness)
  .extract({ left: 412, top: 94, width: 355, height: 314 })
  .webp({ quality: 88 }).toFile(join(output, 'ayurveda.webp'));
await sharp(originals.wellness)
  .extract({ left: 412, top: 164, width: 340, height: 195 })
  .webp({ quality: 88 }).toFile(join(output, 'ayurveda-clean.webp'));
console.log('Optimized supplied images and extracted brand assets.');
