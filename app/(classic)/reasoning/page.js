import ReasoningApp from '../../../components/reasoning/ReasoningApp';
import './reasoning.css';

export const metadata = {
  alternates: { canonical: '/sentinel/reasoning' },
  title: 'রিজনিং মাস্টার — Verbal ও Non-verbal Reasoning শেখো খেলতে খেলতে',
  description: 'SSC, WBCS, রেল, ব্যাংক ও UPSC CSAT-এর সম্পূর্ণ Reasoning: সিরিজ, কোডিং, রক্তের সম্পর্ক, দিক, পাজল, সিলোজিজম, ঘনক ও পাশা। ধাপে ধাপে পদ্ধতি, অনুশীলন ও কুইজ।',
  openGraph: { images: ['/sentinel/home/og.jpg'], type: 'website', url: '/sentinel/reasoning' },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/sentinel/icons/reasoning.svg' },
};

export default function ReasoningPage() {
  return <ReasoningApp />;
}
