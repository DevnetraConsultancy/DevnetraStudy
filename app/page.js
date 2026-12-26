import { Space_Grotesk } from 'next/font/google';
import SentinelHome from '../components/SentinelHome';

const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['400', '500', '700'], display: 'swap', variable: '--f-grotesk' });

const title = 'Sentinel: geography, polity, maths, reasoning and static GK for UPSC, WBCS and SSC';
const description = 'Five study apps in one place, with maps, notes, worked solutions and quizzes. Free, no sign-in. In English and Bengali.';

export const metadata = {
  alternates: { canonical: '/sentinel' },
  title,
  description,
  openGraph: { title: 'Sentinel', description, images: ['/sentinel/home/og.jpg'], type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export default function Page() {
  return <div className={grotesk.variable}><SentinelHome /></div>;
}
