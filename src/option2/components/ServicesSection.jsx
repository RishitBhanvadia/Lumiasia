import { useState } from 'react';
import { OPTION2_SERVICES } from '../data/lumiasiaOption2Data';
import { trackOption2Event } from '../utils/analytics';
import EditorialTitle from './EditorialTitle';
import { ArrowUpRight, ServiceIcon } from './Icons';

export default function ServicesSection({ onSelectService }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeService = OPTION2_SERVICES[activeIndex] || OPTION2_SERVICES[0];

  const handleSelect = (service) => {
    trackOption2Event('option2_service_select', {
      serviceId: service.id,
      selectValue: service.selectValue,
      title: service.title,
    });
    onSelectService?.(service.selectValue);
  };

  return (
    <section id="services" className="opt2-section" aria-labelledby="opt2-services-title">
      <div className="opt2-container" data-v7-reveal="">
        <div className="opt2-section-header">
          <span className="opt2-eyebrow">
            <span className="opt2-eyebrow-dot" aria-hidden="true" />
            What We Do
          </span>
          <h2 id="opt2-services-title" className="opt2-section-title">
            <EditorialTitle
              text="Three things we do under one roof."
              italicPart="under one roof."
            />
          </h2>
          <p className="opt2-section-lead">
            Pick any area below to see what is included and start your project note.
          </p>
        </div>

        <div className="opt2-index-layout">
          <div className="opt2-index-list" role="list">
            {OPTION2_SERVICES.map((service, index) => {
              const isActive = index === activeIndex;
              return (
                <div
                  key={service.id}
                  role="listitem"
                  className="opt2-index-row"
                  data-active={isActive ? 'true' : 'false'}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <button
                    type="button"
                    className="opt2-index-trigger"
                    aria-pressed={isActive}
                    onFocus={() => setActiveIndex(index)}
                    onClick={() => setActiveIndex(index)}
                  >
                    <span className="opt2-index-num">{service.number}</span>

                    <span className="opt2-index-main">
                      <span className="opt2-index-title-wrap">
                        <span className="opt2-index-title">{service.title}</span>
                        <span className="opt2-index-icon" aria-hidden="true">
                          <ServiceIcon iconKey={service.iconKey} size={18} />
                        </span>
                      </span>
                      <span className="opt2-index-desc">{service.description}</span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          <aside className="opt2-index-preview" aria-live="polite">
            <div className="opt2-index-preview-frame">
              <img
                key={activeService.id}
                src={activeService.previewImage}
                alt={activeService.title}
                className="opt2-index-preview-img"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="opt2-index-preview-body">
              <div className="opt2-index-preview-meta">
                <span className="opt2-index-preview-num">{activeService.number}</span>
                <h3 className="opt2-index-preview-title">{activeService.title}</h3>
              </div>
              <p className="opt2-index-preview-note">{activeService.previewNote}</p>
              <button
                type="button"
                className="opt2-btn opt2-btn-primary"
                onClick={() => handleSelect(activeService)}
              >
                Plan
                <ArrowUpRight size={16} />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
