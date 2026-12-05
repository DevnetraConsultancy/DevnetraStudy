import number from './number.js';
import hcflcm from './hcflcm.js';
import simplify from './simplify.js';
import roots from './roots.js';
import indices from './indices.js';
import log from './log.js';
import series from './series.js';
import percentage from './percentage.js';
import profitloss from './profitloss.js';
import ratio from './ratio.js';
import average from './average.js';
import numbers from './numbers.js';
import ages from './ages.js';
import mixture from './mixture.js';
import chain from './chain.js';
import work from './work.js';
import pipes from './pipes.js';
import interest from './interest.js';
import discount from './discount.js';
import shares from './shares.js';
import speed from './speed.js';
import trains from './trains.js';
import boats from './boats.js';
import races from './races.js';
import algebra from './algebra.js';
import trig from './trig.js';
import heights from './heights.js';
import triangles from './triangles.js';
import circles from './circles.js';
import coord from './coord.js';
import mens2d from './mens2d.js';
import mens3d from './mens3d.js';
import stats from './stats.js';
import di from './di.js';
import perm from './perm.js';
import prob from './prob.js';
import clock from './clock.js';
import calendar from './calendar.js';
import partnership from './partnership.js';
import fastcalc from './fastcalc.js';
import ds from './ds.js';
import lineq from './lineq.js';
import poly from './poly.js';
import quadeq from './quadeq.js';
import quadri from './quadri.js';

export const SECTIONS = [
  { bn: 'সংখ্যা ও সরলীকরণ', chapters: [number, hcflcm, simplify, fastcalc, roots, indices, log, series] },
  { bn: 'পাটিগণিত', chapters: [percentage, profitloss, ratio, partnership, average, numbers, ages, mixture, chain, work, pipes] },
  { bn: 'সুদ ও বাণিজ্য', chapters: [interest, discount, shares] },
  { bn: 'গতি ও দূরত্ব', chapters: [speed, trains, boats, races] },
  { bn: 'বীজগণিত ও ত্রিকোণমিতি', chapters: [algebra, lineq, poly, quadeq, trig, heights] },
  { bn: 'জ্যামিতি ও পরিমিতি', chapters: [triangles, circles, quadri, coord, mens2d, mens3d] },
  { bn: 'ডেটা ও সম্ভাবনা', chapters: [stats, di, ds, perm, prob] },
  { bn: 'ঘড়ি ও ক্যালেন্ডার', chapters: [clock, calendar] },
];

export const CHAPTERS = SECTIONS.flatMap((s) => s.chapters);
