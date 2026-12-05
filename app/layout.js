import { Hind_Siliguri, JetBrains_Mono } from 'next/font/google';
import './globals.css';

// Self-hosted by next/font: unified Hind Siliguri for clean Bengali + Latin metrics with zero baseline breaks.
const body = Hind_Siliguri({ subsets: ['bengali', 'latin'], weight: ['400', '500', '600', '700'], display: 'swap', preload: false, variable: '--f-body' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['500', '700'], display: 'swap', preload: false, variable: '--f-mono' });

export const metadata = {
  title: 'Devnetra Study',
  description: 'প্রতিযোগিতামূলক পরীক্ষার জন্য বিষয়ভিত্তিক শেখার অ্যাপ।',
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn" className={`${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{var s=localStorage.getItem('dn-side');if(s==='mini')document.documentElement.classList.add('side-mini');else if(s==='hide')document.documentElement.classList.add('side-hide');}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
