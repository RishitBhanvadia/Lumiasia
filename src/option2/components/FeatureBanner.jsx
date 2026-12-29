import { OPTION2_FEATURE_BANNER } from '../data/lumiasiaOption2Data';
import EditorialTitle from './EditorialTitle';

export default function FeatureBanner() {
  return (
    <section className="opt2-feature-banner" aria-labelledby="opt2-feature-title">
      <img
        src={OPTION2_FEATURE_BANNER.image}
        alt={OPTION2_FEATURE_BANNER.imageAlt}
        className="opt2-feature-img"
        loading="lazy"
        decoding="async"
      />
      <div className="opt2-feature-scrim" aria-hidden="true" />
      <div className="opt2-container opt2-feature-wrap-inner" data-v7-reveal="">
        <div className="opt2-feature-content">
          <h2 id="opt2-feature-title" className="opt2-feature-title">
            <EditorialTitle
              text={OPTION2_FEATURE_BANNER.title}
              italicPart="made to fit together."
            />
          </h2>
          <p className="opt2-feature-desc">{OPTION2_FEATURE_BANNER.description}</p>
        </div>

        <div className="opt2-feature-notes">
          {OPTION2_FEATURE_BANNER.materialNotes.map((item) => (
            <div key={item.label} className="opt2-feature-note-item">
              <span className="opt2-feature-note-label">{item.label}</span>
              <p className="opt2-feature-note-detail">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
