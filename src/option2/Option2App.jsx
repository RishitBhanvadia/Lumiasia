import { useCallback, useEffect, useRef, useState } from 'react';
import ConsultationBanner from './components/ConsultationBanner';
import EstimateSection from './components/EstimateSection';
import FaqSection from './components/FaqSection';
import FeatureBanner from './components/FeatureBanner';
import HeroSection from './components/HeroSection';
import Option2Footer from './components/Option2Footer';
import Option2Header from './components/Option2Header';
import ProcessSection from './components/ProcessSection';
import ProjectGallery from './components/ProjectGallery';
import ReviewsSection from './components/ReviewsSection';
import ServicesSection from './components/ServicesSection';
import WhySection from './components/WhySection';
import LegalPage from './pages/LegalPage';
import NotFoundPage from './pages/NotFoundPage';
import './styles/option2.css';
import { trackOption2Event } from './utils/analytics';

function normalizePathname(rawPathname = '/') {
  const trimmed = String(rawPathname || '').replace(/\/+$/, '');
  const lower = trimmed.toLowerCase();
  if (!lower || lower === '/') {
    return '/';
  }
  return lower;
}

function resolveRoute(pathname) {
  if (pathname === '/' || pathname === '/option-2') return { view: 'home' };
  if (pathname === '/privacy' || pathname === '/option-2/privacy') {
    return { view: 'legal', pageKey: 'privacy' };
  }
  if (pathname === '/accessibility' || pathname === '/option-2/accessibility') {
    return { view: 'legal', pageKey: 'accessibility' };
  }
  return { view: 'not-found' };
}

function getMetaForRoute(route) {
  if (route.view === 'legal' && route.pageKey === 'privacy') {
    return {
      title: 'Privacy Policy | Lumiasia',
      description:
        'How Lumiasia keeps your project notes, floor plans, and contact details private.',
    };
  }
  if (route.view === 'legal' && route.pageKey === 'accessibility') {
    return {
      title: 'Accessibility Statement | Lumiasia',
      description:
        'Accessibility standards and keyboard navigation details for the Lumiasia website.',
    };
  }
  if (route.view === 'not-found') {
    return {
      title: 'Page Not Found | Lumiasia',
      description: 'The requested Lumiasia studio page could not be found.',
    };
  }
  return {
    title: 'Lumiasia | Architecture & Custom Interiors',
    description:
      'Lumiasia designs and builds custom homes, kitchens, and woodwork from our studio in Rajkot, Gujarat.',
  };
}

const SECTION_IDS = ['services', 'projects', 'why-us', 'reviews'];

/**
 * Root application shell for Lumiasia (/ and /option-2/*).
 */
export default function Option2App() {
  const [pathname, setPathname] = useState(() =>
    normalizePathname(typeof window !== 'undefined' ? window.location.pathname : '/')
  );
  const [selectedService, setSelectedService] = useState('');
  const [selectionNonce, setSelectionNonce] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [showIntroCurtain, setShowIntroCurtain] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (typeof window.matchMedia !== 'function') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const pendingAnchorRef = useRef('');
  const rootRef = useRef(null);

  useEffect(() => {
    if (!showIntroCurtain) return undefined;
    const timerId = window.setTimeout(() => setShowIntroCurtain(false), 1450);
    return () => window.clearTimeout(timerId);
  }, [showIntroCurtain]);

  const route = resolveRoute(pathname);

  useEffect(() => {
    const previousTitle = document.title;
    const descMeta = document.querySelector('meta[name="description"]');
    const previousDesc = descMeta?.getAttribute('content') ?? null;
    const ogTitleMeta = document.querySelector('meta[property="og:title"]');
    const previousOgTitle = ogTitleMeta?.getAttribute('content') ?? null;
    const ogDescMeta = document.querySelector('meta[property="og:description"]');
    const previousOgDesc = ogDescMeta?.getAttribute('content') ?? null;
    const existingCanonical = document.querySelector('link[rel="canonical"]');
    const previousCanonicalHref = existingCanonical?.getAttribute('href') ?? null;

    document.body.classList.add('opt2-body');
    return () => {
      document.body.classList.remove('opt2-body');
      document.title = previousTitle;
      if (descMeta && previousDesc !== null) descMeta.setAttribute('content', previousDesc);
      if (ogTitleMeta && previousOgTitle !== null) {
        ogTitleMeta.setAttribute('content', previousOgTitle);
      }
      if (ogDescMeta && previousOgDesc !== null) ogDescMeta.setAttribute('content', previousOgDesc);
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) {
        if (previousCanonicalHref !== null) {
          canonical.setAttribute('href', previousCanonicalHref);
        } else if (canonical.dataset.opt2Managed === 'true') {
          canonical.remove();
        }
      }
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePathname(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const meta = getMetaForRoute(resolveRoute(pathname));
    document.title = meta.title;

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', meta.description);

    const ogTitleMeta = document.querySelector('meta[property="og:title"]');
    if (ogTitleMeta) ogTitleMeta.setAttribute('content', meta.title);

    const ogDescMeta = document.querySelector('meta[property="og:description"]');
    if (ogDescMeta) ogDescMeta.setAttribute('content', meta.description);

    if (typeof window !== 'undefined') {
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        canonical.dataset.opt2Managed = 'true';
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', `${window.location.origin}${pathname}`);
    }

    trackOption2Event('option2_page_view', { pathname });
  }, [pathname]);

  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const nextScrolled = (window.scrollY || 0) > 48;
      setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  useEffect(() => {
    if (route.view !== 'home' || typeof window.IntersectionObserver !== 'function') {
      return undefined;
    }

    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [route.view]);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasObserver =
      typeof window !== 'undefined' && typeof window.IntersectionObserver === 'function';

    if (route.view !== 'home' || !hasObserver || prefersReducedMotion) {
      rootEl.classList.remove('opt2-motion-ready');
      return undefined;
    }

    rootEl.classList.add('opt2-motion-ready');
    const revealNodes = Array.from(rootEl.querySelectorAll('[data-v7-reveal]'));
    if (revealNodes.length === 0) {
      return () => {
        rootEl.classList.remove('opt2-motion-ready');
      };
    }

    const viewportThreshold = (window.innerHeight || 0) * 1.05;
    const pendingNodes = [];

    revealNodes.forEach((node) => {
      if (node.getAttribute('data-v7-revealed') === 'true') return;
      const rect = node.getBoundingClientRect();
      if (rect.top <= viewportThreshold) {
        node.setAttribute('data-v7-revealed', 'true');
      } else {
        pendingNodes.push(node);
      }
    });

    if (pendingNodes.length === 0) {
      return () => {
        rootEl.classList.remove('opt2-motion-ready');
      };
    }

    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-v7-revealed', 'true');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.01 }
    );

    pendingNodes.forEach((node) => observer.observe(node));

    const fallbackTimer = window.setTimeout(() => {
      pendingNodes.forEach((node) => {
        node.setAttribute('data-v7-revealed', 'true');
      });
      observer.disconnect();
    }, 1000);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
      rootEl.classList.remove('opt2-motion-ready');
    };
  }, [route.view]);

  const performScroll = useCallback((target) => {
    const id = String(target || '').replace(/^#/, '');
    if (!id) return;
    const element = document.getElementById(id);
    if (element && typeof element.scrollIntoView === 'function') {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const navigate = useCallback((nextPath, options = {}) => {
    const normalized = normalizePathname(nextPath);
    if (typeof window !== 'undefined') {
      if (normalizePathname(window.location.pathname) !== normalized) {
        window.history.pushState({ pathname: normalized }, '', normalized);
      }
      if (!options.preserveScroll && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
    setPathname(normalized);
  }, []);

  const homePath = pathname.startsWith('/option-2') ? '/option-2' : '/';

  const scrollToSection = useCallback(
    (target) => {
      const id = String(target || '').replace(/^#/, '');
      if (!id) return;

      if (pathname === '/' || pathname === '/option-2') {
        performScroll(id);
        return;
      }

      pendingAnchorRef.current = id;
      navigate(homePath, { preserveScroll: true });
    },
    [homePath, navigate, pathname, performScroll]
  );

  useEffect(() => {
    if ((pathname === '/' || pathname === '/option-2') && pendingAnchorRef.current) {
      const targetId = pendingAnchorRef.current;
      pendingAnchorRef.current = '';
      const frameId = window.requestAnimationFrame(() => {
        performScroll(targetId);
      });
      return () => window.cancelAnimationFrame(frameId);
    }
    return undefined;
  }, [pathname, performScroll]);

  const handleSelectService = useCallback(
    (serviceValue) => {
      if (serviceValue) {
        setSelectedService(serviceValue);
        setSelectionNonce((prev) => prev + 1);
      }
      scrollToSection('#estimate');
    },
    [scrollToSection]
  );

  const handleClearPreselect = useCallback(() => {
    setSelectedService('');
  }, []);

  const isOverlayHeader = route.view === 'home' && !isScrolled;
  const effectiveActiveSection = route.view === 'home' ? activeSection : '';

  return (
    <div ref={rootRef} className="opt2-root">
      {showIntroCurtain ? (
        <div
          className="opt2-intro-curtain"
          aria-hidden="true"
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) {
              setShowIntroCurtain(false);
            }
          }}
        >
          <div className="opt2-intro-curtain-stage">
            <img
              src="/option2/lumiasia-logo-dark.png"
              alt=""
              className="opt2-intro-curtain-logo"
              decoding="sync"
            />
            <span className="opt2-intro-curtain-sheen" aria-hidden="true" />
          </div>
        </div>
      ) : null}

      <Option2Header
        homePath={homePath}
        onNavigate={navigate}
        onScrollToSection={scrollToSection}
        isOverlay={isOverlayHeader}
        activeSection={effectiveActiveSection}
      />

      <main id="main-content">
        {route.view === 'home' ? (
          <>
            <HeroSection onScrollToSection={scrollToSection} />
            <ServicesSection onSelectService={handleSelectService} />
            <ConsultationBanner onScrollToSection={scrollToSection} />
            <ProcessSection />
            <FeatureBanner />
            <ProjectGallery onPlanLikeThis={handleSelectService} />
            <WhySection />
            <ReviewsSection />
            <FaqSection />
            <EstimateSection
              homePath={homePath}
              selectedService={selectedService}
              selectionNonce={selectionNonce}
              onClearPreselect={handleClearPreselect}
              onNavigate={navigate}
            />
          </>
        ) : null}

        {route.view === 'legal' ? (
          <LegalPage
            pageKey={route.pageKey}
            homePath={homePath}
            onNavigate={navigate}
            onScrollToSection={scrollToSection}
          />
        ) : null}

        {route.view === 'not-found' ? (
          <NotFoundPage homePath={homePath} onNavigate={navigate} />
        ) : null}
      </main>

      <Option2Footer
        homePath={homePath}
        onNavigate={navigate}
        onScrollToSection={scrollToSection}
      />
    </div>
  );
}
