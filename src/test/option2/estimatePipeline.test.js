import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { existsSync } from 'fs';
import { resolve } from 'path';
import {
  validateEstimateForm,
  submitEstimateRequest,
  normalizeWhatsAppNumber,
  formatWhatsAppInquiryMessage,
  buildWhatsAppInquiryUrl,
  buildMailtoInquiryUrl,
} from '../../option2/utils/estimatePipeline';
import {
  OPTION2_CONSULTATION,
  OPTION2_FEATURE_BANNER,
  OPTION2_HERO,
  OPTION2_PROJECTS,
  OPTION2_WHY,
} from '../../option2/data/lumiasiaOption2Data';

const VALID_PAYLOAD = {
  name: 'Siddharth Kapoor',
  email: 'siddharth@example.com',
  phone: '+91 98201 44556',
  service: 'interior-architecture',
  brief: 'Full interior architecture and bespoke walnut millwork for a 4,200 sq ft residence.',
  consent: true,
  website: '',
};

describe('estimatePipeline validation & submission', () => {
  beforeEach(() => {
    // Ensure fresh valid payload per test
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('requires name, email, phone, service, and consent on empty submission (brief is optional)', () => {
    const result = validateEstimateForm({});
    expect(result.isValid).toBe(false);
    expect(result.errors).toMatchObject({
      name: expect.stringMatching(/full name/i),
      email: expect.stringMatching(/email address/i),
      phone: expect.stringMatching(/phone or WhatsApp/i),
      service: expect.stringMatching(/select the service/i),
      consent: expect.stringMatching(/privacy policy consent/i),
    });
    expect(result.errors.brief).toBeUndefined();
  });

  it('validates name minimum length and email format', () => {
    const result = validateEstimateForm({
      ...VALID_PAYLOAD,
      name: 'A',
      email: 'invalid-email',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.name).toMatch(/at least 2 characters/i);
    expect(result.errors.email).toMatch(/valid email address/i);
  });

  it('requires phone and validates minimum digit count', () => {
    const withoutPhone = validateEstimateForm({ ...VALID_PAYLOAD, phone: '' });
    expect(withoutPhone.isValid).toBe(false);
    expect(withoutPhone.errors.phone).toMatch(/phone or WhatsApp/i);

    const invalidPhone = validateEstimateForm({ ...VALID_PAYLOAD, phone: '123' });
    expect(invalidPhone.isValid).toBe(false);
    expect(invalidPhone.errors.phone).toMatch(/valid phone or WhatsApp/i);

    const validPhone = validateEstimateForm({ ...VALID_PAYLOAD, phone: '+91 98201 44556' });
    expect(validPhone.isValid).toBe(true);
  });

  it('allows concise or empty brief while enforcing max 4,000-character limit', () => {
    const concise = validateEstimateForm({
      ...VALID_PAYLOAD,
      brief: '   <script>4,200 sq ft Worli   ',
    });
    expect(concise.isValid).toBe(true);

    const tooLong = validateEstimateForm({
      ...VALID_PAYLOAD,
      brief: 'a'.repeat(4001),
    });
    expect(tooLong.isValid).toBe(false);
    expect(tooLong.errors.brief).toMatch(/4000 characters/i);
  });

  it('blocks submissions when the honeypot field is filled', async () => {
    const byWebsite = await submitEstimateRequest({
      ...VALID_PAYLOAD,
      website: 'https://spam-bot.example',
    });
    expect(byWebsite).toEqual({ ok: false, blockedByHoneypot: true });

    const byHoneypot = await submitEstimateRequest({
      ...VALID_PAYLOAD,
      website: undefined,
      honeypot: 'bot-entry',
    });
    expect(byHoneypot).toEqual({ ok: false, blockedByHoneypot: true });
  });

  it('returns validation errors without generating a reference number for invalid input', async () => {
    const result = await submitEstimateRequest({
      ...VALID_PAYLOAD,
      consent: false,
      email: 'bad-email',
    });
    expect(result.ok).toBe(false);
    expect(result.errors).toHaveProperty('consent');
    expect(result.errors).toHaveProperty('email');
    expect(result.referenceNumber).toBeUndefined();
  });

  it('returns LUM-2026-* reference number and ISO timestamp for valid local submissions', async () => {
    const result = await submitEstimateRequest(VALID_PAYLOAD, {
      endpoint: '',
      web3formsKey: '',
    });
    expect(result.ok).toBe(true);
    expect(result.delivered).toBe('local');
    expect(result.referenceNumber).toMatch(/^LUM-\d{4}-\d{4}$/);
    expect(Number.isNaN(Date.parse(result.submittedAt))).toBe(false);
  });

  it('posts JSON to configured remote endpoint and handles failure cleanly', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const okRes = await submitEstimateRequest(VALID_PAYLOAD, {
      endpoint: 'https://formspree.io/f/test',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(okRes.ok).toBe(true);
    expect(okRes.delivered).toBe('remote');

    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 });
    const failRes = await submitEstimateRequest(VALID_PAYLOAD, {
      endpoint: 'https://formspree.io/f/test',
    });
    expect(failRes.ok).toBe(false);
    expect(failRes.submitError).toMatch(/Unable to send right now/i);
  });

  it('posts formatted payload to Web3Forms when web3formsKey is configured', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const okRes = await submitEstimateRequest(VALID_PAYLOAD, {
      endpoint: '',
      web3formsKey: 'test-web3forms-key',
    });

    expect(okRes.ok).toBe(true);
    expect(okRes.delivered).toBe('remote');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.web3forms.com/submit',
      expect.objectContaining({
        method: 'POST',
        keepalive: false,
      })
    );
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({
      access_key: 'test-web3forms-key',
      replyto: 'siddharth@example.com',
      name: 'Siddharth Kapoor',
      email: 'siddharth@example.com',
      phone: '+91 98201 44556',
      service: 'Interior Design (Full Home)',
    });

    await submitEstimateRequest(VALID_PAYLOAD, {
      endpoint: '',
      web3formsKey: 'test-web3forms-key',
      channel: 'whatsapp',
    });
    expect(fetchMock).toHaveBeenLastCalledWith(
      'https://api.web3forms.com/submit',
      expect.objectContaining({
        method: 'POST',
        keepalive: true,
      })
    );
  });

  it('normalizes WhatsApp numbers, formats structured messages, and builds wa.me URLs', () => {
    expect(normalizeWhatsAppNumber('+91 98201-44556')).toBe('919820144556');
    expect(normalizeWhatsAppNumber('https://wa.me/919820144556')).toBe('919820144556');
    expect(normalizeWhatsAppNumber('https://wa.me/919375544199?text=Ref%20123')).toBe('919375544199');
    expect(normalizeWhatsAppNumber('123')).toBe('');

    const waPayload = {
      ...VALID_PAYLOAD,
      brief: 'Looking for <kitchen> and wardrobes in Rajkot.',
    };
    const message = formatWhatsAppInquiryMessage(waPayload, {
      referenceNumber: 'LUM-2026-4242',
      serviceLabel: 'Interior Design (Full Home)',
      pageUrl: 'https://lumiasia.in/option-2',
    });

    expect(message).toContain('Reference: LUM-2026-4242');
    expect(message).toContain('Name: Siddharth Kapoor');
    expect(message).toContain('Email: siddharth@example.com');
    expect(message).toContain('Phone / WhatsApp: +91 98201 44556');
    expect(message).toContain('Project Scope: Interior Design (Full Home)');
    expect(message).toContain('Notes: Looking for kitchen and wardrobes in Rajkot.');
    expect(message).toContain('Page: https://lumiasia.in/option-2');
    expect(message).not.toContain('<');

    const url = buildWhatsAppInquiryUrl(waPayload, {
      whatsappNumber: '+91 98201 44556',
      referenceNumber: 'LUM-2026-4242',
      serviceLabel: 'Interior Design (Full Home)',
      pageUrl: 'https://lumiasia.in/option-2',
    });
    expect(url).toMatch(/^https:\/\/wa\.me\/919820144556\?text=/);
    const decodedText = decodeURIComponent(url.split('?text=')[1]);
    expect(decodedText).toBe(message);

    expect(
      buildWhatsAppInquiryUrl(VALID_PAYLOAD, { whatsappNumber: '' })
    ).toBeNull();

    const mailto = buildMailtoInquiryUrl(VALID_PAYLOAD, {
      toEmail: 'hello@lumiasia.in',
      referenceNumber: 'LUM-2026-4242',
      serviceLabel: 'Interior Design (Full Home)',
    });
    expect(mailto).toMatch(/^mailto:hello@lumiasia\.in\?subject=/);
    expect(decodeURIComponent(mailto)).toContain('LUM-2026-4242');
    expect(decodeURIComponent(mailto)).toContain('siddharth@example.com');
  });
});

describe('Option 2 public asset integrity on disk', () => {
  it('verifies all Option 2 bespoke and logo images exist in public/option2/', () => {
    const imagePaths = [
      OPTION2_HERO.image,
      OPTION2_CONSULTATION.image,
      OPTION2_FEATURE_BANNER.image,
      OPTION2_WHY.image,
      '/option2/lumiasia-logo-dark.png',
      '/option2/lumiasia-logo-light.png',
    ];

    expect(imagePaths).toHaveLength(6);
    for (const relPath of imagePaths) {
      expect(relPath.startsWith('/option2/')).toBe(true);
      const diskPath = resolve(__dirname, '../../../public', relPath.slice(1));
      expect(existsSync(diskPath), `Missing Option 2 image: ${diskPath}`).toBe(true);
    }
  });

  it('verifies all Option 2 gallery images exist in public/', () => {
    expect(OPTION2_PROJECTS.length).toBeGreaterThan(0);
    for (const project of OPTION2_PROJECTS) {
      expect(project.image.startsWith('/option2/projects/')).toBe(true);
      const diskPath = resolve(__dirname, '../../../public', project.image.slice(1));
      expect(existsSync(diskPath), `Missing project image: ${diskPath}`).toBe(true);

      if (Array.isArray(project.gallery)) {
        expect(project.gallery.length).toBeGreaterThan(0);
        for (const item of project.gallery) {
          expect(item.src.startsWith('/option2/projects/')).toBe(true);
          const itemPath = resolve(__dirname, '../../../public', item.src.slice(1));
          expect(existsSync(itemPath), `Missing gallery image: ${itemPath}`).toBe(true);
        }
      }
    }
  });
});
