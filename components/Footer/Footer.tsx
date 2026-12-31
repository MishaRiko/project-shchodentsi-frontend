import Link from 'next/link';
import Icon from '@/components/Icon/Icon';
import s from './Footer.module.css';

const NAV_LINKS = [
  { href: '/', label: 'Головна' },
  { href: '/articles', label: 'Статті' },
  { href: '/authors', label: 'Щоденці' },
] as const;

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://facebook.com',
    icon: 'facebook',
    width: 20,
    height: 20,
    viewBox: '2 2.24268 20 20',
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com',
    icon: 'instagram',
    width: 18,
    height: 18,
    viewBox: '3 3.24268 18 18',
  },
  {
    name: 'X',
    href: 'https://x.com',
    icon: 'x',
    width: 18,
    height: 16,
    viewBox: '3 4.24268 18 16',
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com',
    icon: 'youtube',
    width: 21,
    height: 15,
    viewBox: '1.98633 5 21 15',
  },
] as const;

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={`container ${s.container}`}>
        <div className={s.top}>
          <Link href="/" className={s.logo} aria-label="Щоденці — на головну">
            <Icon
              name="bookmark"
              width={15}
              height={18}
              viewBox="4.85059 2.71948 15 18"
            />
            <span className={s.logoText}>Щоденці</span>
          </Link>

          <ul className={s.socialList}>
            {SOCIAL_LINKS.map(
              ({ name, href, icon, width, height, viewBox }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={s.socialLink}
                    aria-label={name}
                  >
                    <Icon
                      className={s.socialIcon}
                      name={icon}
                      width={width}
                      height={height}
                      viewBox={viewBox}
                    />
                  </a>
                </li>
              )
            )}
          </ul>

          <nav className={s.nav} aria-label="Навігація у футері">
            <ul className={s.navList}>
              {NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className={s.navLink}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className={s.bottom}>
          <hr className={s.divider} />
          <p className={s.copyright}>© 2027 Щоденці. Усі права захищені.</p>
        </div>
      </div>
    </footer>
  );
}
