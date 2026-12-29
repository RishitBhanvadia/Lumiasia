import { useEffect, useId, useRef, useState } from 'react';
import { trackOption2Event } from '../utils/analytics';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from './Icons';

/**
 * Clean, accessible project modal with multi-photo support and fullscreen zoom.
 */
export default function ProjectModal({
  projects,
  activeIndex,
  onChangeIndex,
  onClose,
  onPlanLikeThis,
}) {
  const titleId = useId();
  const panelRef = useRef(null);
  const closeButtonRef = useRef(null);
  const fullscreenBtnRef = useRef(null);
  const fullscreenCloseRef = useRef(null);
  const lightboxRef = useRef(null);
  const [photoSelection, setPhotoSelection] = useState({
    projectIndex: activeIndex,
    index: 0,
  });
  const [fullscreenProjectIndex, setFullscreenProjectIndex] = useState(null);
  const [zoomState, setZoomState] = useState({
    projectIndex: activeIndex,
    photoIndex: 0,
    zoomed: false,
  });

  const photoIndex =
    photoSelection.projectIndex === activeIndex ? photoSelection.index : 0;
  const isFullscreen = fullscreenProjectIndex === activeIndex;
  const isZoomed =
    zoomState.projectIndex === activeIndex &&
    zoomState.photoIndex === photoIndex &&
    zoomState.zoomed;

  const total = projects.length;
  const project = projects[activeIndex];
  const photos =
    project && Array.isArray(project.gallery) && project.gallery.length > 0
      ? project.gallery
      : project
        ? [{ src: project.image, alt: project.imageAlt }]
        : [];
  const photoCount = photos.length;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    if (isFullscreen) {
      fullscreenCloseRef.current?.focus();
    }
  }, [isFullscreen]);

  const selectPhotoIndex = (nextOrUpdater) => {
    setPhotoSelection((prev) => {
      const current = prev.projectIndex === activeIndex ? prev.index : 0;
      const next =
        typeof nextOrUpdater === 'function' ? nextOrUpdater(current) : nextOrUpdater;
      return { projectIndex: activeIndex, index: next };
    });
    setZoomState({ projectIndex: activeIndex, photoIndex: 0, zoomed: false });
  };

  const handleOpenFullscreen = () => {
    setZoomState({ projectIndex: activeIndex, photoIndex, zoomed: false });
    setFullscreenProjectIndex(activeIndex);
    trackOption2Event('option2_project_fullscreen_open', {
      projectId: project?.id,
      photoIndex,
    });
  };

  const handleCloseFullscreen = () => {
    setFullscreenProjectIndex(null);
    setZoomState({ projectIndex: activeIndex, photoIndex, zoomed: false });
    window.requestAnimationFrame(() => {
      fullscreenBtnRef.current?.focus();
    });
  };

  useEffect(() => {
    const goPrev = () => {
      if (isFullscreen) {
        if (photoCount > 1) {
          setPhotoSelection((prev) => {
            const current = prev.projectIndex === activeIndex ? prev.index : 0;
            return {
              projectIndex: activeIndex,
              index: (current - 1 + photoCount) % photoCount,
            };
          });
          setZoomState({ projectIndex: activeIndex, photoIndex: 0, zoomed: false });
        }
        return;
      }
      if (total > 1) {
        const nextIndex = (activeIndex - 1 + total) % total;
        const target = projects[nextIndex];
        setPhotoSelection({ projectIndex: nextIndex, index: 0 });
        setFullscreenProjectIndex(null);
        setZoomState({ projectIndex: nextIndex, photoIndex: 0, zoomed: false });
        onChangeIndex(nextIndex);
        if (target) {
          trackOption2Event('option2_project_paginate', {
            direction: 'prev',
            projectId: target.id,
            index: nextIndex,
          });
        }
        return;
      }
      if (photoCount > 1) {
        setPhotoSelection((prev) => {
          const current = prev.projectIndex === activeIndex ? prev.index : 0;
          return {
            projectIndex: activeIndex,
            index: (current - 1 + photoCount) % photoCount,
          };
        });
        setZoomState({ projectIndex: activeIndex, photoIndex: 0, zoomed: false });
      }
    };

    const goNext = () => {
      if (isFullscreen) {
        if (photoCount > 1) {
          setPhotoSelection((prev) => {
            const current = prev.projectIndex === activeIndex ? prev.index : 0;
            return {
              projectIndex: activeIndex,
              index: (current + 1) % photoCount,
            };
          });
          setZoomState({ projectIndex: activeIndex, photoIndex: 0, zoomed: false });
        }
        return;
      }
      if (total > 1) {
        const nextIndex = (activeIndex + 1) % total;
        const target = projects[nextIndex];
        setPhotoSelection({ projectIndex: nextIndex, index: 0 });
        setFullscreenProjectIndex(null);
        setZoomState({ projectIndex: nextIndex, photoIndex: 0, zoomed: false });
        onChangeIndex(nextIndex);
        if (target) {
          trackOption2Event('option2_project_paginate', {
            direction: 'next',
            projectId: target.id,
            index: nextIndex,
          });
        }
        return;
      }
      if (photoCount > 1) {
        setPhotoSelection((prev) => {
          const current = prev.projectIndex === activeIndex ? prev.index : 0;
          return {
            projectIndex: activeIndex,
            index: (current + 1) % photoCount,
          };
        });
        setZoomState({ projectIndex: activeIndex, photoIndex: 0, zoomed: false });
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (isFullscreen) {
          setFullscreenProjectIndex(null);
          setZoomState({ projectIndex: activeIndex, photoIndex: 0, zoomed: false });
          window.requestAnimationFrame(() => {
            fullscreenBtnRef.current?.focus();
          });
          return;
        }
        onClose();
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
        return;
      }

      const activeTrapRoot = isFullscreen ? lightboxRef.current : panelRef.current;
      if (event.key === 'Tab' && activeTrapRoot) {
        const focusable = activeTrapRoot.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, isFullscreen, onChangeIndex, onClose, photoCount, projects, total]);

  if (!project) return null;

  const handlePrevClick = () => {
    if (total <= 1) return;
    const nextIndex = (activeIndex - 1 + total) % total;
    setPhotoSelection({ projectIndex: nextIndex, index: 0 });
    setFullscreenProjectIndex(null);
    setZoomState({ projectIndex: nextIndex, photoIndex: 0, zoomed: false });
    onChangeIndex(nextIndex);
    trackOption2Event('option2_project_paginate', {
      direction: 'prev',
      projectId: projects[nextIndex]?.id,
      index: nextIndex,
    });
  };

  const handleNextClick = () => {
    if (total <= 1) return;
    const nextIndex = (activeIndex + 1) % total;
    setPhotoSelection({ projectIndex: nextIndex, index: 0 });
    setFullscreenProjectIndex(null);
    setZoomState({ projectIndex: nextIndex, photoIndex: 0, zoomed: false });
    onChangeIndex(nextIndex);
    trackOption2Event('option2_project_paginate', {
      direction: 'next',
      projectId: projects[nextIndex]?.id,
      index: nextIndex,
    });
  };

  const handlePlanClick = () => {
    trackOption2Event('option2_project_plan_cta', {
      projectId: project.id,
      categoryId: project.categoryId,
    });
    onPlanLikeThis?.(project.categoryId);
  };

  const currentPhoto = photos[photoIndex] || photos[0];
  const activeImgSrc = currentPhoto.src;
  const activeImgAlt = currentPhoto.alt;

  return (
    <>
      <div
        className="opt2-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={isFullscreen || undefined}
      >
        <div className="opt2-dialog-backdrop" onClick={onClose} aria-hidden="true" />
        <div className="opt2-dialog-panel" ref={panelRef}>
          <button
            ref={closeButtonRef}
            type="button"
            className="opt2-dialog-close"
            aria-label="Close project details"
            onClick={onClose}
          >
            <X size={20} />
          </button>

          <div className="opt2-dialog-grid">
            <div className="opt2-dialog-media">
              <button
                ref={fullscreenBtnRef}
                type="button"
                className="opt2-modal-fullscreen-btn"
                aria-label="Enlarge image to full screen"
                onClick={handleOpenFullscreen}
              >
                <Maximize2 size={15} />
                <span>Full screen</span>
              </button>

              <img className="opt2-dialog-img" src={activeImgSrc} alt={activeImgAlt} />

            {photoCount > 1 ? (
              <div className="opt2-modal-gallery-controls">
                <div className="opt2-modal-gallery-bar">
                  <button
                    type="button"
                    className="opt2-modal-photo-btn"
                    aria-label="Previous photo"
                    onClick={() => selectPhotoIndex((prev) => (prev - 1 + photoCount) % photoCount)}
                  >
                    <ArrowLeft size={15} />
                  </button>
                  <span className="opt2-modal-photo-counter" aria-live="polite">
                    {photoIndex + 1} / {photoCount}
                  </span>
                  <button
                    type="button"
                    className="opt2-modal-photo-btn"
                    aria-label="Next photo"
                    onClick={() => selectPhotoIndex((prev) => (prev + 1) % photoCount)}
                  >
                    <ArrowRight size={15} />
                  </button>
                </div>

                <div
                  className="opt2-modal-thumbs"
                  role="group"
                  aria-label="Project photos"
                >
                  {photos.map((photo, idx) => {
                    const isSelected = idx === photoIndex;
                    return (
                      <button
                        key={photo.src}
                        type="button"
                        className="opt2-modal-thumb"
                        aria-label={`View photo ${idx + 1} of ${photoCount}`}
                        aria-pressed={isSelected}
                        onClick={() => selectPhotoIndex(idx)}
                      >
                        <img
                          src={photo.src}
                          alt=""
                          width={52}
                          height={38}
                          loading="lazy"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          <div className="opt2-dialog-body">
            <span className="opt2-dialog-category">{project.categoryLabel}</span>

            <h3 id={titleId} className="opt2-dialog-title">
              {project.title}
            </h3>

            <p className="opt2-dialog-specs">
              {project.location} · {project.area} · {project.year}
            </p>

            <p className="opt2-dialog-desc">{project.description}</p>

            <ul className="opt2-dialog-highlights">
              {project.highlights.map((highlight) => (
                <li key={highlight} className="opt2-dialog-highlight-item">
                  <span className="opt2-dialog-highlight-icon" aria-hidden="true">
                    <Check size={16} />
                  </span>
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>

            <div className="opt2-dialog-actions">
              <button
                type="button"
                className="opt2-btn opt2-btn-primary"
                onClick={handlePlanClick}
              >
                <span>Plan something like this</span>
                <ArrowUpRight size={16} />
              </button>

              <div className="opt2-dialog-nav">
                <button
                  type="button"
                  className="opt2-icon-btn"
                  aria-label="Previous project"
                  disabled={total <= 1}
                  onClick={handlePrevClick}
                >
                  <ArrowLeft size={16} />
                </button>
                <span className="opt2-dialog-counter" aria-live="polite">
                  {activeIndex + 1} / {total}
                </span>
                <button
                  type="button"
                  className="opt2-icon-btn"
                  aria-label="Next project"
                  disabled={total <= 1}
                  onClick={handleNextClick}
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      {isFullscreen ? (
        <div
          ref={lightboxRef}
          className="opt2-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} full screen image viewer`}
        >
          <div className="opt2-lightbox-bar">
            <div className="opt2-lightbox-meta">
              <span className="opt2-lightbox-title">{project.title}</span>
              {photoCount > 1 ? (
                <span className="opt2-lightbox-counter" aria-live="polite">
                  {photoIndex + 1} / {photoCount}
                </span>
              ) : null}
            </div>

            <div className="opt2-lightbox-actions">
              <button
                type="button"
                className="opt2-lightbox-btn"
                aria-pressed={isZoomed}
                aria-label={isZoomed ? 'Reset zoom' : 'Zoom in'}
                onClick={() =>
                  setZoomState({
                    projectIndex: activeIndex,
                    photoIndex,
                    zoomed: !isZoomed,
                  })
                }
              >
                {isZoomed ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
                <span>{isZoomed ? 'Reset zoom' : 'Zoom in'}</span>
              </button>

              <button
                ref={fullscreenCloseRef}
                type="button"
                className="opt2-lightbox-btn opt2-lightbox-close"
                aria-label="Exit full screen"
                onClick={handleCloseFullscreen}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div
            className="opt2-lightbox-stage"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                handleCloseFullscreen();
              }
            }}
          >
            <img
              className={`opt2-lightbox-img ${isZoomed ? 'opt2-lightbox-img--zoomed' : ''}`}
              src={activeImgSrc}
              alt={activeImgAlt}
              onClick={() =>
                setZoomState({
                  projectIndex: activeIndex,
                  photoIndex,
                  zoomed: !isZoomed,
                })
              }
            />
          </div>

          {photoCount > 1 ? (
            <div className="opt2-lightbox-footer">
              <button
                type="button"
                className="opt2-modal-photo-btn"
                aria-label="Previous full screen photo"
                onClick={() => selectPhotoIndex((prev) => (prev - 1 + photoCount) % photoCount)}
              >
                <ArrowLeft size={16} />
              </button>
              <span className="opt2-lightbox-counter">
                {photoIndex + 1} / {photoCount}
              </span>
              <button
                type="button"
                className="opt2-modal-photo-btn"
                aria-label="Next full screen photo"
                onClick={() => selectPhotoIndex((prev) => (prev + 1) % photoCount)}
              >
                <ArrowRight size={16} />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
