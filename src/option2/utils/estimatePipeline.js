/**
 * Client-side validation, structured WhatsApp message formatting,
 * and email submission pipeline for the Option 2 inquiry form.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[+\d\s().-]{7,20}$/;
const BRIEF_MAX_LENGTH = 4000;
const WHATSAPP_BRIEF_MAX_LENGTH = 1500;
export const DEFAULT_STUDIO_WHATSAPP = '919375544199';
export const DEFAULT_STUDIO_EMAIL = 'enquirylumiasia@gmail.com';

const SERVICE_LABELS = {
  'architectural-design': 'Home Architecture (New Villa / House)',
  'interior-architecture': 'Interior Design (Full Home)',
  'bespoke-millwork': 'Custom Woodwork (Doors, Closets & Panels)',
  'kitchen-dining': 'Kitchens & Dining',
  'turnkey-execution': 'Full Build (Design + Execution)',
};

export const sanitizeText = (value) => {
  if (typeof value !== 'string') return '';
  return Array.from(value)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return (code >= 32 || code === 9 || code === 10 || code === 13) && code !== 127;
    })
    .join('')
    .replace(/[<>]/g, '')
    .trim();
};

function resolveServiceLabel(serviceValue, explicitLabel) {
  const cleanExplicit = sanitizeText(explicitLabel);
  if (cleanExplicit) return cleanExplicit;
  const cleanKey = sanitizeText(serviceValue);
  return SERVICE_LABELS[cleanKey] || cleanKey;
}

/**
 * Normalize a phone number or wa.me URL into digits-only E.164 format (7–15 digits).
 * Returns '' if missing or invalid so callers never construct broken or fabricated links.
 *
 * @param {unknown} raw
 * @returns {string}
 */
export function normalizeWhatsAppNumber(raw) {
  if (typeof raw !== 'string') return '';
  const digits = raw.split(/[?#]/)[0].replace(/\D+/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return '';
  }
  return digits;
}

/**
 * Validate inquiry form values.
 *
 * Required fields:
 * - name (min 2 chars)
 * - email (valid email address)
 * - phone (valid phone or WhatsApp number, at least 7 digits)
 * - service (non-empty scope selection)
 * - consent (must be true)
 *
 * Optional fields:
 * - brief (max 4000 chars)
 *
 * @param {Record<string, unknown>} values
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateEstimateForm(values = {}) {
  const errors = {};
  const name = sanitizeText(values.name);
  const email = sanitizeText(values.email);
  const phone = sanitizeText(values.phone);
  const service = sanitizeText(values.service);
  const brief = sanitizeText(values.brief);
  const consent = Boolean(values.consent);

  if (!name || name.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address (for example, name@domain.com).';
  }

  const phoneDigits = phone.replace(/\D+/g, '');
  if (!phone) {
    errors.phone = 'Please enter your phone or WhatsApp number.';
  } else if (!PHONE_PATTERN.test(phone) || phoneDigits.length < 7) {
    errors.phone = 'Please enter a valid phone or WhatsApp number (at least 7 digits).';
  }

  if (!service) {
    errors.service = 'Please select the service or project scope you are planning.';
  }

  if (brief.length > BRIEF_MAX_LENGTH) {
    errors.brief = `Please keep your project notes under ${BRIEF_MAX_LENGTH} characters.`;
  }

  if (!consent) {
    errors.consent = 'Please confirm the privacy policy consent before submitting.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function isHoneypotTriggered(values = {}) {
  const honeypotValue = sanitizeText(values.website ?? values.honeypot ?? '');
  return honeypotValue.length > 0;
}

/**
 * Generate a formatted Lumiasia estimate reference code (LUM-YYYY-XXXX).
 *
 * @returns {string}
 */
export function generateReferenceNumber() {
  const year = new Date().getFullYear();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `LUM-${year}-${num}`;
}

/**
 * Format a structured, clearly labeled WhatsApp inquiry message.
 *
 * @param {Record<string, unknown>} values
 * @param {{ referenceNumber?: string, serviceLabel?: string, pageUrl?: string }} [meta]
 * @returns {string}
 */
export function formatWhatsAppInquiryMessage(values = {}, meta = {}) {
  const name = sanitizeText(values.name);
  const email = sanitizeText(values.email);
  const phone = sanitizeText(values.phone);
  const serviceLabel = resolveServiceLabel(values.service, meta.serviceLabel);
  const rawBrief = sanitizeText(values.brief);
  const brief =
    rawBrief.length > WHATSAPP_BRIEF_MAX_LENGTH
      ? `${rawBrief.slice(0, WHATSAPP_BRIEF_MAX_LENGTH)}...`
      : rawBrief;
  const referenceNumber = sanitizeText(meta.referenceNumber);
  const pageUrl = sanitizeText(
    meta.pageUrl ?? (typeof window !== 'undefined' && window.location ? window.location.href : '')
  );

  const lines = [
    'Hello Lumiasia, I would like to get a quotation.',
    '',
    '*Inquiry Details*',
  ];

  if (referenceNumber) {
    lines.push(`Reference: ${referenceNumber}`);
  }
  lines.push(`Name: ${name}`);
  lines.push(`Email: ${email}`);
  lines.push(`Phone / WhatsApp: ${phone}`);
  lines.push(`Project Scope: ${serviceLabel}`);

  if (brief) {
    lines.push(`Notes: ${brief}`);
  }

  if (pageUrl) {
    lines.push('');
    lines.push(`Page: ${pageUrl}`);
  }

  return lines.join('\n');
}

/**
 * Build a WhatsApp click-to-chat URL (`https://wa.me/<number>?text=...`).
 * Returns null if no valid studio WhatsApp number is configured.
 *
 * @param {Record<string, unknown>} values
 * @param {{ whatsappNumber?: string, referenceNumber?: string, serviceLabel?: string, pageUrl?: string }} [options]
 * @returns {string | null}
 */
export function buildWhatsAppInquiryUrl(values = {}, options = {}) {
  const rawNumber =
    options.whatsappNumber ??
    (import.meta.env?.VITE_OPTION2_WHATSAPP_NUMBER || DEFAULT_STUDIO_WHATSAPP);
  const digits = normalizeWhatsAppNumber(String(rawNumber || ''));
  if (!digits) {
    return null;
  }

  const message = formatWhatsAppInquiryMessage(values, options);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Build a mailto draft URL so clients open their email app with a structured
 * inquiry ready to send.
 *
 * @param {Record<string, unknown>} values
 * @param {{ toEmail?: string, referenceNumber?: string, serviceLabel?: string }} [options]
 * @returns {string}
 */
export function buildMailtoInquiryUrl(values = {}, options = {}) {
  const toEmail = sanitizeText(options.toEmail) || DEFAULT_STUDIO_EMAIL;
  const serviceLabel = resolveServiceLabel(values.service, options.serviceLabel);
  const name = sanitizeText(values.name);
  const referenceNumber = sanitizeText(options.referenceNumber);
  const subject = referenceNumber
    ? `Lumiasia Inquiry [${referenceNumber}] — ${serviceLabel}`
    : `Lumiasia Inquiry — ${serviceLabel}${name ? ` (${name})` : ''}`;

  const body = formatWhatsAppInquiryMessage(values, {
    referenceNumber,
    serviceLabel,
    pageUrl: options.pageUrl,
  });

  return `mailto:${toEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Validate, check honeypot trap, and submit an Option 2 inquiry request.
 * Delivery priority:
 * 1. VITE_OPTION2_FORM_ENDPOINT (or options.endpoint) — Formspree, custom webhook, or /api/inquiry
 * 2. VITE_WEB3FORMS_ACCESS_KEY (or options.web3formsKey) — Web3Forms JSON API
 * 3. Local completion fallback (`delivered: 'local'`) when unconfigured
 *
 * @param {Record<string, unknown>} values
 * @param {{
 *   endpoint?: string,
 *   web3formsKey?: string,
 *   timeoutMs?: number,
 *   referenceNumber?: string,
 *   serviceLabel?: string,
 *   channel?: 'email' | 'whatsapp',
 *   pageUrl?: string,
 * }} [options]
 */
export async function submitEstimateRequest(values = {}, options = {}) {
  if (isHoneypotTriggered(values)) {
    return { ok: false, blockedByHoneypot: true };
  }

  const { isValid, errors } = validateEstimateForm(values);
  if (!isValid) {
    return { ok: false, errors };
  }

  const referenceNumber = sanitizeText(options.referenceNumber) || generateReferenceNumber();
  const submittedAt = new Date().toISOString();
  const name = sanitizeText(values.name);
  const email = sanitizeText(values.email);
  const phone = sanitizeText(values.phone);
  const service = sanitizeText(values.service);
  const serviceLabel = resolveServiceLabel(service, options.serviceLabel);
  const brief = sanitizeText(values.brief);
  const channel = options.channel === 'whatsapp' ? 'whatsapp' : 'email';
  const pageUrl = sanitizeText(
    options.pageUrl ?? (typeof window !== 'undefined' && window.location ? window.location.href : '')
  );

  const endpoint = String(
    options.endpoint ?? import.meta.env?.VITE_OPTION2_FORM_ENDPOINT ?? ''
  ).trim();
  const web3formsKey = String(
    options.web3formsKey ?? import.meta.env?.VITE_WEB3FORMS_ACCESS_KEY ?? ''
  ).trim();

  if ((endpoint || web3formsKey) && typeof fetch === 'function') {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeoutMs = Number(options.timeoutMs) || 8000;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const targetUrl = endpoint || 'https://api.web3forms.com/submit';
      const subject = `New Lumiasia Inquiry [${referenceNumber}] — ${serviceLabel} (${name})`;
      const payload = endpoint
        ? {
            name,
            email,
            _replyto: email,
            _subject: subject,
            phone,
            service,
            serviceLabel,
            brief,
            referenceNumber,
            submittedAt,
            channel,
            pageUrl,
            source: 'lumiasia-option2',
          }
        : {
            access_key: web3formsKey,
            subject,
            from_name: 'Lumiasia Studio Website',
            replyto: email,
            name,
            email,
            phone,
            service: serviceLabel,
            reference_number: referenceNumber,
            channel,
            message: brief || '(No additional notes provided)',
            page_url: pageUrl,
          };

      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
        keepalive: channel === 'whatsapp',
        signal: controller?.signal,
      });

      if (!response.ok) {
        return {
          ok: false,
          submitError:
            `Unable to send right now. Please try again, email ${DEFAULT_STUDIO_EMAIL}, or send on WhatsApp.`,
        };
      }

      if (!endpoint) {
        try {
          const data = await response.json();
          if (data && data.success === false) {
            return {
              ok: false,
              submitError:
                `Unable to send right now. Please try again, email ${DEFAULT_STUDIO_EMAIL}, or send on WhatsApp.`,
            };
          }
        } catch {
          // Ignore empty JSON body when response.ok is true
        }
      }

      return {
        ok: true,
        referenceNumber,
        submittedAt,
        delivered: 'remote',
      };
    } catch {
      return {
        ok: false,
        submitError:
          `Unable to send right now. Please check your connection, email ${DEFAULT_STUDIO_EMAIL}, or send on WhatsApp.`,
      };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  return {
    ok: true,
    referenceNumber,
    submittedAt,
    delivered: 'local',
  };
}
