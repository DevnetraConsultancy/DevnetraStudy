import ReasoningApp from '../../components/reasoning/ReasoningApp';
import './reasoning.css';

export const metadata = {
  alternates: { canonical: '/sentinel/reasoning' },
  title: 'রিজনিং মাস্টার — Verbal ও Non-verbal Reasoning শেখো খেলতে খেলতে',
  description: 'SSC, WBCS, রেল, ব্যাংক ও UPSC CSAT-এর সম্পূর্ণ Reasoning: সিরিজ, কোডিং, রক্তের সম্পর্ক, দিক, বসার বিন্যাস, পাজল, সিলোজিজম, স্টেটমেন্ট, আয়না-জল প্রতিবিম্ব, কাগজ ভাঁজ, ঘনক ও পাশা — ধাপে ধাপে পদ্ধতি, অসীম অনুশীলন, কুইজ ও খেলা।',
  icons: { icon: '/sentinel/icons/reasoning.svg' },
};

export default function ReasoningPage() {
  return <ReasoningApp />;
}
