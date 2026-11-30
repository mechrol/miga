// Baner partnera (reklama zewnętrzna). Obraz jest hotlinkowany z domeny partnera,
// nie kopiowany do projektu: nie deklarujemy praw do cudzego pliku.
// Obraz nie przedstawia ludzi, więc nie wymaga awatara ani zgody na wizerunek.
const PARTNER_IMAGE = 'https://homohumanicus.pl/obraz/nation.png';
const PARTNER_URL = 'https://sam.aitribes.app/ft/aKrEl?v=31r9x';

export default function PartnerBanner() {
  return (
    <aside className="partner-banner" aria-label="Baner partnera">
      <p className="partner-label">Materiał partnera · reklama</p>
      <a
        href={PARTNER_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="partner-link"
        aria-label="sam.aitribes.app – otwiera się w nowej karcie"
      >
        <img
          src={PARTNER_IMAGE}
          alt="Baner partnera OlyNation: urządzenia wellness na tle zieleni"
          width={477}
          height={202}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </a>
    </aside>
  );
}
