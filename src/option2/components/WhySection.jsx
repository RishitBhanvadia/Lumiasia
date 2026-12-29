import { OPTION2_WHY } from '../data/lumiasiaOption2Data';
import EditorialTitle from './EditorialTitle';

export default function WhySection() {
  return (
    <section id="why-us" className="opt2-section opt2-why" aria-labelledby="opt2-why-title">
      <div className="opt2-container" data-v7-reveal="">
        <div className="opt2-why-grid">
          <div className="opt2-why-copy">
            <h2 id="opt2-why-title" className="opt2-section-title">
              <EditorialTitle text={OPTION2_WHY.title} italicPart="by one team." />
            </h2>
            <p className="opt2-section-lead">{OPTION2_WHY.description}</p>
          </div>

          <figure className="opt2-why-media" style={{ margin: 0 }}>
            <img
              src={OPTION2_WHY.image}
              alt={OPTION2_WHY.imageAlt}
              className="opt2-why-img"
              loading="lazy"
              decoding="async"
            />
            <figcaption className="opt2-why-media-caption">
              {OPTION2_WHY.imageCaption}
            </figcaption>
          </figure>

          <div className="opt2-why-values">
            {OPTION2_WHY.values.map((item) => (
              <div key={item.number} className="opt2-why-value-row">
                <span className="opt2-why-value-num">{item.number}</span>
                <div>
                  <h3 className="opt2-why-value-title">{item.title}</h3>
                  <p className="opt2-why-value-desc">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
