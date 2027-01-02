import { createContext, useContext } from 'react';

// One language for everything on the page: t('English', 'বাংলা'), num(12) and name({ en, bn }).
export const Ui = createContext(null);
export const useUi = () => useContext(Ui);
export const makeUi = (lang) => ({
  lang,
  t: (en, bn) => (lang === 'bn' ? bn : en),
  num: (n) => (lang === 'bn' ? String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]) : typeof n === 'number' ? n.toLocaleString('en-IN') : String(n)),
  name: (x) => (lang === 'bn' ? x.bn : x.en),
});

export const Icon = ({ as: As, size = 18, ...rest }) => <As className="lu" size={size} strokeWidth={1.8} aria-hidden="true" {...rest} />;

export function Progress({ p }) {
  const { t, num } = useUi();
  return (
    <div className="learned">
      <p><span>{t(`${num(p.n)} of ${num(p.total)} learned`, `${num(p.total)}টির মধ্যে ${num(p.n)}টি শেখা`)}</span></p>
      <div className="bar"><i style={{ width: `${p.total ? (p.n / p.total) * 100 : 0}%` }} /></div>
    </div>
  );
}

// The drawings are made by our own chapter files, never by a reader.
export const Fig = ({ svg }) => (svg ? <div className="fig" dangerouslySetInnerHTML={{ __html: svg }} /> : null);
