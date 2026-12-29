import { ArrowLeft } from '../components/Icons';

/**
 * Clean 404 page for unmatched routes.
 */
export default function NotFoundPage({ homePath = '/', onNavigate }) {
  return (
    <section className="opt2-error-page" aria-labelledby="opt2-error-title">
      <div className="opt2-container">
        <div className="opt2-error-inner">
          <span className="opt2-eyebrow">
            <span className="opt2-eyebrow-dot" />
            Route Not Found
          </span>
          <p className="opt2-error-code" aria-hidden="true">
            404
          </p>
          <h1 id="opt2-error-title" className="opt2-section-title">
            This studio page could not be found.
          </h1>
          <p className="opt2-section-lead">
            The address you entered does not match any active Lumiasia page. Return to the main showcase to explore projects or request an estimate.
          </p>
          <button
            type="button"
            className="opt2-btn opt2-btn-primary"
            onClick={() => onNavigate?.(homePath)}
          >
            <ArrowLeft size={16} />
            <span>Back to home</span>
          </button>
        </div>
      </div>
    </section>
  );
}
