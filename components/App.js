'use client';
import StudyApp from './StudyApp';
import { SECTIONS } from '../lib/chapters';

const CFG = {
  key: 'onko-champion-v1',
  sections: SECTIONS,
  name: ['অঙ্ক চ্যাম্পিয়ন', 'SSC Quantitative Aptitude'],
  title: 'অঙ্ক চ্যাম্পিয়ন',
  sub: 'SSC CGL · CHSL · WBCS — ধাপে ধাপে শেখা, অনুশীলন ও কুইজ',
  dock: 'math',
};

export default function App() {
  return <StudyApp cfg={CFG} />;
}
