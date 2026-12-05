export const metadata = {
  title: 'Devnetra Study — UPSC · WBCS · SSC',
  description: 'Geography Map Atlas, Math Champion, Polity Master, Reasoning Master & Static GK — all in one fast study hub.',
};

const SUBJECTS = [
  {
    id: 'geo',
    name: 'GeoOnline ম্যাপ অ্যাটলাস',
    sub: 'Geography · IR · History · Culture',
    desc: '১৯৭+ ইন্টার‍্যাক্টিভ ম্যাপ, ৬,৮৮৫+ স্থান, অফলাইন অ্যাটলাস ও ম্যাপ কুইজ।',
    href: '/geography/',
    icon: '/icons/geoonline.webp',
    accent: '#0f766e',
  },
  {
    id: 'math',
    name: 'অঙ্ক চ্যাম্পিয়ন',
    sub: 'Mathematics · SSC Quantitative Aptitude',
    desc: '৩৮টি অধ্যায়, ৪২৪টি প্রশ্নের ধরন, ধাপে ধাপে সমাধান, কুইজ ও ক্যালকুলেটর।',
    href: '/math',
    icon: '/icons/math.svg',
    accent: '#ea580c',
  },
  {
    id: 'polity',
    name: 'পলিটি মাস্টার',
    sub: 'Indian Polity · UPSC & WBCS',
    desc: '৮০টি অধ্যায়, সংবিধানের ধারা, গুরুত্বপূর্ণ রায়, ফ্ল্যাশকার্ড, PYQ ও মক টেস্ট।',
    href: '/polity',
    icon: '/icons/polity.svg',
    accent: '#4338ca',
  },
  {
    id: 'rsn',
    name: 'রিজনিং মাস্টার',
    sub: 'Verbal & Non-Verbal Reasoning',
    desc: '৩৮টি অধ্যায়, ৫৯০টি প্রশ্নের ধরন, চিত্রভিত্তিক প্রশ্ন ও ধাপে ধাপে ব্যাখ্যা।',
    href: '/reasoning',
    icon: '/icons/reasoning.svg',
    accent: '#0d9488',
  },
  {
    id: 'sgk',
    name: 'স্ট্যাটিক জিকে',
    sub: 'Static GK · Learn & Quiz',
    desc: '৬১টি টপিকে ১,৯০০+ তথ্য, ফ্ল্যাশকার্ড, মিক্সড কুইজ ও ভুল উত্তরের রিভিশন।',
    href: '/static-gk',
    icon: '/icons/sgk.svg',
    accent: '#7c3aed',
  },
];

export default function StudyHome() {
  return (
    <main style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a', padding: '40px 20px 64px', fontFamily: 'var(--f-body), system-ui, sans-serif' }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 32 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--f-head), system-ui, sans-serif', fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
              Devnetra Study
            </h1>
            <p style={{ margin: '6px 0 0', color: '#475569', fontSize: '0.98rem' }}>
              UPSC · WBCS · SSC — সব বিষয় এক জায়গায়
            </p>
          </div>
          <a
            href="https://devnetra.vercel.app/"
            style={{ padding: '9px 16px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}
          >
            ← Devnetra সব অ্যাপ
          </a>
        </header>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 18 }}>
          {SUBJECTS.map((s) => (
            <a
              key={s.id}
              href={s.href}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                padding: 20,
                borderRadius: 16,
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                boxShadow: '0 1px 3px rgba(15,23,42,0.05)',
                textDecoration: 'none',
                color: 'inherit',
                borderTop: `4px solid ${s.accent}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <img src={s.icon} alt="" width={40} height={40} style={{ borderRadius: 10, objectFit: 'contain' }} />
                <div>
                  <div style={{ fontFamily: 'var(--f-head), system-ui, sans-serif', fontWeight: 700, fontSize: '1.12rem', lineHeight: 1.25 }}>{s.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{s.sub}</div>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem', color: '#334155', lineHeight: 1.5 }}>{s.desc}</p>
            </a>
          ))}
        </section>

        <footer style={{ marginTop: 48, textAlign: 'center', fontSize: '0.85rem', color: '#64748b' }}>
          © 2026 Devnetra Consultancy
        </footer>
      </div>
    </main>
  );
}
