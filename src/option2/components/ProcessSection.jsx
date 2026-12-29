import { OPTION2_PROCESS } from '../data/lumiasiaOption2Data';
import EditorialTitle from './EditorialTitle';

export default function ProcessSection() {
  return (
    <section id="process" className="opt2-section opt2-process" aria-labelledby="opt2-process-title">
      <div className="opt2-container" data-v7-reveal="">
        <div className="opt2-section-header">
          <h2 id="opt2-process-title" className="opt2-section-title">
            <EditorialTitle
              text={OPTION2_PROCESS.title}
              italicPart="from first sketch to keys in hand."
            />
          </h2>
          <p className="opt2-section-lead">{OPTION2_PROCESS.subtitle}</p>
        </div>

        <div className="opt2-process-grid">
          {OPTION2_PROCESS.steps.map((step) => (
            <article key={step.number} className="opt2-process-step">
              <div className="opt2-process-head-row">
                <span className="opt2-process-num">{step.number}</span>
                <span className="opt2-process-duration">{step.duration}</span>
              </div>
              <h3 className="opt2-process-title">{step.title}</h3>
              <p className="opt2-process-desc">{step.description}</p>
              <p className="opt2-process-deliverable">{step.deliverable}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
