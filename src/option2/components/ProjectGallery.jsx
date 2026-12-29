import { useEffect, useMemo, useRef, useState } from 'react';
import { OPTION2_GALLERY_FILTERS, OPTION2_PROJECTS } from '../data/lumiasiaOption2Data';
import { trackOption2Event } from '../utils/analytics';
import EditorialTitle from './EditorialTitle';
import { ArrowUpRight } from './Icons';
import ProjectModal from './ProjectModal';

const SLIDE_INTERVAL_MS = 3800;

function ProjectCardMedia({ project, slideTick, prevSlideTick, isPaused, isInViewport, onOpen }) {
  const slides = useMemo(() => {
    if (Array.isArray(project.gallery) && project.gallery.length > 0) {
      return project.gallery;
    }
    return [{ src: project.image, alt: project.imageAlt }];
  }, [project]);

  const hasSlideshow = slides.length > 1;
  const currentIndex = hasSlideshow ? slideTick % slides.length : 0;
  const prevIndex =
    hasSlideshow && prevSlideTick !== null ? prevSlideTick % slides.length : null;
  const isAnimating = prevIndex !== null && prevIndex !== currentIndex;

  useEffect(() => {
    if (
      !isInViewport ||
      !hasSlideshow ||
      typeof window === 'undefined' ||
      typeof window.Image !== 'function'
    ) {
      return;
    }
    const nextSlide = slides[(currentIndex + 1) % slides.length];
    if (nextSlide?.src) {
      const img = new window.Image();
      img.src = nextSlide.src;
    }
  }, [isInViewport, hasSlideshow, currentIndex, slides]);

  const activeSlide = slides[currentIndex] || slides[0];
  const prevSlide = isAnimating ? slides[prevIndex] : null;

  return (
    <button
      type="button"
      className="opt2-project-media"
      aria-label={`View details for ${project.title}`}
      onClick={onOpen}
    >
      {prevSlide ? (
        <img
          key={`prev-${project.id}-${prevSlideTick}`}
          className="opt2-project-img opt2-project-img--outgoing"
          src={prevSlide.src}
          alt=""
          aria-hidden="true"
        />
      ) : null}

      <img
        key={isAnimating ? `${project.id}-${slideTick}` : `${project.id}-initial`}
        className={`opt2-project-img ${isAnimating ? 'opt2-project-img--entering' : ''}`}
        src={activeSlide.src}
        alt={activeSlide.alt || project.imageAlt}
        loading="lazy"
      />

      {isAnimating ? (
        <span
          key={`wipe-${project.id}-${slideTick}`}
          className="opt2-project-wipe-line"
          aria-hidden="true"
        />
      ) : null}

      {hasSlideshow ? (
        <span className="opt2-project-slide-badge" aria-hidden="true">
          {String(currentIndex + 1).padStart(2, '0')} /{' '}
          {String(slides.length).padStart(2, '0')}
        </span>
      ) : null}

      <span className="opt2-project-overlay">
        <span className="opt2-project-view">
          {slides.length > 1 ? `View ${slides.length} photos` : 'View project'}
        </span>
        <span className="opt2-project-arrow" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      </span>

      {hasSlideshow ? (
        <span className="opt2-project-progress" aria-hidden="true">
          <span
            key={`${project.id}-prog-${slideTick}`}
            className="opt2-project-progress-fill"
            style={{
              animationDuration: `${SLIDE_INTERVAL_MS}ms`,
              animationPlayState: isPaused ? 'paused' : 'running',
            }}
          />
        </span>
      ) : null}
    </button>
  );
}

function getProjectSpanClass(index, total) {
  if (total === 1 || (total === 3 && index === 0)) {
    return 'opt2-project-card--panoramic';
  }
  return 'opt2-project-card--half';
}

/**
 * Moody dark architectural gallery band with synchronized multi-card slideshows and lightbox modal.
 */
export default function ProjectGallery({ onPlanLikeThis }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [modalIndex, setModalIndex] = useState(null);
  const [slideClock, setSlideClock] = useState({ current: 0, previous: null });
  const [isGridPaused, setIsGridPaused] = useState(false);
  const [isInViewport, setIsInViewport] = useState(
    () => typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function'
  );
  const sectionRef = useRef(null);
  const openerRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function') {
      return undefined;
    }
    const target = sectionRef.current;
    if (!target) return undefined;

    const observer = new window.IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInViewport(entry.isIntersecting);
        }
      },
      { rootMargin: '250px 0px', threshold: 0.01 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const filteredProjects = useMemo(() => {
    const filterObj = OPTION2_GALLERY_FILTERS.find((item) => item.id === activeFilter);
    if (!filterObj || !Array.isArray(filterObj.categories)) {
      return OPTION2_PROJECTS;
    }
    return OPTION2_PROJECTS.filter((project) =>
      filterObj.categories.includes(project.categoryId)
    );
  }, [activeFilter]);

  const hasAnySlideshow = useMemo(
    () =>
      filteredProjects.some(
        (project) => Array.isArray(project.gallery) && project.gallery.length > 1
      ),
    [filteredProjects]
  );

  const isSlideshowPaused = isGridPaused || modalIndex !== null || !isInViewport;

  useEffect(() => {
    if (!hasAnySlideshow || isSlideshowPaused) return undefined;
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setSlideClock((prev) => ({
        previous: prev.current,
        current: prev.current + 1,
      }));
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [hasAnySlideshow, isSlideshowPaused]);

  const handleFilterChange = (filter) => {
    setActiveFilter(filter.id);
    setModalIndex(null);
    setSlideClock({ current: 0, previous: null });
    trackOption2Event('option2_gallery_filter', {
      filterId: filter.id,
      filterLabel: filter.label,
    });
  };

  const handleOpenProject = (index, event) => {
    const project = filteredProjects[index];
    if (!project) return;
    openerRef.current = event?.currentTarget ?? null;
    setModalIndex(index);
    trackOption2Event('option2_project_open', {
      projectId: project.id,
      title: project.title,
      categoryId: project.categoryId,
      index,
      activeFilter,
    });
  };

  const handleCloseModal = (restoreFocus = true) => {
    const opener = openerRef.current;
    setModalIndex(null);
    openerRef.current = null;
    if (restoreFocus && opener && typeof opener.focus === 'function') {
      window.requestAnimationFrame(() => {
        opener.focus();
      });
    }
  };

  const handlePlanLikeThis = (categoryId) => {
    handleCloseModal(false);
    onPlanLikeThis?.(categoryId);
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="opt2-section opt2-projects-dark"
      aria-labelledby="opt2-projects-title"
    >
      <div className="opt2-container" data-v7-reveal="">
        <div className="opt2-projects-header">
          <div className="opt2-section-header">
            <h2 id="opt2-projects-title" className="opt2-section-title">
              <EditorialTitle
                text="Homes built for quiet, everyday living."
                italicPart="quiet, everyday living."
              />
            </h2>
            <p className="opt2-section-lead">
              Explore villas, apartments, and custom kitchens—click any project to see the finished space.
            </p>
          </div>
        </div>

        <div className="opt2-filter-bar" role="group" aria-label="Filter projects by service">
          {OPTION2_GALLERY_FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                className="opt2-filter-pill"
                aria-pressed={isActive}
                onClick={() => handleFilterChange(filter)}
              >
                <span>{filter.label}</span>
                <span className="opt2-filter-count">{filter.count}</span>
              </button>
            );
          })}
        </div>

        {filteredProjects.length === 0 ? (
          <div className="opt2-projects-empty" role="status">
            <p>No projects match that filter yet.</p>
            <button
              type="button"
              className="opt2-btn opt2-btn-white"
              style={{ marginTop: '16px' }}
              onClick={() => handleFilterChange(OPTION2_GALLERY_FILTERS[0])}
            >
              Show all projects
            </button>
          </div>
        ) : (
          <div
            className="opt2-projects-grid"
            onMouseEnter={() => setIsGridPaused(true)}
            onMouseLeave={() => setIsGridPaused(false)}
            onFocus={() => setIsGridPaused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setIsGridPaused(false);
              }
            }}
          >
            {filteredProjects.map((project, index) => {
              const spanClass = getProjectSpanClass(index, filteredProjects.length);
              return (
                <article
                  key={project.id}
                  className={`opt2-project-card ${spanClass}`}
                >
                  <ProjectCardMedia
                    project={project}
                    slideTick={slideClock.current}
                    prevSlideTick={slideClock.previous}
                    isPaused={isSlideshowPaused}
                    isInViewport={isInViewport}
                    onOpen={(event) => handleOpenProject(index, event)}
                  />

                  <div className="opt2-project-meta">
                    <div className="opt2-project-head">
                      <span className="opt2-project-num">{project.number}</span>
                      <span className="opt2-project-specs">
                        {project.location} · {project.area} · {project.year}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="opt2-project-title"
                      onClick={(event) => handleOpenProject(index, event)}
                    >
                      {project.title}
                    </button>
                    <p className="opt2-project-subtitle">{project.subtitle}</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {modalIndex !== null && filteredProjects[modalIndex] ? (
        <ProjectModal
          projects={filteredProjects}
          activeIndex={modalIndex}
          onChangeIndex={(nextIndex) => setModalIndex(nextIndex)}
          onClose={() => handleCloseModal(true)}
          onPlanLikeThis={handlePlanLikeThis}
        />
      ) : null}
    </section>
  );
}
