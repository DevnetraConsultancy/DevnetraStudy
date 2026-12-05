'use client';
import StudyApp from '../StudyApp';
import { SECTIONS } from '../../lib/reasoning';

const CFG = { key: 'reasoning-master-v1', sections: SECTIONS, mark: 'R', name: ['রিজনিং', 'মাস্টার'], dock: 'rsn', cls: 'rsn' };

export default function ReasoningApp() {
  return <StudyApp cfg={CFG} />;
}
