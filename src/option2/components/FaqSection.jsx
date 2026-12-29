import { OPTION2_FAQ_HEADER, OPTION2_FAQS } from '../data/lumiasiaOption2Data';
import { trackOption2Event } from '../utils/analytics';
import EditorialTitle from './EditorialTitle';
import { Plus } from './Icons';

export default function FaqSection() {
  return (
    <section id="faq" className="opt2-section opt2-faq" aria-labelledby="opt2-faq-title">
      <div className="opt2-container" data-v7-reveal="">
        <div className="opt2-faq-grid">
          <div className="opt2-faq-intro">
            <h2 id="opt2-faq-title" className="opt2-section-title">
              <EditorialTitle
                text={OPTION2_FAQ_HEADER.title}
                italicPart="before we start."
              />
            </h2>
            <p className="opt2-section-lead">{OPTION2_FAQ_HEADER.subtitle}</p>
          </div>

          <div className="opt2-faq-list">
            {OPTION2_FAQS.map((faq) => (
              <details
                key={faq.id}
                className="opt2-faq-item"
                onToggle={(event) => {
                  trackOption2Event('option2_faq_toggle', {
                    faqId: faq.id,
                    question: faq.question,
                    open: event.currentTarget.open,
                  });
                }}
              >
                <summary className="opt2-faq-summary">
                  <span>{faq.question}</span>
                  <span className="opt2-faq-plus" aria-hidden="true">
                    <Plus size={16} />
                  </span>
                </summary>
                <p className="opt2-faq-answer">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
