import { OPTION2_HERO } from '../data/lumiasiaOption2Data';
import { trackOption2Event } from '../utils/analytics';
import EditorialTitle from './EditorialTitle';
import { ArrowDown, ArrowUpRight, MapPin } from './Icons';

export default function HeroSection({ onScrollToSection }) {
  const handleCtaClick = () => {
    trackOption2Event('option2_cta_click', {
      location: 'hero',
      target: OPTION2_HERO.ctaHref,
    });
    onScrollToSection?.(OPTION2_HERO.ctaHref);
  };

  const handleScrollDown = () => {
    trackOption2Event('option2_cta_click', {
      location: 'hero_scroll_button',
      target: OPTION2_HERO.scrollTarget,
    });
    onScrollToSection?.(OPTION2_HERO.scrollTarget);
  };

  return (
    <section className="opt2-hero" aria-labelledby="opt2-hero-title">
      <div className="opt2-hero-stage">
        <img
          src={OPTION2_HERO.image}
          alt={OPTION2_HERO.imageAlt}
          className="opt2-hero-img opt2-hero-img--ambient"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div className="opt2-hero-top-scrim" aria-hidden="true" />
        <div className="opt2-hero-scrim" aria-hidden="true" />

        <div className="opt2-hero-stage-content">
          <div className="opt2-container opt2-hero-stage-grid">
            <div className="opt2-hero-headline-col">
              <span className="opt2-eyebrow opt2-hero-eyebrow">
                <span className="opt2-eyebrow-dot" aria-hidden="true" />
                {OPTION2_HERO.eyebrow}
              </span>
              <h1 id="opt2-hero-title" className="opt2-hero-title">
                <EditorialTitle text={OPTION2_HERO.title} italicPart="make a home." />
              </h1>
              <p className="opt2-hero-lead">{OPTION2_HERO.lead}</p>
            </div>

            <div className="opt2-hero-aside">
              <div className="opt2-hero-actions">
                <button
                  type="button"
                  className="opt2-btn opt2-btn-white"
                  onClick={handleCtaClick}
                >
                  {OPTION2_HERO.ctaLabel}
                  <ArrowUpRight size={17} />
                </button>

                <button
                  type="button"
                  className="opt2-hero-scroll-btn"
                  aria-label={OPTION2_HERO.scrollAriaLabel}
                  onClick={handleScrollDown}
                >
                  <ArrowDown size={20} />
                </button>
              </div>

              <span className="opt2-hero-location">
                <MapPin size={15} />
                {OPTION2_HERO.location}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="opt2-hero-captions">
        <div className="opt2-container opt2-hero-captions-grid">
          {OPTION2_HERO.captions.map((caption) => (
            <div key={caption.label} className="opt2-hero-caption-item">
              <span className="opt2-hero-caption-label">{caption.label}</span>
              <span className="opt2-hero-caption-value">{caption.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
