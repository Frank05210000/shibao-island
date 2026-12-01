import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// Initialize global browser-like environment for data.js
global.window = global;
global.SB = {};

// Load data.js
const projectRoot = path.resolve(__dirname, '..');
require(path.join(projectRoot, 'js', 'data.js'));

const dataIslands = global.SB.DATA?.islands;
if (!dataIslands || !Array.isArray(dataIslands)) {
  throw new Error('Failed to load SB.DATA.islands from js/data.js');
}

// 1. 8 島 id / name / dim
const islands = dataIslands.map(isl => ({
  id: isl.id,
  name: isl.name,
  dim: isl.dim
}));

if (islands.length !== 8) {
  throw new Error(`Expected 8 islands, got ${islands.length}`);
}

// 2. 每題的 island / concept / level
const quizzes = [];
const conceptToIsland = {};
let itemId = 0;

for (const isl of dataIslands) {
  if (!Array.isArray(isl.quiz)) continue;
  for (const q of isl.quiz) {
    if (!q.concept) {
      throw new Error(`Quiz item missing concept in island ${isl.id}: ${JSON.stringify(q)}`);
    }
    quizzes.push({
      item_id: itemId++,
      island: isl.id,
      concept: q.concept,
      level: q.level ?? 1,
      q: q.q
    });

    // 3. 知識點→島對照（目前 38 個知識點、各只屬一座島，請檢查並在有跨島時報錯）
    if (conceptToIsland[q.concept] && conceptToIsland[q.concept] !== isl.id) {
      throw new Error(
        `Cross-island concept detected: concept "${q.concept}" belongs to both "${conceptToIsland[q.concept]}" and "${isl.id}"`
      );
    }
    conceptToIsland[q.concept] = isl.id;
  }
}

const conceptCount = Object.keys(conceptToIsland).length;
if (conceptCount !== 38) {
  console.warn(`Warning: Expected 38 concepts, found ${conceptCount}`);
}

// 4. 柴寶金融學堂課程→島（課程 id 前綴即島 id；fx、trust 沒有課程）
const learnJsContent = fs.readFileSync(path.join(projectRoot, 'js', 'learn.js'), 'utf8');
const match = learnJsContent.match(/const UNI_COLLEGES = (\[[\s\S]*?\]);\s*function openUniversity/);
let courses = [];
const courseToIsland = {};

if (match) {
  // Safe evaluation of the array literal
  const fn = new Function(`return ${match[1]}`);
  const colleges = fn();
  for (const col of colleges) {
    for (const c of col.courses) {
      const islandId = c.id.split('_')[0];
      courses.push({
        id: c.id,
        island: islandId,
        title: c.title
      });
      courseToIsland[c.id] = islandId;
    }
  }
} else {
  throw new Error('Failed to parse UNI_COLLEGES from js/learn.js');
}

const output = {
  islands,
  quizzes,
  concept_to_island: conceptToIsland,
  courses,
  course_to_island: courseToIsland
};

const outDir = path.join(__dirname, 'data');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const outFile = path.join(outDir, 'content.json');
fs.writeFileSync(outFile, JSON.stringify(output, null, 2), 'utf8');

console.log(`Successfully exported content to ${outFile}`);
console.log(`- Islands: ${islands.length}`);
console.log(`- Quizzes: ${quizzes.length}`);
console.log(`- Unique Concepts: ${Object.keys(conceptToIsland).length}`);
console.log(`- Courses: ${courses.length}`);
