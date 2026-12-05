import { Baloo_Da_2, Hind_Siliguri, JetBrains_Mono } from 'next/font/google';
import './globals.css';

// Self-hosted by next/font: no render-blocking request to fonts.googleapis.com.
// preload: false, so a page only downloads a font when it actually renders text in it
// (the home page uses its own font and never fetches these).
const head = Baloo_Da_2({ subsets: ['bengali', 'latin'], weight: ['500', '700', '800'], display: 'swap', preload: false, variable: '--f-head' });
const body = Hind_Siliguri({ subsets: ['bengali', 'latin'], weight: ['400', '500', '600'], display: 'swap', preload: false, variable: '--f-body' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500', '700'], display: 'swap', preload: false, variable: '--f-mono' });

export const metadata = {
  title: 'Devnetra',
  description: 'প্রতিযোগিতামূলক পরীক্ষার জন্য বিষয়ভিত্তিক শেখার অ্যাপ।',
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn" className={`${head.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('dn-side')==='mini')document.documentElement.classList.add('side-mini')}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
