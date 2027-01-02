import MathApp from '../../components/math/MathApp';
import '../../public/geography/vendor/fonts/anek.css';
import '../../public/geography/css/style.css';
import './math.css';

export const metadata = {
  alternates: { canonical: '/sentinel/math' },
  title: 'Math Champion: Maths for SSC and Other Exams',
  description: 'Maths for SSC CGL, CHSL and other exams: lessons, solved examples, endless practice, quizzes and calculators. In English and Bengali.',
  openGraph: { title: 'Math Champion: Maths for SSC and Other Exams', description: 'Lessons, solved examples, endless practice, quizzes and calculators. In English and Bengali.', images: ['/sentinel/home/og.jpg'], type: 'website', url: '/sentinel/math' },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/sentinel/icons/math.svg' },
};
export const viewport = { themeColor: '#0b4f4a' };

export default function MathPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: "document.body.classList.toggle('home',!location.hash.replace(/^#\\/?/,''));addEventListener('hashchange',window.onEarlyHash=function(e){window.earlyHash=new URL(e.newURL).hash});" }} />
      <MathApp />
    </>
  );
}
