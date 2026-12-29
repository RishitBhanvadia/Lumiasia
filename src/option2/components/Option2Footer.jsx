import { useEffect, useRef, useState } from 'react';
import { OPTION2_BRAND } from '../data/lumiasiaOption2Data';
import { trackOption2Event } from '../utils/analytics';
import { ArrowUpRight } from './Icons';

export default function Option2Footer({ homePath = '/', onNavigate, onScrollToSection }) {
  const anchorBase = homePath === '/option-2' ? '/option-2' : '';
  const privacyPath = `${anchorBase}/privacy`;
  const accessibilityPath = `${anchorBase}/accessibility`;
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimerRef = useRef(0);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleScroll = (target, location) => {
    trackOption2Event('option2_cta_click', { location, target });
    onScrollToSection?.(target);
  };

  const handleRoute = (event, path, location) => {
    event.preventDefault();
    trackOption2Event('option2_nav_click', { location, target: path });
    onNavigate?.(path);
  };

  const handleAnchor = (event, target, location) => {
    event.preventDefault();
    handleScroll(target, location);
  };

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(OPTION2_BRAND.email);
      }
      setCopiedEmail(true);
      trackOption2Event('option2_cta_click', {
        location: 'footer_copy_email',
        target: OPTION2_BRAND.email,
      });
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="opt2-footer">
      <div className="opt2-container">
        <div className="opt2-footer-top">
          <div className="opt2-footer-oversized">
            <button
              type="button"
              className="opt2-footer-oversized-link"
              onClick={() => handleScroll('#services', 'footer_our_craft')}
            >
              <span>Our craft</span>
              <ArrowUpRight size={34} />
            </button>

            <button
              type="button"
              className="opt2-footer-oversized-link"
              onClick={() => handleScroll('#projects', 'footer_our_projects')}
            >
              <span>Our projects</span>
              <ArrowUpRight size={34} />
            </button>
          </div>

          <button
            type="button"
            className="opt2-btn opt2-btn-primary"
            onClick={() => handleScroll('#estimate', 'footer_lets_talk')}
          >
            Let&apos;s talk
            <ArrowUpRight size={17} />
          </button>
        </div>

        <div className="opt2-footer-bottom">
          <div className="opt2-footer-col">
            <img
              src="/option2/lumiasia-logo-dark.png"
              alt={OPTION2_BRAND.name}
              className="opt2-footer-logo"
              loading="lazy"
              decoding="async"
            />
            <p className="opt2-footer-text">{OPTION2_BRAND.tagline}</p>
            {OPTION2_BRAND.mapHref ? (
              <a
                href={OPTION2_BRAND.mapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="opt2-footer-link"
              >
                {OPTION2_BRAND.location}
              </a>
            ) : (
              <p className="opt2-footer-text">{OPTION2_BRAND.location}</p>
            )}
          </div>

          <div className="opt2-footer-col">
            <span className="opt2-footer-heading">Contact</span>
            <div className="opt2-footer-email-row">
              <a href={`mailto:${OPTION2_BRAND.email}`} className="opt2-footer-link">
                {OPTION2_BRAND.email}
              </a>
              <button
                type="button"
                className="opt2-footer-copy"
                onClick={handleCopyEmail}
                aria-label={`Copy ${OPTION2_BRAND.email}`}
              >
                {copiedEmail ? 'Copied' : 'Copy'}
              </button>
            </div>
            {OPTION2_BRAND.instagramHref ? (
              <a
                href={OPTION2_BRAND.instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="opt2-footer-link"
              >
                Instagram
              </a>
            ) : null}
            <p className="opt2-footer-text">{OPTION2_BRAND.hours}</p>
          </div>

          <div className="opt2-footer-col">
            <span className="opt2-footer-heading">Studio</span>
            <a
              href={`${anchorBase}#services`}
              className="opt2-footer-link"
              onClick={(event) => handleAnchor(event, '#services', 'footer_nav')}
            >
              What We Do
            </a>
            <a
              href={`${anchorBase}#projects`}
              className="opt2-footer-link"
              onClick={(event) => handleAnchor(event, '#projects', 'footer_nav')}
            >
              Projects
            </a>
            <a
              href={`${anchorBase}#why-us`}
              className="opt2-footer-link"
              onClick={(event) => handleAnchor(event, '#why-us', 'footer_nav')}
            >
              Why Us
            </a>
            <a
              href={`${anchorBase}#estimate`}
              className="opt2-footer-link"
              onClick={(event) => handleAnchor(event, '#estimate', 'footer_nav')}
            >
              Get quotation
            </a>
          </div>

          <div className="opt2-footer-col">
            <span className="opt2-footer-heading">Information</span>
            <a
              href={privacyPath}
              className="opt2-footer-link"
              onClick={(event) => handleRoute(event, privacyPath, 'footer_privacy')}
            >
              Privacy policy
            </a>
            <a
              href={accessibilityPath}
              className="opt2-footer-link"
              onClick={(event) =>
                handleRoute(event, accessibilityPath, 'footer_accessibility')
              }
            >
              Accessibility
            </a>
            <a
              href={`${anchorBase}#faq`}
              className="opt2-footer-link"
              onClick={(event) => handleAnchor(event, '#faq', 'footer_faq')}
            >
              Common questions
            </a>
          </div>
        </div>

        <div className="opt2-footer-legal">
          <span>{`© ${currentYear} ${OPTION2_BRAND.name}. All rights reserved.`}</span>
          <span>{OPTION2_BRAND.studioNote}</span>
        </div>
      </div>
    </footer>
  );
}
