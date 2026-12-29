import { useEffect, useMemo, useRef, useState } from 'react';
import { OPTION2_BRAND, OPTION2_ESTIMATE } from '../data/lumiasiaOption2Data';
import { trackOption2Event } from '../utils/analytics';
import {
  buildMailtoInquiryUrl,
  buildWhatsAppInquiryUrl,
  formatWhatsAppInquiryMessage,
  generateReferenceNumber,
  isHoneypotTriggered,
  submitEstimateRequest,
  validateEstimateForm,
} from '../utils/estimatePipeline';
import EditorialTitle from './EditorialTitle';
import {
  ArrowUpRight,
  BuildingIcon,
  Check,
  InfoBadgeIcon,
  MapPin,
  Send,
  WhatsAppIcon,
} from './Icons';

const INITIAL_FORM_VALUES = {
  name: '',
  email: '',
  phone: '',
  service: '',
  brief: '',
  consent: false,
  website: '',
};

const FIELD_ORDER = ['name', 'email', 'phone', 'service', 'brief', 'consent'];

function InfoRowIcon({ iconKey }) {
  switch (iconKey) {
    case 'location':
      return <MapPin size={18} />;
    case 'building':
      return <BuildingIcon size={18} />;
    case 'info':
    default:
      return <InfoBadgeIcon size={18} />;
  }
}

function defaultOpenMailtoDraft(mailtoUrl) {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    /jsdom/i.test(window.navigator?.userAgent || '')
  ) {
    return;
  }
  const link = document.createElement('a');
  link.href = mailtoUrl;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Calm inquiry form with service pre-selection sync, honeypot protection,
 * accessible validation, drafted email inquiry, and structured WhatsApp handoff.
 */
export default function EstimateSection({
  homePath = '/',
  selectedService = '',
  selectionNonce = 0,
  onClearPreselect,
  onNavigate,
  whatsappNumber = OPTION2_BRAND.whatsappNumber,
  toEmail = OPTION2_BRAND.email,
  web3formsKey = import.meta.env?.VITE_WEB3FORMS_ACCESS_KEY ?? '',
  onOpenMailto = defaultOpenMailtoDraft,
}) {
  const [formValues, setFormValues] = useState(() => ({
    ...INITIAL_FORM_VALUES,
  }));
  const [serviceOverride, setServiceOverride] = useState(() => ({
    nonce: selectionNonce,
    value: selectedService || '',
  }));
  const [errorsState, setErrorsState] = useState({
    nonce: selectionNonce,
    fields: {},
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitErrorState, setSubmitErrorState] = useState({
    nonce: selectionNonce,
    message: '',
  });
  const [submitResultState, setSubmitResultState] = useState(null);
  const [waSetupPreviewState, setWaSetupPreviewState] = useState(null);
  const [copiedWaMessage, setCopiedWaMessage] = useState(false);

  const effectiveService =
    serviceOverride.nonce === selectionNonce
      ? serviceOverride.value
      : selectionNonce > 0 && selectedService
        ? selectedService
        : serviceOverride.value;

  const effectiveFormValues = useMemo(
    () => ({
      ...formValues,
      service: effectiveService,
    }),
    [effectiveService, formValues]
  );

  const submitResult =
    submitResultState?.nonce === selectionNonce ? submitResultState.data : null;
  const submitError =
    submitErrorState.nonce === selectionNonce ? submitErrorState.message : '';
  const waSetupPreview =
    waSetupPreviewState?.nonce === selectionNonce ? waSetupPreviewState.data : null;

  const errors = useMemo(() => {
    if (errorsState.nonce === selectionNonce || !errorsState.fields.service) {
      return errorsState.fields;
    }
    const next = { ...errorsState.fields };
    delete next.service;
    return next;
  }, [errorsState, selectionNonce]);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);
  const serviceRef = useRef(null);
  const briefRef = useRef(null);
  const consentRef = useRef(null);
  const copyTimerRef = useRef(0);

  const fieldRefs = useMemo(
    () => ({
      name: nameRef,
      email: emailRef,
      phone: phoneRef,
      service: serviceRef,
      brief: briefRef,
      consent: consentRef,
    }),
    []
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const isFormReady = useMemo(
    () => validateEstimateForm(effectiveFormValues).isValid,
    [effectiveFormValues]
  );

  const getSelectedServiceLabel = (serviceValue) => {
    const matched = OPTION2_ESTIMATE.serviceOptions.find(
      (opt) => opt.value === serviceValue
    );
    return matched?.label || serviceValue;
  };

  const focusFirstInvalidField = (nextErrors) => {
    const firstKey = FIELD_ORDER.find((key) => Boolean(nextErrors[key]));
    if (firstKey) {
      fieldRefs[firstKey]?.current?.focus?.();
    }
  };

  const handleFieldChange = (event) => {
    const { name, type, checked, value } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;

    if (name === 'service') {
      setServiceOverride({
        nonce: selectionNonce,
        value: nextValue,
      });
    } else {
      setFormValues((prev) => ({
        ...prev,
        [name]: nextValue,
      }));
    }

    if (submitError) {
      setSubmitErrorState({ nonce: selectionNonce, message: '' });
    }

    if (waSetupPreview) {
      setWaSetupPreviewState(null);
    }

    if (errors[name]) {
      setErrorsState((prev) => {
        const next = { ...prev.fields };
        delete next[name];
        return { nonce: selectionNonce, fields: next };
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitErrorState({ nonce: selectionNonce, message: '' });
    setWaSetupPreviewState(null);

    if (isHoneypotTriggered(effectiveFormValues)) {
      setSubmitErrorState({
        nonce: selectionNonce,
        message:
          'Unable to process this submission. Please check your entries and try again.',
      });
      trackOption2Event('option2_estimate_blocked', { reason: 'honeypot' });
      return;
    }

    const validation = validateEstimateForm(effectiveFormValues);
    if (!validation.isValid) {
      setErrorsState({ nonce: selectionNonce, fields: validation.errors });
      focusFirstInvalidField(validation.errors);
      trackOption2Event('option2_estimate_validation_error', {
        fields: Object.keys(validation.errors),
        channel: 'email',
      });
      return;
    }

    const serviceLabel = getSelectedServiceLabel(effectiveFormValues.service);
    const hasRemoteEmail = Boolean(
      String(import.meta.env?.VITE_OPTION2_FORM_ENDPOINT ?? '').trim() ||
        String(web3formsKey ?? '').trim()
    );

    if (!hasRemoteEmail) {
      const referenceNumber = generateReferenceNumber();
      const mailtoUrl = buildMailtoInquiryUrl(effectiveFormValues, {
        toEmail,
        referenceNumber,
        serviceLabel,
      });
      onOpenMailto?.(mailtoUrl);
      setErrorsState({ nonce: selectionNonce, fields: {} });
      setSubmitResultState({
        nonce: selectionNonce,
        data: {
          ok: true,
          referenceNumber,
          submittedAt: new Date().toISOString(),
          delivered: 'local',
          channel: 'email',
          mailtoUrl,
        },
      });
      trackOption2Event('option2_estimate_submit', {
        service: effectiveFormValues.service,
        referenceNumber,
        hasPhone: Boolean(effectiveFormValues.phone.trim()),
        delivered: 'local',
        channel: 'email',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitEstimateRequest(effectiveFormValues, {
        serviceLabel,
        channel: 'email',
        web3formsKey,
      });

      if (result.ok) {
        setErrorsState({ nonce: selectionNonce, fields: {} });
        setSubmitResultState({
          nonce: selectionNonce,
          data: {
            ...result,
            channel: 'email',
          },
        });
        trackOption2Event('option2_estimate_submit', {
          service: effectiveFormValues.service,
          referenceNumber: result.referenceNumber,
          hasPhone: Boolean(effectiveFormValues.phone.trim()),
          delivered: result.delivered,
          channel: 'email',
        });
        return;
      }

      if (result.submitError) {
        setSubmitErrorState({ nonce: selectionNonce, message: result.submitError });
        trackOption2Event('option2_estimate_delivery_error', { reason: 'remote_error' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppClick = () => {
    if (isSubmitting) return;

    setSubmitErrorState({ nonce: selectionNonce, message: '' });
    setWaSetupPreviewState(null);

    if (isHoneypotTriggered(effectiveFormValues)) {
      setSubmitErrorState({
        nonce: selectionNonce,
        message:
          'Unable to process this submission. Please check your entries and try again.',
      });
      trackOption2Event('option2_estimate_blocked', { reason: 'honeypot', channel: 'whatsapp' });
      return;
    }

    const validation = validateEstimateForm(effectiveFormValues);
    if (!validation.isValid) {
      setErrorsState({ nonce: selectionNonce, fields: validation.errors });
      focusFirstInvalidField(validation.errors);
      trackOption2Event('option2_estimate_validation_error', {
        fields: Object.keys(validation.errors),
        channel: 'whatsapp',
      });
      return;
    }

    setErrorsState({ nonce: selectionNonce, fields: {} });
    const serviceLabel = getSelectedServiceLabel(effectiveFormValues.service);
    const referenceNumber = generateReferenceNumber();
    const message = formatWhatsAppInquiryMessage(effectiveFormValues, {
      referenceNumber,
      serviceLabel,
    });
    const whatsappUrl = buildWhatsAppInquiryUrl(effectiveFormValues, {
      whatsappNumber,
      referenceNumber,
      serviceLabel,
    });

    if (!whatsappUrl) {
      setCopiedWaMessage(false);
      setWaSetupPreviewState({
        nonce: selectionNonce,
        data: { referenceNumber, message },
      });
      trackOption2Event('option2_whatsapp_unconfigured', {
        service: effectiveFormValues.service,
        referenceNumber,
      });
      return;
    }

    if (typeof window !== 'undefined' && typeof window.open === 'function') {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }

    // Fire background email logging if an endpoint/key is configured without blocking WhatsApp handoff.
    submitEstimateRequest(effectiveFormValues, {
      referenceNumber,
      serviceLabel,
      channel: 'whatsapp',
      web3formsKey,
    }).catch(() => {});

    setSubmitResultState({
      nonce: selectionNonce,
      data: {
        ok: true,
        channel: 'whatsapp',
        referenceNumber,
        whatsappUrl,
        message,
      },
    });

    trackOption2Event('option2_whatsapp_submit', {
      service: effectiveFormValues.service,
      referenceNumber,
      hasPhone: Boolean(effectiveFormValues.phone.trim()),
      channel: 'whatsapp',
    });
  };

  const handleCopyWaMessage = async () => {
    if (!waSetupPreview?.message) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(waSetupPreview.message);
      }
      setCopiedWaMessage(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedWaMessage(false), 2000);
    } catch {
      setCopiedWaMessage(false);
    }
  };

  const handleReset = () => {
    setSubmitResultState(null);
    setSubmitErrorState({ nonce: selectionNonce, message: '' });
    setWaSetupPreviewState(null);
    setErrorsState({ nonce: selectionNonce, fields: {} });
    setFormValues({ ...INITIAL_FORM_VALUES });
    setServiceOverride({ nonce: selectionNonce, value: '' });
    onClearPreselect?.();
  };

  const privacyPath =
    homePath === '/option-2'
      ? '/option-2/privacy'
      : OPTION2_ESTIMATE.legalLinks.privacyPath;

  const handlePrivacyClick = (event) => {
    event.preventDefault();
    onNavigate?.(privacyPath);
  };

  const { formLabels, infoRows, serviceOptions, success } = OPTION2_ESTIMATE;
  const isWhatsAppSuccess = submitResult?.channel === 'whatsapp';
  const isLocalEmailSuccess =
    submitResult?.channel === 'email' && submitResult?.delivered === 'local';

  return (
    <section id="estimate" className="opt2-estimate" aria-labelledby="opt2-estimate-title">
      <div className="opt2-container" data-v7-reveal="">
        <div className="opt2-estimate-shell">
          <div className="opt2-estimate-grid">
            <div className="opt2-estimate-info">
              <span className="opt2-eyebrow">
                <span className="opt2-eyebrow-dot" />
                {OPTION2_ESTIMATE.eyebrow}
              </span>
              <h2 id="opt2-estimate-title" className="opt2-section-title">
                <EditorialTitle
                  text={OPTION2_ESTIMATE.title}
                  italicPart="about your home."
                />
              </h2>
              <p className="opt2-section-lead">{OPTION2_ESTIMATE.description}</p>

              <div className="opt2-estimate-info-list">
                {infoRows.map((row) => (
                  <div key={row.label} className="opt2-estimate-info-row">
                    <span aria-hidden="true">
                      <InfoRowIcon iconKey={row.iconKey} />
                    </span>
                    <div>
                      <p className="opt2-estimate-info-label">{row.label}</p>
                      <p className="opt2-estimate-info-value">{row.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="opt2-estimate-form-panel">
              {submitResult ? (
                <div className="opt2-estimate-success" role="status" aria-live="polite">
                  <span className="opt2-success-icon" aria-hidden="true">
                    <Check size={24} />
                  </span>
                  <h3 className="opt2-section-title">
                    {isWhatsAppSuccess
                      ? success.whatsappTitle
                      : isLocalEmailSuccess
                        ? success.draftTitle
                        : success.title}
                  </h3>
                  <p className="opt2-section-lead">
                    {isWhatsAppSuccess
                      ? success.whatsappSubtitle
                      : isLocalEmailSuccess
                        ? success.localSubtitle
                        : success.subtitle}
                  </p>

                  <div className="opt2-ref-badge">
                    <span className="opt2-ref-label">{success.referenceLabel}</span>
                    <span className="opt2-ref-code">{submitResult.referenceNumber}</span>
                  </div>

                  <div className="opt2-success-actions">
                    {isWhatsAppSuccess && submitResult.whatsappUrl ? (
                      <a
                        href={submitResult.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="opt2-btn opt2-btn-whatsapp"
                      >
                        <WhatsAppIcon size={17} />
                        <span>{success.whatsappAgainLabel}</span>
                        <ArrowUpRight size={16} />
                      </a>
                    ) : null}

                    {isLocalEmailSuccess && submitResult.mailtoUrl ? (
                      <a href={submitResult.mailtoUrl} className="opt2-btn opt2-btn-primary">
                        <span>{success.mailtoLabel}</span>
                        <Send size={16} />
                      </a>
                    ) : null}

                    <button
                      type="button"
                      className="opt2-btn opt2-btn-outline"
                      onClick={handleReset}
                    >
                      {success.resetLabel}
                    </button>
                  </div>
                </div>
              ) : (
                <form className="opt2-form" onSubmit={handleSubmit} noValidate>
                  <div className="opt2-honeypot" aria-hidden="true">
                    <label htmlFor="opt2-website">Website</label>
                    <input
                      id="opt2-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formValues.website}
                      onChange={handleFieldChange}
                    />
                  </div>

                  <div className="opt2-form-row">
                    <div className="opt2-field">
                      <label htmlFor="opt2-name" className="opt2-label">
                        {formLabels.name}
                      </label>
                      <input
                        ref={nameRef}
                        id="opt2-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        className="opt2-input"
                        placeholder={formLabels.namePlaceholder}
                        value={formValues.name}
                        onChange={handleFieldChange}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'opt2-error-name' : undefined}
                        required
                      />
                      {errors.name ? (
                        <span id="opt2-error-name" className="opt2-field-error" role="alert">
                          {errors.name}
                        </span>
                      ) : null}
                    </div>

                    <div className="opt2-field">
                      <label htmlFor="opt2-email" className="opt2-label">
                        {formLabels.email}
                      </label>
                      <input
                        ref={emailRef}
                        id="opt2-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        autoCapitalize="none"
                        className="opt2-input"
                        placeholder={formLabels.emailPlaceholder}
                        value={formValues.email}
                        onChange={handleFieldChange}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'opt2-error-email' : undefined}
                        required
                      />
                      {errors.email ? (
                        <span id="opt2-error-email" className="opt2-field-error" role="alert">
                          {errors.email}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="opt2-form-row">
                    <div className="opt2-field">
                      <label htmlFor="opt2-phone" className="opt2-label">
                        {formLabels.phone}
                      </label>
                      <input
                        ref={phoneRef}
                        id="opt2-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        className="opt2-input"
                        placeholder={formLabels.phonePlaceholder}
                        value={formValues.phone}
                        onChange={handleFieldChange}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'opt2-error-phone' : undefined}
                        required
                      />
                      {errors.phone ? (
                        <span id="opt2-error-phone" className="opt2-field-error" role="alert">
                          {errors.phone}
                        </span>
                      ) : null}
                    </div>

                    <div className="opt2-field">
                      <label htmlFor="opt2-service" className="opt2-label">
                        {formLabels.service}
                      </label>
                      <select
                        ref={serviceRef}
                        id="opt2-service"
                        name="service"
                        className="opt2-select"
                        value={effectiveService}
                        onChange={handleFieldChange}
                        aria-invalid={Boolean(errors.service)}
                        aria-describedby={errors.service ? 'opt2-error-service' : undefined}
                        required
                      >
                        <option value="">{formLabels.servicePlaceholder}</option>
                        {serviceOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {errors.service ? (
                        <span id="opt2-error-service" className="opt2-field-error" role="alert">
                          {errors.service}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="opt2-field">
                    <label htmlFor="opt2-brief" className="opt2-label">
                      {formLabels.brief}
                    </label>
                    <textarea
                      ref={briefRef}
                      id="opt2-brief"
                      name="brief"
                      className="opt2-textarea"
                      placeholder={formLabels.briefPlaceholder}
                      value={formValues.brief}
                      onChange={handleFieldChange}
                      aria-invalid={Boolean(errors.brief)}
                      aria-describedby={errors.brief ? 'opt2-error-brief' : undefined}
                    />
                    {errors.brief ? (
                      <span id="opt2-error-brief" className="opt2-field-error" role="alert">
                        {errors.brief}
                      </span>
                    ) : null}
                  </div>

                  <div className="opt2-field">
                    <div className="opt2-checkbox-row">
                      <input
                        ref={consentRef}
                        id="opt2-consent"
                        name="consent"
                        type="checkbox"
                        checked={formValues.consent}
                        onChange={handleFieldChange}
                        aria-invalid={Boolean(errors.consent)}
                        aria-describedby={errors.consent ? 'opt2-error-consent' : undefined}
                      />
                      <label htmlFor="opt2-consent">
                        {formLabels.consentPrefix}
                        <a
                          href={privacyPath}
                          className="opt2-inline-link"
                          onClick={handlePrivacyClick}
                        >
                          {formLabels.consentLinkText}
                        </a>
                        {formLabels.consentSuffix}
                      </label>
                    </div>
                    {errors.consent ? (
                      <span id="opt2-error-consent" className="opt2-field-error" role="alert">
                        {errors.consent}
                      </span>
                    ) : null}
                  </div>

                  {submitError ? (
                    <p className="opt2-field-error" role="alert">
                      {submitError}
                    </p>
                  ) : null}

                  {waSetupPreview ? (
                    <div className="opt2-wa-setup-notice" role="status" aria-live="polite">
                      <p className="opt2-wa-setup-title">
                        Studio WhatsApp number is not configured yet.
                      </p>
                      <p className="opt2-wa-setup-desc">
                        Set <code>VITE_OPTION2_WHATSAPP_NUMBER</code> in <code>.env</code> (or
                        Vercel Environment Variables) to open WhatsApp directly. Your structured
                        message is ready below:
                      </p>
                      <pre className="opt2-wa-preview">{waSetupPreview.message}</pre>
                      <div className="opt2-wa-setup-actions">
                        <button
                          type="button"
                          className="opt2-btn opt2-btn-outline"
                          onClick={handleCopyWaMessage}
                        >
                          {copiedWaMessage ? 'Copied message' : 'Copy formatted message'}
                        </button>
                      </div>
                    </div>
                  ) : null}

                  <div className="opt2-form-actions">
                    <button
                      type="submit"
                      className="opt2-btn opt2-btn-primary opt2-btn-block"
                      disabled={isSubmitting}
                      data-ready={isFormReady && !isSubmitting ? 'true' : 'false'}
                    >
                      <Send size={16} />
                      <span>
                        {isSubmitting ? formLabels.submittingLabel : formLabels.submitLabel}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="opt2-btn opt2-btn-whatsapp opt2-btn-block"
                      disabled={isSubmitting}
                      data-ready={isFormReady && !isSubmitting ? 'true' : 'false'}
                      onClick={handleWhatsAppClick}
                    >
                      <WhatsAppIcon size={20} />
                      <span>{formLabels.whatsappLabel}</span>
                    </button>

                    {!isFormReady ? (
                      <p className="opt2-form-hint">{formLabels.actionHint}</p>
                    ) : null}
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
