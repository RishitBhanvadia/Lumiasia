import { ArrowUpRight } from '../components/Icons';
import { OPTION2_LEGAL_PAGES } from '../data/lumiasiaOption2Data';

/**
 * Editorial legal and accessibility statement page for /privacy, /accessibility, and /option-2/* variants.
 */
export default function LegalPage({ pageKey, homePath = '/', onNavigate, onScrollToSection }) {
  const page = OPTION2_LEGAL_PAGES[pageKey] || OPTION2_LEGAL_PAGES.privacy;

  return (
    <section className="opt2-legal-page" aria-labelledby="opt2-legal-title">
      <div className="opt2-container">
        <header className="opt2-legal-header">
          <span className="opt2-eyebrow">
            <span className="opt2-eyebrow-dot" />
            {page.eyebrow}
          </span>
          <h1 id="opt2-legal-title" className="opt2-section-title">
            {page.title}
          </h1>
          <p className="opt2-legal-updated">{page.updatedAt}</p>
          <p className="opt2-section-lead">{page.intro}</p>
        </header>

        <div className="opt2-legal-rows">
          {page.sections.map((section) => (
            <article key={section.number} className="opt2-legal-row">
              <span className="opt2-legal-num">{section.number}</span>
              <h2 className="opt2-legal-row-title">{section.title}</h2>
              <p className="opt2-legal-row-body">{section.body}</p>
            </article>
          ))}
        </div>

        <div className="opt2-legal-cta">
          <button
            type="button"
            className="opt2-btn opt2-btn-primary"
            onClick={() => onScrollToSection?.('#estimate')}
          >
            <span>{page.ctaLabel}</span>
            <ArrowUpRight size={16} />
          </button>

          <button
            type="button"
            className="opt2-btn opt2-btn-outline"
            onClick={() => onNavigate?.(homePath)}
          >
            Back to home
          </button>
        </div>
      </div>
    </section>
  );
}
