'use client';
import StudyApp from '../StudyApp';
import { SECTIONS } from '../../lib/reasoning';

const UNITS = [
  { id: 'verbal', bn: 'Verbal Reasoning', en: 'Series, Coding, Logic & Puzzles', secs: [0, 1, 2, 3, 4, 5, 6] },
  { id: 'nonverbal', bn: 'Non-Verbal Reasoning', en: 'Figures, Mirror & Spatial', secs: [7, 8] },
];

const CFG = {
  key: 'reasoning-master-v1',
  sections: SECTIONS,
  units: UNITS,
  name: ['Reasoning Master', 'Verbal & Non-Verbal'],
  title: 'Reasoning Master',
  sub: 'সব Question Type 100% clear করে Chapter, Section ও পুরো Reasoning complete করো',
  dock: 'rsn',
  cls: 'rsn',
};

export default function ReasoningApp() {
  return <StudyApp cfg={CFG} />;
}
