// Writes lib/chapters/index.json: the names of every Math chapter, lesson and question type.
// The app opens with this small file and fetches a chapter's own file only when it is opened.
import { readFileSync, writeFileSync } from 'node:fs';
import { SECTIONS } from '../lib/chapters/index.js';
import { SECTION_EN, TITLES_EN } from '../lib/chapters/titles-en.js';

const English = (c, kind, i, bn) => {
  const en = TITLES_EN[c.id]?.[kind][i];
  if (!en) throw new Error(`No English name for ${c.id} ${kind} ${i}: ${bn}`);
  return en;
};
const list = SECTIONS.map((s, n) => ({
  id: `sec-${n}`, bn: s.bn, en: SECTION_EN[n],
  chapters: s.chapters.map((c) => {
    for (const k of ['lessons', 'types']) if (TITLES_EN[c.id]?.[k].length !== c[k].length) throw new Error(`${c.id}: ${c[k].length} ${k}, ${TITLES_EN[c.id]?.[k].length} English names`);
    readFileSync(new URL(`../lib/chapters/${c.id}.js`, import.meta.url)); // the app opens the chapter by this name
    return {
      id: c.id, bn: c.bn, en: c.en, patterns: c.notes.patterns.length,
      lessons: c.lessons.map((l, i) => [l.lvl || 1, l.t, English(c, 'lessons', i, l.t)]),
      types: c.types.map((t, i) => [t.id, t.lvl, t.bn, English(c, 'types', i, t.bn)]),
    };
  }),
}));
writeFileSync(new URL('../lib/chapters/index.json', import.meta.url), `${JSON.stringify(list)}\n`);
console.log(`Math: ${list.flatMap((s) => s.chapters).length} chapters listed.`);
