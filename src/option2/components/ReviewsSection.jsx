import { OPTION2_REVIEWS } from '../data/lumiasiaOption2Data';
import EditorialTitle from './EditorialTitle';
import { Quote } from './Icons';

export default function ReviewsSection() {
  return (
    <section id="reviews" className="opt2-section opt2-stories" aria-labelledby="opt2-reviews-title">
      <div className="opt2-container" data-v7-reveal="">
        <div className="opt2-section-header">
          <h2 id="opt2-reviews-title" className="opt2-section-title">
            <EditorialTitle text={OPTION2_REVIEWS.title} italicPart="Loved years later." />
          </h2>
          <p className="opt2-section-lead">{OPTION2_REVIEWS.subtitle}</p>
        </div>

        <div className="opt2-stories-grid">
          {OPTION2_REVIEWS.items.map((review) => (
            <article key={review.id} className="opt2-story-col">
              <span className="opt2-spotlight-quote-icon" aria-hidden="true">
                <Quote size={20} />
              </span>

              <blockquote className="opt2-story-quote" style={{ margin: 0 }}>
                “{review.quote}”
              </blockquote>

              <footer className="opt2-story-footer">
                <span className="opt2-avatar" aria-hidden="true">
                  {review.initials}
                </span>
                <div>
                  <div className="opt2-review-author">{review.author}</div>
                  <div className="opt2-review-meta">{review.location}</div>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
