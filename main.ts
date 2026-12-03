import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { png, rect, typesetter } from './canvas.ts';
import { drawMap } from './map.ts';
import { drawScene, sceneHeight, sceneWidth } from './scenes.ts';

function load(name) {
  const asset = new URL(`./build/${name}.json.gz`, import.meta.url);
  return JSON.parse(gunzipSync(readFileSync(asset)).toString('utf8'));
}

const stories = load('svg-data');
const print = typesetter(load('glyphs'));
const regions = new Map([
  ['Africa', ['AFR', '865126']],
  ['East Asia', ['E ASIA', '326049']],
  ['Europe', ['EUROPE', '245d72']],
  ['Latin America', ['LAT AM', '853b50']],
  ['Middle East', ['MID E', '903c27']],
  ['North America', ['N AM', '365178']],
  ['Oceania', ['OCE', '336568']],
  ['South Asia', ['S ASIA', '66457b']],
  ['Southeast Asia', ['SE ASIA', '65501e']],
]);
const regionCounts = new Map();
const fields = new Set();
for (const [index, story] of stories.entries()) {
  if (story.number !== index + 1 || !regions.has(story.region) ||
      !['CONFIRMED', 'REPORTED', 'CLAIM'].includes(story.confidence)) {
    throw Error('Invalid story metadata');
  }
  fields.add(story.field);
  regionCounts.set(story.region, (regionCounts.get(story.region) ?? 0) + 1);
}
if (stories.length !== 38 || [...regionCounts.values()].some(count => count > 6)) {
  throw Error('Story count or regional cap violated');
}
const leads = stories.slice(0, 12);
const briefs = stories.slice(12);
const paper = 'f5edda';
const cream = 'fff9ec';
const ink = '142f35';
const accent = '9c3b30';
const quiet = '495a54';
rect(0, 0, 1024, 1024, paper);
rect(20, 14, 984, 5, ink);
print('THE WORLD TODAY', 20, 76, 70, 984, 'display', ink);
print('Thursday 3 December 2026', 22, 110, 29, 477, 'bold', accent);
print(`${stories.length} STORIES · ${regionCounts.size} REGIONS · ${fields.size} FIELDS`,
  507, 110, 29, 495, 'bold', ink);

let barX = 20;
for (const [region, [label, color]] of regions) {
  const count = regionCounts.get(region);
  if (!count) continue;
  rect(barX, 120, 108, 29, color);
  print(`${label} ${count}`, barX + 6, 142, 22, 96, 'bold', cream);
  barX += 109.4;
}

for (const [index, story] of leads.entries()) {
  const x = 20 + index % 4 * 248;
  const y = 157 + Math.floor(index / 4) * 150;
  const color = regions.get(story.region)[1];
  rect(x, y, sceneWidth, 148, cream);
  drawScene(index, x, y);
  rect(x, y + sceneHeight, sceneWidth, 4, color);
  rect(x + 5, y + 4, 23, 16, color);
  print(String(story.number).padStart(2, '0'), x + 8, y + 16, 12, 18, 'bold', cream);
  rect(x + 157, y + 4, 78, 16, ink);
  print(story.confidence, x + 162, y + 15, 10, 67, 'bold', cream);
  story.headline.forEach((line, row) => {
    print(line, x + 6, y + 101 + 26 * row, 25, 228, 'display', ink);
  });
  print(story.detail, x + 6, y + 145, 10.5, 228, 'bold', quiet);
}

rect(20, 608, 984, 2, ink);
print('ALSO TODAY', 20, 632, 21, 270, 'display', ink);
for (const [index, story] of briefs.entries()) {
  const x = 20 + Math.floor(index / 13) * 497;
  const y = 650 + index % 13 * 14;
  if (index % 13 % 2 === 0) rect(x, y - 11, 487, 14, 'eae2d0');
  print(String(story.number), x + 4, y, 12, 21, 'bold', regions.get(story.region)[1]);
  print(story.headline, x + 28, y, 13, 382, 'body', ink);
  print(story.confidence, x + 415, y, 9, 68, 'bold', quiet);
}

rect(20, 828, 984, 2, ink);
print('LEAD LOCATIONS', 20, 848, 16, 286, 'display', ink);
drawMap(print, leads, 20, 855);
rect(320, 835, 684, 131, 'eee1c7');
print('DATE VERIFICATION', 333, 855, 17, 652, 'display', accent);
const dateNotes = [
  '05   Nepal’s declaration was Thursday. The floods were in August.',
  '18   Boca kicked off at 23:00 on 2 December in Argentina, already 3 December UTC.',
  '30   Beijing confirmed the visit had ended on Thursday.',
  '37   Bail was refused Thursday. Extradition was reported on 2 December.',
];
dateNotes.forEach((note, row) => print(note, 333, 874 + 15 * row, 13, 652, 'body', ink));
print('REPORTED TIMES · AP published Kyiv 08:55:27 and WMO 08:23:07 UTC.',
  333, 951, 12, 652, 'bold', quiet);
rect(20, 974, 984, 1, ink);
print('METHOD · Events, substantive developments or first reports dated 3 December UTC. Publication times are identified as such.',
  20, 990, 11, 984, 'bold', ink);
print('SOURCES · AP, AFP, WMO, PRS Legislative Research, France 24, BHP, Yonhap, GMA News, ABC News Australia and other reporting.',
  20, 1008, 11, 984, 'body', quiet);

const image = png();
if (image.length > 1048576) throw Error('PNG exceeds 1 MiB');
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(output, { recursive: true });
writeFileSync(join(output, 'entry.png'), image);
if (process.env.NEWS_PREVIEW_PATH) {
  writeFileSync(process.env.NEWS_PREVIEW_PATH, png(300));
}
