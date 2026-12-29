import { OPTION2_CONSULTATION } from '../data/lumiasiaOption2Data';
import { trackOption2Event } from '../utils/analytics';
import EditorialTitle from './EditorialTitle';
import { ArrowUpRight } from './Icons';

export default function ConsultationBanner({ onScrollToSection }) {
  const handleClick = () => {
    trackOption2Event('option2_cta_click', {
      location: 'consultation_banner',
      target: OPTION2_CONSULTATION.ctaHref,
    });
    onScrollToSection?.(OPTION2_CONSULTATION.ctaHref);
  };

  return (
    <section className="opt2-consultation" aria-labelledby="opt2-consultation-title">
      <div className="opt2-container" data-v7-reveal="">
        <div className="opt2-consultation-grid">
          <div className="opt2-consultation-card">
            <div className="opt2-consultation-card-body">
              <h2 id="opt2-consultation-title" className="opt2-consultation-title">
                <EditorialTitle
                  text={OPTION2_CONSULTATION.title}
                  italicPart="walk-through of your plans."
                />
              </h2>
              <p className="opt2-consultation-desc">{OPTION2_CONSULTATION.description}</p>
            </div>

            <div>
              <button type="button" className="opt2-btn opt2-btn-primary" onClick={handleClick}>
                {OPTION2_CONSULTATION.ctaLabel}
                <ArrowUpRight size={17} />
              </button>
            </div>
          </div>

          <figure className="opt2-consultation-media" style={{ margin: 0 }}>
            <img
              src={OPTION2_CONSULTATION.image}
              alt={OPTION2_CONSULTATION.imageAlt}
              className="opt2-consultation-img"
              loading="lazy"
              decoding="async"
            />
            <figcaption className="opt2-consultation-caption">
              {OPTION2_CONSULTATION.caption}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
