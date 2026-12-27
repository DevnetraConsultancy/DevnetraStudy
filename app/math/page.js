import App from '../../components/App';

export const metadata = {
  alternates: { canonical: '/sentinel/math' },
  title: 'অঙ্ক চ্যাম্পিয়ন — SSC Quant শেখো খেলতে খেলতে',
  description: 'SSC CGL / CHSL Quantitative Aptitude: ধাপে ধাপে শেখা, অসীম অনুশীলন, কুইজ ও ক্যালকুলেটর।',
  openGraph: { images: ['/sentinel/home/og.jpg'], type: 'website', url: '/sentinel/math' },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/sentinel/icons/math.svg' },
};

export default function MathPage() {
  return <App />;
}
