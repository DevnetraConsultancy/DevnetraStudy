// Reasoning subject: chapter modules (same schema as lib/chapters, see scripts/REASONING_GUIDE.md).
// Number series, clock and calendar are shared with Math.
import series from '../chapters/series.js';
import clock from '../chapters/clock.js';
import calendar from '../chapters/calendar.js';
import start from './ch/start.js';
import letterseries from './ch/letterseries.js';
import analogy from './ch/analogy.js';
import classify from './ch/classify.js';
import missingnum from './ch/missingnum.js';
import wordseq from './ch/wordseq.js';
import alphabet from './ch/alphabet.js';
import coding from './ch/coding.js';
import mathops from './ch/mathops.js';
import arith from './ch/arith.js';
import blood from './ch/blood.js';
import direction from './ch/direction.js';
import ranking from './ch/ranking.js';
import linear from './ch/linear.js';
import circular from './ch/circular.js';
import puzzle from './ch/puzzle.js';
import inputoutput from './ch/inputoutput.js';
import inequality from './ch/inequality.js';
import syllogism from './ch/syllogism.js';
import venn from './ch/venn.js';
import statements from './ch/statements.js';
import critical from './ch/critical.js';
import truth from './ch/truth.js';
import situation from './ch/situation.js';
import ds from './ch/ds.js';
import figseries from './ch/figseries.js';
import figanalogy from './ch/figanalogy.js';
import figclass from './ch/figclass.js';
import mirror from './ch/mirror.js';
import paperfold from './ch/paperfold.js';
import completion from './ch/completion.js';
import counting from './ch/counting.js';
import cubes from './ch/cubes.js';
import dotsit from './ch/dotsit.js';
import construct from './ch/construct.js';

export const SECTIONS = [
  { bn: 'শুরু এখান থেকে', chapters: [start] },
  { bn: 'Verbal · সিরিজ ও সাদৃশ্য', chapters: [series, letterseries, analogy, classify, missingnum, wordseq] },
  { bn: 'Verbal · বর্ণ, কোড ও গণিত', chapters: [alphabet, coding, mathops, arith] },
  { bn: 'Verbal · সম্পর্ক ও অবস্থান', chapters: [blood, direction, ranking] },
  { bn: 'Verbal · বিন্যাস ও পাজল', chapters: [linear, circular, puzzle, inputoutput] },
  { bn: 'Verbal · যুক্তি ও সিদ্ধান্ত', chapters: [inequality, syllogism, venn, statements, critical, truth, situation, ds] },
  { bn: 'Verbal · ঘড়ি ও ক্যালেন্ডার', chapters: [clock, calendar] },
  { bn: 'Non-verbal · চিত্রের নিয়ম', chapters: [figseries, figanalogy, figclass, mirror] },
  { bn: 'Non-verbal · কাগজ, গঠন ও গোনা', chapters: [paperfold, completion, counting, cubes, dotsit, construct] },
];

export const CHAPTERS = SECTIONS.flatMap((s) => s.chapters);
