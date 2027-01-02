import StaticGK from '../../../components/sgk/StaticGK';
import './sgk.css';

export const metadata = {
  alternates: { canonical: '/sentinel/static-gk' },
  title: 'স্ট্যাটিক জিকে — শিখুন ও কুইজ',
  description: 'WBCS, SSC, রেল ও UPSC প্রিলিমসের জন্য সম্পূর্ণ Static GK: বই ও লেখক, পুরস্কার, প্রথম ভারতীয়, দিবস, খেলাধুলা, সংস্থা, বিজ্ঞান ও সংস্কৃতি — শিখুন, ফ্ল্যাশকার্ড ও কুইজ।',
  openGraph: { images: ['/sentinel/home/og.jpg'], type: 'website', url: '/sentinel/static-gk' },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/sentinel/icons/sgk.svg' },
};

export default function StaticGKPage() {
  return <StaticGK />;
}
