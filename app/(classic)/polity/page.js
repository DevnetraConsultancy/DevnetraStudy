import PolityApp from '../../../components/polity/PolityApp';
import './polity.css';

export const metadata = {
  alternates: { canonical: '/sentinel/polity' },
  title: 'পলিটি মাস্টার — সম্পূর্ণ ভারতীয় সংবিধান ও রাজনীতি',
  description: 'UPSC, WBCS ও রাজ্য PSC-র জন্য সম্পূর্ণ Indian Polity: অধ্যায়ভিত্তিক নোটস, ধারা, রায়, ফ্ল্যাশকার্ড, প্রশ্ন, PYQ ও মক টেস্ট।',
  openGraph: { images: ['/sentinel/home/og.jpg'], type: 'website', url: '/sentinel/polity' },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/sentinel/icons/polity.svg' },
};

export default function PolityPage() {
  return <PolityApp />;
}
