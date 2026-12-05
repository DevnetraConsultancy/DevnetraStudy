'use client';
import StudyApp from './StudyApp';
import { SECTIONS } from '../lib/chapters';

const UNITS = [
  { id: 'arith', bn: 'পাটিগণিত ও সংখ্যা', en: 'Arithmetic & Numbers', secs: [0, 1, 2, 3] },
  { id: 'adv', bn: 'বীজগণিত ও জ্যামিতি', en: 'Algebra, Trig & Geometry', secs: [4, 5] },
  { id: 'data', bn: 'ডেটা, সম্ভাবনা ও সময়', en: 'Data, Probability & Misc', secs: [6, 7] },
];

const CFG = {
  key: 'onko-champion-v1',
  sections: SECTIONS,
  units: UNITS,
  name: ['Math Champion', 'SSC Quantitative Aptitude'],
  title: 'Math Champion',
  sub: 'সব Question Type 100% clear করে Chapter, Section ও পুরো Math complete করো',
  dock: 'math',
};

export default function App() {
  return <StudyApp cfg={CFG} />;
}
