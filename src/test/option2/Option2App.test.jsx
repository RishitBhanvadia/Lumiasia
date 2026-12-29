import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import Option2App from '../../option2/Option2App';
import EstimateSection from '../../option2/components/EstimateSection';
import {
  clearOption2Events,
  getOption2Events,
} from '../../option2/utils/analytics';

function renderAtPath(pathname = '/option-2') {
  window.history.pushState({}, '', pathname);
  return render(<Option2App />);
}

async function fillAndSubmitValidEstimate({ service } = {}) {
  fireEvent.change(screen.getByLabelText(/Full name/i), {
    target: { value: 'Siddharth Kapoor' },
  });
  fireEvent.change(screen.getByLabelText(/Email address/i), {
    target: { value: 'siddharth@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/Phone or WhatsApp/i), {
    target: { value: '+91 98201 44556' },
  });
  if (service) {
    fireEvent.change(screen.getByLabelText(/What are you planning\?/i), {
      target: { value: service },
    });
  }
  fireEvent.change(screen.getByLabelText(/Any notes or floor-plan details/i), {
    target: {
      value:
        'Full interior architecture and bespoke walnut woodwork for a 4,200 sq ft home.',
    },
  });
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: /Send an Inquiry/i }));
}

describe('Option 2 isolation, routing, interactions, and telemetry', () => {
  beforeEach(() => {
    clearOption2Events();
    document.body.className = '';
    document.body.style.overflow = '';
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.className = '';
    document.body.style.overflow = '';
  });

  describe('Primary routing, entry mounting, and lifecycle', () => {
    it('mounts Option2App directly in src/main.jsx and renders Option 2 cleanly at both / and /option-2', () => {
      const mainSource = readFileSync(resolve(__dirname, '../../main.jsx'), 'utf-8');
      expect(mainSource).toMatch(/import\s+Option2App\s+from\s+['"]\.\/option2\/Option2App(\.jsx)?['"]/);
      expect(mainSource).toContain('<Option2App />');
      expect(mainSource).not.toContain('isOption2Route');
      expect(mainSource).not.toMatch(/import\s+App\s+from\s+['"]\.\/App/);

      const { unmount: unmountRoot } = renderAtPath('/');
      expect(document.body).toHaveClass('opt2-body');
      expect(
        screen.getByRole('heading', { level: 1, name: /The details make a home\./i })
      ).toBeInTheDocument();
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
        `${window.location.origin}/`
      );

      fireEvent.click(screen.getByRole('link', { name: 'Privacy policy' }));
      expect(window.location.pathname).toBe('/privacy');
      expect(
        screen.getByRole('heading', { level: 1, name: 'Privacy Policy' })
      ).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Back to home/i }));
      expect(window.location.pathname).toBe('/');
      expect(
        screen.getByRole('heading', { level: 1, name: /The details make a home\./i })
      ).toBeInTheDocument();

      unmountRoot();

      const { unmount: unmountOpt2 } = renderAtPath('/option-2');
      expect(
        screen.getByRole('heading', { level: 1, name: /The details make a home\./i })
      ).toBeInTheDocument();
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
        `${window.location.origin}/option-2`
      );
      unmountOpt2();
    });

    it('uses the new Lumiasia logo and smooth continuous intro animation without a progress line', () => {
      const indexHtml = readFileSync(resolve(__dirname, '../../../index.html'), 'utf-8');
      expect(indexHtml).toContain('/option2/lumiasia-logo-dark.png');
      expect(indexHtml).not.toMatch(/content:\s*'LUMIASIA'/);
      expect(indexHtml).toContain('lumiaLogoFade');
      expect(indexHtml).not.toContain('opt2-loading-track');

      vi.useFakeTimers();
      try {
        const { container } = renderAtPath('/option-2');
        const curtain = container.querySelector('.opt2-intro-curtain');
        expect(curtain).not.toBeNull();
        expect(
          curtain.querySelector('img[src="/option2/lumiasia-logo-dark.png"]')
        ).toBeInTheDocument();
        expect(curtain.querySelector('.opt2-intro-curtain-sheen')).not.toBeNull();
        expect(curtain.querySelector('.opt2-intro-curtain-track')).toBeNull();

        act(() => {
          vi.advanceTimersByTime(1500);
        });
        expect(container.querySelector('.opt2-intro-curtain')).toBeNull();
      } finally {
        vi.useRealTimers();
      }
    });

    it('renders home view on /option-2, manages body.opt2-body lifecycle, and switches routes cleanly', async () => {
      const { unmount } = renderAtPath('/option-2');

      expect(document.body).toHaveClass('opt2-body');
      expect(
        screen.getByRole('heading', { level: 1, name: /The details make a home\./i })
      ).toBeInTheDocument();

      const header = document.querySelector('header.opt2-header');
      const brandBtn = within(header).getByRole('button', { name: /Lumiasia home/i });
      expect(brandBtn.querySelector('img[src="/option2/lumiasia-logo-dark.png"]')).toHaveAttribute(
        'alt',
        'Lumiasia'
      );
      expect(
        brandBtn.querySelector('img[src="/option2/lumiasia-logo-light.png"]')
      ).toBeInTheDocument();
      expect(
        within(header).queryByText(/Architecture & Custom Woodwork/i)
      ).not.toBeInTheDocument();
      const footer = document.querySelector('footer.opt2-footer');
      expect(
        footer.querySelector('img.opt2-footer-logo[src="/option2/lumiasia-logo-dark.png"]')
      ).toHaveAttribute('alt', 'Lumiasia');
      expect(within(footer).queryByText(/WhatsApp Studio/i)).not.toBeInTheDocument();
      expect(within(footer).queryByText(/\+91 93755 44199/)).not.toBeInTheDocument();
      expect(within(footer).getByText('Lumiasia Interiors · Rajkot')).toBeInTheDocument();
      expect(screen.getByText('Based in Rajkot')).toBeInTheDocument();

      // Navigate to Privacy via footer link
      fireEvent.click(screen.getByRole('link', { name: 'Privacy policy' }));
      expect(window.location.pathname).toBe('/option-2/privacy');
      expect(
        screen.getByRole('heading', { level: 1, name: 'Privacy Policy' })
      ).toBeInTheDocument();
      expect(screen.getByText('Information You Share')).toBeInTheDocument();

      // Navigate to Accessibility via footer link
      fireEvent.click(screen.getByRole('link', { name: 'Accessibility' }));
      expect(window.location.pathname).toBe('/option-2/accessibility');
      expect(
        screen.getByRole('heading', { level: 1, name: 'Accessibility Statement' })
      ).toBeInTheDocument();

      // Back to home button returns to /option-2
      fireEvent.click(screen.getByRole('button', { name: /Back to home/i }));
      expect(window.location.pathname).toBe('/option-2');
      expect(
        screen.getByRole('heading', { level: 1, name: /The details make a home\./i })
      ).toBeInTheDocument();

      // Dynamic canonical & footer copy-email action
      const canonical = document.querySelector('link[rel="canonical"]');
      expect(canonical).not.toBeNull();
      expect(canonical.getAttribute('href')).toMatch(/\/option-2$/);

      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: writeTextMock },
      });
      fireEvent.click(screen.getByRole('button', { name: /Copy enquirylumiasia@gmail\.com/i }));
      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledWith('enquirylumiasia@gmail.com');
        expect(
          screen.getByRole('button', { name: /Copy enquirylumiasia@gmail\.com/i })
        ).toHaveTextContent('Copied');
      });

      unmount();
      expect(document.body).not.toHaveClass('opt2-body');
      expect(document.querySelector('link[rel="canonical"]')).toBeNull();
    });

    it('renders 404 page on /option-2/nonexistent and handles popstate navigation', () => {
      renderAtPath('/option-2/nonexistent');

      expect(
        screen.getByRole('heading', { level: 1, name: /This studio page could not be found\./i })
      ).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Back to home/i }));
      expect(window.location.pathname).toBe('/option-2');
      expect(
        screen.getByRole('heading', { level: 1, name: /The details make a home\./i })
      ).toBeInTheDocument();

      window.history.pushState({}, '', '/option-2/privacy');
      fireEvent(window, new PopStateEvent('popstate'));
      expect(
        screen.getByRole('heading', { level: 1, name: 'Privacy Policy' })
      ).toBeInTheDocument();
    });

    it('scrolls to #estimate when clicking Get in touch on a legal page', () => {
      renderAtPath('/option-2/privacy');

      fireEvent.click(screen.getByRole('button', { name: /Get in touch/i }));
      expect(window.location.pathname).toBe('/option-2');
      expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    });
  });

  describe('Interactive Disciplines index -> preview switch, Plan CTA & success reset', () => {
    it('switches live preview on row click/hover without scrolling, pre-selects via Plan CTA, and resets success screen', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      });
      vi.stubGlobal('fetch', fetchMock);

      try {
        renderAtPath('/option-2');

        const servicesSection = document.getElementById('services');
        expect(within(servicesSection).queryByText(/Plan a home/i)).not.toBeInTheDocument();
        expect(within(servicesSection).queryByText(/Plan woodwork/i)).not.toBeInTheDocument();
        expect(within(servicesSection).queryByText(/Custom Woodwork/i)).not.toBeInTheDocument();
        expect(within(servicesSection).queryByText(/Kitchens & Dining/i)).not.toBeInTheDocument();

        const interiorRow = within(servicesSection).getByRole('button', {
          name: /Interior Design/i,
        });

        // Clicking a row switches the right-side preview card without jumping to #estimate
        fireEvent.click(interiorRow);
        expect(
          within(servicesSection).getByText(/Floor plans, lighting layouts, stone selection/i)
        ).toBeInTheDocument();
        expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();

        // Clicking the single Plan button on the preview panel pre-selects in #estimate and scrolls
        fireEvent.click(within(servicesSection).getByRole('button', { name: /^Plan$/i }));

        const serviceSelect = screen.getByLabelText(/What are you planning\?/i);
        expect(serviceSelect).toHaveValue('interior-architecture');
        expect(Element.prototype.scrollIntoView).toHaveBeenCalled();

        // Submit valid form -> reaches confirmation screen
        await fillAndSubmitValidEstimate();
        const successBanner = await screen.findByText(
          /Thank you — we got your note\.|Opening your email app with your inquiry\./i
        );
        expect(successBanner).toBeInTheDocument();
        expect(screen.getByText(/^LUM-2026-\d{4}$/)).toBeInTheDocument();

        // Select a different service row and click Plan -> resets success screen with new service selected
        const fullBuildRow = within(servicesSection).getByRole('button', {
          name: /Full Build/i,
        });
        fireEvent.click(fullBuildRow);
        fireEvent.click(within(servicesSection).getByRole('button', { name: /^Plan$/i }));

        await waitFor(() => {
          expect(
            screen.queryByText(
              /Thank you — we got your note\.|Opening your email app with your inquiry\./i
            )
          ).not.toBeInTheDocument();
        });
        expect(screen.getByLabelText(/What are you planning\?/i)).toHaveValue('turnkey-execution');
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });

  describe('Process 3 static steps & Feature material notes', () => {
    it('renders the 3 static studio phases without interactive gate tabs', () => {
      renderAtPath('/option-2');

      expect(screen.queryByRole('group', { name: /Switch space mood/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('tablist', { name: /Project timeline phases/i })).not.toBeInTheDocument();

      const processSection = document.getElementById('process');
      expect(within(processSection).getByText('Walk & Plan')).toBeInTheDocument();
      expect(within(processSection).getByText('Drawings & Samples')).toBeInTheDocument();
      expect(within(processSection).getByText('Build & Handover')).toBeInTheDocument();
    });

    it('renders 3 quiet material notes in FeatureBanner without the flat-lay composer', () => {
      renderAtPath('/option-2');

      expect(screen.queryByRole('button', { name: /Add palette to inquiry/i })).not.toBeInTheDocument();
      expect(screen.getByText('Natural Timber')).toBeInTheDocument();
      expect(screen.getByText('Honed Stone')).toBeInTheDocument();
      expect(screen.getByText('Brushed Metal')).toBeInTheDocument();
    });
  });

  describe('Calm 3-column Client Stories', () => {
    it('renders 3 homeowner stories side by side without interactive story tabs', () => {
      renderAtPath('/option-2');

      expect(screen.queryByRole('tablist', { name: /Select a client story/i })).not.toBeInTheDocument();
      const reviewsSection = document.getElementById('reviews');
      expect(reviewsSection.querySelectorAll('article.opt2-story-col')).toHaveLength(3);
    });
  });

  describe('Gallery filter pills, ProjectModal details, keyboard nav, and Plan CTA', () => {
    it('filters into 3 buckets, opens finished project modal with fullscreen zoom, handles Escape, and pre-selects via CTA', () => {
      renderAtPath('/option-2');

      const filterBar = screen.getByRole('group', { name: /Filter projects by service/i });
      const filterButtons = within(filterBar).getAllByRole('button');
      expect(filterButtons).toHaveLength(3);
      expect(filterButtons[0]).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getAllByRole('button', { name: /^View details for /i })).toHaveLength(4);

      const projectsSection = document.getElementById('projects');
      expect(projectsSection.querySelectorAll('article.opt2-project-card')).toHaveLength(4);
      expect(projectsSection.querySelectorAll('.opt2-project-card--half')).toHaveLength(4);

      // Filter to Homes (3 cards: Siddhi Gold, Silver Pearl & Downtown)
      const homesPill = within(filterBar).getByRole('button', { name: /Homes/i });
      fireEvent.click(homesPill);
      expect(homesPill).toHaveAttribute('aria-pressed', 'true');
      const homeCards = screen.getAllByRole('button', { name: /^View details for /i });
      expect(homeCards).toHaveLength(3);
      expect(homeCards[0].getAttribute('aria-label')).toMatch(/Siddhi Gold/i);
      expect(homeCards[1].getAttribute('aria-label')).toMatch(/Silver Pearl/i);
      expect(homeCards[2].getAttribute('aria-label')).toMatch(/Downtown/i);

      // Filter to Interiors & Kitchens (1 card: Karnavati Heights)
      const interiorsPill = within(filterBar).getByRole('button', {
        name: /Interiors & Kitchens/i,
      });
      fireEvent.click(interiorsPill);
      expect(interiorsPill).toHaveAttribute('aria-pressed', 'true');

      const filteredCards = screen.getAllByRole('button', { name: /^View details for /i });
      expect(filteredCards).toHaveLength(1);

      // Open Karnavati Heights project modal
      const openerButton = filteredCards[0];
      const firstTitle = openerButton
        .getAttribute('aria-label')
        .replace(/^View details for /i, '');
      expect(firstTitle).toBe('Karnavati Heights');
      openerButton.focus();
      fireEvent.click(openerButton);

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
      expect(within(dialog).getByText('1 / 1')).toBeInTheDocument();
      expect(within(dialog).getByRole('heading', { name: firstTitle })).toBeInTheDocument();
      expect(within(dialog).queryByRole('slider')).not.toBeInTheDocument();
      expect(within(dialog).queryByText('The Challenge')).not.toBeInTheDocument();
      expect(within(dialog).queryByRole('button', { name: 'Drawing' })).not.toBeInTheDocument();

      const modalImg = dialog.querySelector('img.opt2-dialog-img');
      expect(modalImg.getAttribute('src')).toBe(
        '/option2/projects/karnavati-heights/01-dining-stretch-ceiling.png'
      );
      expect(within(dialog).getByText('1 / 16')).toBeInTheDocument();

      // Step through multi-photo gallery via button, keyboard, and thumbnail
      fireEvent.click(within(dialog).getByRole('button', { name: 'Next photo' }));
      expect(within(dialog).getByText('2 / 16')).toBeInTheDocument();
      expect(modalImg.getAttribute('src')).toBe(
        '/option2/projects/karnavati-heights/02-dining-ceiling-view.png'
      );

      fireEvent.keyDown(window, { key: 'ArrowLeft' });
      expect(within(dialog).getByText('1 / 16')).toBeInTheDocument();

      fireEvent.click(within(dialog).getByRole('button', { name: 'View photo 4 of 16' }));
      expect(within(dialog).getByText('4 / 16')).toBeInTheDocument();
      expect(modalImg.getAttribute('src')).toBe(
        '/option2/projects/karnavati-heights/04-kitchen-appliances-cabinetry.png'
      );

      // Enlarge to full screen, zoom in, navigate photos, then Escape back to modal
      const fullscreenTrigger = within(dialog).getByRole('button', {
        name: /Enlarge image to full screen/i,
      });
      fireEvent.click(fullscreenTrigger);

      const lightbox = screen.getByRole('dialog', {
        name: /Karnavati Heights full screen image viewer/i,
      });
      expect(lightbox).toBeInTheDocument();
      const lightboxImg = lightbox.querySelector('img.opt2-lightbox-img');
      expect(lightboxImg.getAttribute('src')).toBe(
        '/option2/projects/karnavati-heights/04-kitchen-appliances-cabinetry.png'
      );

      const zoomBtn = within(lightbox).getByRole('button', { name: /Zoom in/i });
      fireEvent.click(zoomBtn);
      expect(within(lightbox).getByRole('button', { name: /Reset zoom/i })).toHaveAttribute(
        'aria-pressed',
        'true'
      );
      expect(lightboxImg).toHaveClass('opt2-lightbox-img--zoomed');

      fireEvent.click(
        within(lightbox).getByRole('button', { name: /Next full screen photo/i })
      );
      expect(lightboxImg.getAttribute('src')).toBe(
        '/option2/projects/karnavati-heights/05-kitchen-tall-units.png'
      );
      expect(lightboxImg).not.toHaveClass('opt2-lightbox-img--zoomed');

      // Escape closes fullscreen first, keeping project modal open
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(
        screen.queryByRole('dialog', { name: /Karnavati Heights full screen image viewer/i })
      ).not.toBeInTheDocument();
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      fireEvent.keyDown(window, { key: 'Escape' });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(document.activeElement).toBe(openerButton);

      // Re-open and click 'Plan something like this'
      fireEvent.click(openerButton);
      const activeDialog = screen.getByRole('dialog');
      fireEvent.click(
        within(activeDialog).getByRole('button', { name: /Plan something like this/i })
      );

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByLabelText(/What are you planning\?/i)).toHaveValue(
        'interior-architecture'
      );
    });

    it('auto-advances all project card slideshows simultaneously and pauses on hover', () => {
      vi.useFakeTimers();
      try {
        renderAtPath('/option-2');

        const projectsSection = document.getElementById('projects');
        const badgesBefore = projectsSection.querySelectorAll('.opt2-project-slide-badge');
        expect(badgesBefore).toHaveLength(4);
        expect(badgesBefore[0]).toHaveTextContent('01 / 16');
        expect(badgesBefore[1]).toHaveTextContent('01 / 17');
        expect(badgesBefore[2]).toHaveTextContent('01 / 10');
        expect(badgesBefore[3]).toHaveTextContent('01 / 07');

        const firstCardImg = projectsSection
          .querySelectorAll('.opt2-project-media')[0]
          .querySelector('img.opt2-project-img');
        expect(firstCardImg.getAttribute('src')).toBe(
          '/option2/projects/karnavati-heights/01-dining-stretch-ceiling.png'
        );

        // After 3800ms: ALL 4 project cards advance simultaneously to photo 02
        act(() => {
          vi.advanceTimersByTime(3850);
        });
        const badgesMid = projectsSection.querySelectorAll('.opt2-project-slide-badge');
        expect(badgesMid[0]).toHaveTextContent('02 / 16');
        expect(badgesMid[1]).toHaveTextContent('02 / 17');
        expect(badgesMid[2]).toHaveTextContent('02 / 10');
        expect(badgesMid[3]).toHaveTextContent('02 / 07');

        const updatedCardImg = projectsSection
          .querySelectorAll('.opt2-project-media')[0]
          .querySelector('img.opt2-project-img--entering');
        expect(updatedCardImg).not.toBeNull();
        expect(updatedCardImg.getAttribute('src')).toBe(
          '/option2/projects/karnavati-heights/02-dining-ceiling-view.png'
        );

        // Pause gallery on hover -> no cards advance while hovered
        const galleryGrid = projectsSection.querySelector('.opt2-projects-grid');
        fireEvent.mouseEnter(galleryGrid);
        act(() => {
          vi.advanceTimersByTime(3850);
        });
        const badgesAfterHover = projectsSection.querySelectorAll('.opt2-project-slide-badge');
        expect(badgesAfterHover[0]).toHaveTextContent('02 / 16');
        expect(badgesAfterHover[1]).toHaveTextContent('02 / 17');
        expect(badgesAfterHover[2]).toHaveTextContent('02 / 10');
        expect(badgesAfterHover[3]).toHaveTextContent('02 / 07');
      } finally {
        vi.useRealTimers();
      }
    });

    it('gates gallery slideshow and next-slide preloading via IntersectionObserver until #projects enters viewport', () => {
      vi.useFakeTimers();
      const observerCallbacks = [];
      class MockIntersectionObserver {
        constructor(callback) {
          observerCallbacks.push(callback);
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      }
      const imageSrcs = [];
      class MockImage {
        set src(value) {
          imageSrcs.push(value);
        }
      }
      vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
      vi.stubGlobal('Image', MockImage);

      try {
        renderAtPath('/');
        const projectsSection = document.getElementById('projects');

        // Offscreen initially -> no slideshow advance and no next-slide preloading
        act(() => {
          vi.advanceTimersByTime(3850);
        });
        expect(projectsSection.querySelectorAll('.opt2-project-slide-badge')[0]).toHaveTextContent(
          '01 / 16'
        );
        expect(imageSrcs).toHaveLength(0);

        // Simulate #projects approaching viewport -> preloads next slide and runs slideshow
        act(() => {
          observerCallbacks.forEach((cb) =>
            cb([{ target: projectsSection, isIntersecting: true }])
          );
        });
        expect(imageSrcs.length).toBeGreaterThan(0);

        act(() => {
          vi.advanceTimersByTime(3850);
        });
        expect(projectsSection.querySelectorAll('.opt2-project-slide-badge')[0]).toHaveTextContent(
          '02 / 16'
        );
      } finally {
        vi.unstubAllGlobals();
        vi.useRealTimers();
      }
    });
  });

  describe('FAQ <details> toggle, Why drawer & Mobile menu drawer toggle', () => {
    it('toggles FAQ <details> items, opens Leadership drawer, and toggles mobile menu', () => {
      const { container } = renderAtPath('/option-2');
      const detailsList = container.querySelectorAll('details.opt2-faq-item');
      expect(detailsList).toHaveLength(5);

      const firstDetails = detailsList[0];
      firstDetails.open = true;
      fireEvent(firstDetails, new Event('toggle'));

      const faqEvents = getOption2Events().filter((e) => e.eventName === 'option2_faq_toggle');
      expect(faqEvents.length).toBeGreaterThanOrEqual(1);
      expect(faqEvents.at(-1).payload).toMatchObject({
        faqId: 'faq-scope',
        open: true,
      });

      // Static real project image caption & 4 value rows in Why Us without collapsible credentials drawer
      expect(
        screen.getByText('Backlit veneer feature frame and cove lighting · Karnavati Heights, Rajkot.')
      ).toBeInTheDocument();
      expect(screen.queryByText(/Our Own Woodshop/i)).not.toBeInTheDocument();
      expect(document.getElementById('why-us').querySelectorAll('.opt2-why-value-row')).toHaveLength(
        4
      );
      expect(screen.queryByText(/Studio leadership & registration/i)).not.toBeInTheDocument();

      // Mobile drawer opens, locks body scroll, closes on backdrop click & link click
      const toggleBtn = screen.getByRole('button', { name: /Open navigation menu/i });
      const drawer = document.getElementById('mobile-navigation');
      fireEvent.click(toggleBtn);
      expect(drawer).toHaveAttribute('data-open', 'true');
      expect(document.body.style.overflow).toBe('hidden');
      const backdrop = container.querySelector('.opt2-mobile-backdrop');
      expect(backdrop).not.toBeNull();
      fireEvent.click(backdrop);
      expect(drawer).toHaveAttribute('data-open', 'false');
      expect(document.body.style.overflow).toBe('');

      fireEvent.click(toggleBtn);
      fireEvent.click(within(drawer).getByRole('link', { name: 'Projects' }));
      expect(drawer).toHaveAttribute('data-open', 'false');
      expect(document.body.style.overflow).toBe('');

      // Mobile-friendly input modes & autocomplete attributes
      expect(screen.getByLabelText(/Full name/i)).toHaveAttribute('autocomplete', 'name');
      expect(screen.getByLabelText(/Email address/i)).toHaveAttribute('inputmode', 'email');
      expect(screen.getByLabelText(/Phone or WhatsApp/i)).toHaveAttribute('inputmode', 'tel');
    });
  });

  describe('Estimate form validation, chips, honeypot, and submission', () => {
    it('shows accessible validation errors for empty, invalid email, missing phone, and missing consent', async () => {
      renderAtPath('/option-2');

      const sendInquiryBtn = screen.getByRole('button', { name: /Send an Inquiry/i });
      const sendWhatsAppBtn = screen.getByRole('button', { name: /Send on WhatsApp/i });
      expect(sendInquiryBtn).toHaveAttribute('data-ready', 'false');
      expect(sendWhatsAppBtn).toHaveAttribute('data-ready', 'false');

      fireEvent.click(sendInquiryBtn);

      expect(
        await screen.findByText(/Please enter your full name \(at least 2 characters\)\./i)
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/Full name/i)).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByLabelText(/Email address/i)).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByLabelText(/Phone or WhatsApp/i)).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByLabelText(/What are you planning\?/i)).toHaveAttribute(
        'aria-invalid',
        'true'
      );
      expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');

      fireEvent.change(screen.getByLabelText(/Full name/i), {
        target: { value: 'Aarav Mehta' },
      });
      fireEvent.change(screen.getByLabelText(/Email address/i), {
        target: { value: 'bad-email' },
      });
      fireEvent.change(screen.getByLabelText(/Any notes or floor-plan details/i), {
        target: { value: 'x'.repeat(4001) },
      });
      fireEvent.click(sendInquiryBtn);

      expect(
        await screen.findByText(/Please enter a valid email address/i)
      ).toBeInTheDocument();
      expect(screen.getByText(/under 4000 characters/i)).toBeInTheDocument();
    });

    it('blocks WhatsApp sending when required fields are missing and opens structured wa.me URL when valid', async () => {
      const openMock = vi.fn();
      vi.stubGlobal('open', openMock);
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      });
      vi.stubGlobal('fetch', fetchMock);

      try {
        render(<EstimateSection whatsappNumber="+91 98201 44556" web3formsKey="" />);

        // Empty click -> validation runs, window.open is NOT called
        fireEvent.click(screen.getByRole('button', { name: /Send on WhatsApp/i }));
        expect(
          await screen.findByText(/Please enter your full name/i)
        ).toBeInTheDocument();
        expect(openMock).not.toHaveBeenCalled();

        // Fill all required fields + brief
        fireEvent.change(screen.getByLabelText(/Full name/i), {
          target: { value: 'Siddharth Kapoor' },
        });
        fireEvent.change(screen.getByLabelText(/Email address/i), {
          target: { value: 'siddharth@example.com' },
        });
        fireEvent.change(screen.getByLabelText(/Phone or WhatsApp/i), {
          target: { value: '+91 98201 44556' },
        });
        fireEvent.change(screen.getByLabelText(/What are you planning\?/i), {
          target: { value: 'interior-architecture' },
        });
        fireEvent.change(screen.getByLabelText(/Any notes or floor-plan details/i), {
          target: { value: '3BHK residence in Rajkot' },
        });
        fireEvent.click(screen.getByRole('checkbox'));

        const waButton = screen.getByRole('button', { name: /Send on WhatsApp/i });
        expect(waButton).toHaveAttribute('data-ready', 'true');
        fireEvent.click(waButton);

        expect(openMock).toHaveBeenCalledTimes(1);
        const [waUrl, target, features] = openMock.mock.calls[0];
        expect(target).toBe('_blank');
        expect(features).toBe('noopener,noreferrer');
        expect(waUrl).toMatch(/^https:\/\/wa\.me\/919820144556\?text=/);

        const decodedMessage = decodeURIComponent(waUrl.split('?text=')[1]);
        expect(decodedMessage).toContain('Name: Siddharth Kapoor');
        expect(decodedMessage).toContain('Email: siddharth@example.com');
        expect(decodedMessage).toContain('Phone / WhatsApp: +91 98201 44556');
        expect(decodedMessage).toContain('Project Scope: Interior Design (Full Home)');
        expect(decodedMessage).toContain('Notes: 3BHK residence in Rajkot');
        expect(decodedMessage).toMatch(/Reference: LUM-\d{4}-\d{4}/);

        expect(
          await screen.findByText(/Opening WhatsApp with your inquiry\./i)
        ).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /Open WhatsApp again/i })).toHaveAttribute(
          'href',
          waUrl
        );
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it('shows formatted WhatsApp message preview when studio number is unconfigured', async () => {
      render(<EstimateSection whatsappNumber="" />);

      fireEvent.change(screen.getByLabelText(/Full name/i), {
        target: { value: 'Meera Shah' },
      });
      fireEvent.change(screen.getByLabelText(/Email address/i), {
        target: { value: 'meera@example.com' },
      });
      fireEvent.change(screen.getByLabelText(/Phone or WhatsApp/i), {
        target: { value: '+91 99000 11223' },
      });
      fireEvent.change(screen.getByLabelText(/What are you planning\?/i), {
        target: { value: 'kitchen-dining' },
      });
      fireEvent.click(screen.getByRole('checkbox'));

      fireEvent.click(screen.getByRole('button', { name: /Send on WhatsApp/i }));

      expect(
        await screen.findByText(/Studio WhatsApp number is not configured yet\./i)
      ).toBeInTheDocument();
      expect(screen.getByText(/Name: Meera Shah/)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Copy formatted message/i })).toBeInTheDocument();
    });

    it('blocks submission when honeypot input is populated', async () => {
      const { container } = renderAtPath('/option-2');

      const honeypotInput = container.querySelector('#opt2-website');
      fireEvent.change(honeypotInput, { target: { value: 'https://bot.spam' } });

      await fillAndSubmitValidEstimate({ service: 'architectural-design' });

      expect(
        await screen.findByText(/Unable to process this submission/i)
      ).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Send an Inquiry/i })).not.toBeDisabled();
      });
      expect(screen.queryByText(/Thank you — we got your note\./i)).not.toBeInTheDocument();
    });

    it('submits valid 5-field briefing, opens mailto draft with structured details, and returns LUM-2026-* reference', async () => {
      const openMailtoMock = vi.fn();
      render(
        <EstimateSection
          toEmail="studio@lumiasia.in"
          web3formsKey=""
          onOpenMailto={openMailtoMock}
        />
      );

      expect(screen.queryByLabelText(/City \/ neighborhood/i)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'New Apartment Handover' })).not.toBeInTheDocument();

      await fillAndSubmitValidEstimate({ service: 'turnkey-execution' });

      expect(
        await screen.findByText(/Opening your email app with your inquiry\./i)
      ).toBeInTheDocument();
      const refElement = screen.getByText(/^LUM-2026-\d{4}$/);
      expect(refElement).toBeInTheDocument();

      expect(openMailtoMock).toHaveBeenCalledTimes(1);
      const draftedMailto = openMailtoMock.mock.calls[0][0];
      expect(draftedMailto).toMatch(/^mailto:studio@lumiasia\.in\?subject=/);
      const decodedMailto = decodeURIComponent(draftedMailto);
      expect(decodedMailto).toContain('Name: Siddharth Kapoor');
      expect(decodedMailto).toContain('Email: siddharth@example.com');
      expect(decodedMailto).toContain('Phone / WhatsApp: +91 98201 44556');
      expect(decodedMailto).toContain('Project Scope: Full Build (Design + Execution)');

      expect(screen.getByRole('link', { name: /Open email draft again/i })).toHaveAttribute(
        'href',
        draftedMailto
      );

      const submitEvents = getOption2Events().filter(
        (e) => e.eventName === 'option2_estimate_submit'
      );
      expect(submitEvents).toHaveLength(1);
      expect(submitEvents[0].payload).toMatchObject({
        service: 'turnkey-execution',
        referenceNumber: refElement.textContent,
      });
    });

    it('submits via Web3Forms without opening mailto when web3formsKey is set, and logs background copy on WhatsApp click', async () => {
      const openMailtoMock = vi.fn();
      const openMock = vi.fn();
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      });
      vi.stubGlobal('open', openMock);
      vi.stubGlobal('fetch', fetchMock);

      try {
        render(
          <EstimateSection
            toEmail="studio@lumiasia.in"
            whatsappNumber="+91 93755 44199"
            web3formsKey="test-web3forms-key"
            onOpenMailto={openMailtoMock}
          />
        );

        await fillAndSubmitValidEstimate({ service: 'interior-architecture' });

        expect(
          await screen.findByText(/Thank you — we got your note\./i)
        ).toBeInTheDocument();
        expect(openMailtoMock).not.toHaveBeenCalled();
        expect(screen.queryByRole('link', { name: /Open email draft again/i })).not.toBeInTheDocument();

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith(
          'https://api.web3forms.com/submit',
          expect.objectContaining({
            method: 'POST',
            keepalive: false,
          })
        );
        const emailBody = JSON.parse(fetchMock.mock.calls[0][1].body);
        expect(emailBody).toMatchObject({
          access_key: 'test-web3forms-key',
          replyto: 'siddharth@example.com',
          name: 'Siddharth Kapoor',
          email: 'siddharth@example.com',
          phone: '+91 98201 44556',
          service: 'Interior Design (Full Home)',
          channel: 'email',
        });

        // Reset and verify WhatsApp click opens wa.me synchronously AND sends background Web3Forms copy
        fireEvent.click(screen.getByRole('button', { name: /Send another note/i }));
        fireEvent.change(screen.getByLabelText(/Full name/i), {
          target: { value: 'Siddharth Kapoor' },
        });
        fireEvent.change(screen.getByLabelText(/Email address/i), {
          target: { value: 'siddharth@example.com' },
        });
        fireEvent.change(screen.getByLabelText(/Phone or WhatsApp/i), {
          target: { value: '+91 98201 44556' },
        });
        fireEvent.change(screen.getByLabelText(/What are you planning\?/i), {
          target: { value: 'interior-architecture' },
        });
        fireEvent.click(screen.getByRole('checkbox'));
        fireEvent.click(screen.getByRole('button', { name: /Send on WhatsApp/i }));

        expect(openMock).toHaveBeenCalledTimes(1);
        expect(openMock.mock.calls[0][0]).toMatch(/^https:\/\/wa\.me\/919375544199\?text=/);

        await waitFor(() => {
          expect(fetchMock).toHaveBeenCalledTimes(2);
        });
        expect(fetchMock.mock.calls[1][1]).toMatchObject({
          method: 'POST',
          keepalive: true,
        });
        const waBody = JSON.parse(fetchMock.mock.calls[1][1].body);
        expect(waBody).toMatchObject({
          access_key: 'test-web3forms-key',
          channel: 'whatsapp',
          name: 'Siddharth Kapoor',
          email: 'siddharth@example.com',
        });
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });

  describe('Analytics telemetry events', () => {
    it('records CTA, filter, modal, and submit telemetry events', async () => {
      const dispatched = [];
      const listener = (event) => dispatched.push(event.detail);
      window.addEventListener('lumiasia:option2-analytics', listener);
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      });
      vi.stubGlobal('fetch', fetchMock);

      try {
        renderAtPath('/option-2');

        const heroSection = document.querySelector('.opt2-hero');
        fireEvent.click(within(heroSection).getByRole('button', { name: /Get quotation/i }));

        const filterBar = screen.getByRole('group', { name: /Filter projects by service/i });
        fireEvent.click(
          within(filterBar).getByRole('button', { name: /Interiors & Kitchens/i })
        );

        fireEvent.click(screen.getAllByRole('button', { name: /^View details for /i })[0]);
        const dialog = screen.getByRole('dialog');
        fireEvent.click(within(dialog).getByRole('button', { name: /Plan something like this/i }));

        await fillAndSubmitValidEstimate();
        await screen.findByText(
          /Thank you — we got your note\.|Opening your email app with your inquiry\./i
        );

        const eventNames = getOption2Events().map((e) => e.eventName);
        expect(eventNames).toContain('option2_page_view');
        expect(eventNames).toContain('option2_cta_click');
        expect(eventNames).toContain('option2_gallery_filter');
        expect(eventNames).toContain('option2_project_open');
        expect(eventNames).toContain('option2_project_plan_cta');
        expect(eventNames).toContain('option2_estimate_submit');

        expect(dispatched.length).toBe(getOption2Events().length);
      } finally {
        vi.unstubAllGlobals();
        window.removeEventListener('lumiasia:option2-analytics', listener);
      }
    });
  });

  describe('EditorialTitle italic serif accents', () => {
    it('renders <em class="opt2-title-serif"> accents without altering accessible heading text', () => {
      const { container } = renderAtPath('/option-2');

      const italicAccents = container.querySelectorAll('em.opt2-title-serif');
      expect(italicAccents).toHaveLength(10);

      expect(
        screen.getByRole('heading', { level: 1, name: 'The details make a home.' })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { level: 2, name: 'Three things we do under one roof.' })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { level: 2, name: 'Homes built for quiet, everyday living.' })
      ).toBeInTheDocument();

      const heroAccent = container.querySelector('h1 em.opt2-title-serif');
      expect(heroAccent).not.toBeNull();
      expect(heroAccent).toHaveTextContent('make a home.');

      italicAccents.forEach((accent) => {
        const heading = accent.closest('h1, h2');
        expect(heading).not.toBeNull();
        expect(
          screen.getByRole('heading', { name: heading.textContent })
        ).toBe(heading);
      });
    });
  });
});
