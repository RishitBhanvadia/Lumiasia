import { useEffect, useRef, useState } from 'react';
import { OPTION2_BRAND, OPTION2_NAV_LINKS } from '../data/lumiasiaOption2Data';
import { trackOption2Event } from '../utils/analytics';
import { ArrowUpRight, Menu, X } from './Icons';

export default function Option2Header({
  homePath = '/',
  onNavigate,
  onScrollToSection,
  isOverlay = false,
  activeSection = '',
}) {
  const anchorBase = homePath === '/option-2' ? '/option-2' : '';
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!menuOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        toggleRef.current?.focus();
      }
      return undefined;
    }

    wasOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleBrandClick = () => {
    document.body.style.overflow = '';
    setMenuOpen(false);
    trackOption2Event('option2_nav_click', { location: 'header_brand', target: homePath });
    onNavigate?.(homePath);
  };

  const handleSectionLink = (event, target, location) => {
    event.preventDefault();
    document.body.style.overflow = '';
    setMenuOpen(false);
    trackOption2Event('option2_nav_click', { location, target });
    onScrollToSection?.(target);
  };

  const handleCtaClick = (event, location) => {
    event.preventDefault();
    document.body.style.overflow = '';
    setMenuOpen(false);
    trackOption2Event('option2_cta_click', { location, target: '#estimate' });
    onScrollToSection?.('#estimate');
  };

  return (
    <>
      <a
        href="#main-content"
        className="opt2-skip-link"
        onClick={(event) => {
          event.preventDefault();
          onScrollToSection?.('#main-content');
        }}
      >
        Skip to main content
      </a>

      <header className={`opt2-header ${isOverlay && !menuOpen ? 'opt2-header--overlay' : ''}`}>
        <div className="opt2-container opt2-header-inner">
          <button
            type="button"
            className="opt2-brand"
            onClick={handleBrandClick}
            aria-label={`${OPTION2_BRAND.name} home`}
          >
            <span className="opt2-brand-logo-wrap">
              <img
                src="/option2/lumiasia-logo-dark.png"
                alt={OPTION2_BRAND.name}
                className="opt2-brand-logo opt2-brand-logo--dark"
                decoding="async"
              />
              <img
                src="/option2/lumiasia-logo-light.png"
                alt=""
                aria-hidden="true"
                className="opt2-brand-logo opt2-brand-logo--light"
                decoding="async"
              />
            </span>
          </button>

          <nav className="opt2-nav" aria-label="Primary navigation">
            {OPTION2_NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`${anchorBase}${link.href}`}
                  className="opt2-nav-link"
                  data-active={isActive ? 'true' : 'false'}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={(event) => handleSectionLink(event, link.href, 'header_desktop')}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="opt2-header-actions">
            <a
              href={`${anchorBase}#estimate`}
              className="opt2-btn opt2-btn-primary opt2-header-cta"
              onClick={(event) => handleCtaClick(event, 'header_desktop')}
            >
              Get quotation
              <ArrowUpRight size={16} />
            </a>

            <button
              ref={toggleRef}
              type="button"
              className="opt2-menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div
          className="opt2-mobile-backdrop"
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}

      <div
        id="mobile-navigation"
        className="opt2-mobile-drawer"
        data-open={menuOpen ? 'true' : 'false'}
        hidden={!menuOpen}
      >
        <nav aria-label="Mobile navigation">
          <ul className="opt2-mobile-drawer-list">
            {OPTION2_NAV_LINKS.map((link) => (
              <li key={link.id} className="opt2-mobile-drawer-row">
                <a
                  href={`${anchorBase}${link.href}`}
                  className="opt2-mobile-drawer-link"
                  onClick={(event) => handleSectionLink(event, link.href, 'mobile_drawer')}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight size={18} />
                </a>
              </li>
            ))}
            <li className="opt2-mobile-drawer-row">
              <a
                href={`${anchorBase}#estimate`}
                className="opt2-btn opt2-btn-primary opt2-mobile-drawer-cta"
                onClick={(event) => handleCtaClick(event, 'mobile_drawer')}
              >
                Get quotation
                <ArrowUpRight size={16} />
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}
