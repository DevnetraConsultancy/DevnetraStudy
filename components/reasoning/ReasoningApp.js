'use client';
import StudyApp from '../StudyApp';
import { SECTIONS } from '../../lib/reasoning';

const CFG = {
  key: 'reasoning-master-v1',
  sections: SECTIONS,
  name: ['রিজনিং মাস্টার', 'Verbal & Non-Verbal'],
  title: 'রিজনিং মাস্টার',
  sub: 'SSC · WBCS · Railway · CSAT — Verbal ও Non-verbal রিজনিং অনুশীলন ও কুইজ',
  dock: 'rsn',
  cls: 'rsn',
};

export default function ReasoningApp() {
  return <StudyApp cfg={CFG} />;
}
