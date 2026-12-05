'use client';
import StudyApp from './StudyApp';
import { SECTIONS } from '../lib/chapters';

const CFG = { key: 'onko-champion-v1', sections: SECTIONS, mark: '÷', name: ['অঙ্ক', 'চ্যাম্পিয়ন'], dock: 'math' };

export default function App() {
  return <StudyApp cfg={CFG} />;
}
