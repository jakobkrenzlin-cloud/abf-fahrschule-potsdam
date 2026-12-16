import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, MessageCircle, Loader2, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getAttribution, callPhone, openWhatsApp } from '@/lib/tracking';
import { phCapture } from '@/lib/formVariant';
import { withFormTestSource, type FormTestVariant } from '@/lib/formTest';
import { leadSchema, postLead, type ClassOption } from './LeadForm';
import { PHONE_RAW, WHATSAPP_BASE } from './constants';

/**
 * Formular-Stand vom 30.09.2026 (Commit 54babd0), Variante B im A/B-Test.
 * Texte, Felder, Reihenfolge und Aussehen wie damals. Abweichungen: heutige Telefonnummer,
 * Versand über postLead (Edge Function submit-lead, form_variant classic), Telefon-Prüfung wie der Server,
 * Tracking-Ereignisse mit form_test. Die Google-Ads-Conversion feuert wie heute erst auf /danke.
 */

const START_OPTIONS = ['Sofort', 'In 1–2 Monaten', 'Weiß noch nicht'];
const FORM_VARIANT = 'classic';
// Gleiche Regel wie in supabase/functions/submit-lead (sonst lehnt der Server ab)
const PHONE_PATTERN = /^[+]?[0-9\s()-]{6,30}$/;

type Errors = { name?: string; phone?: string; email?: string };

export interface LeadFormSeptemberProps {
  id?: string;
  title?: string;
  ctaLabel: string;
  /** Basis-Quelle ohne Test-Kennung, z. B. landingpage-pkw */
  source: string;
  classOptions: ClassOption[];
  licenseClass: string;
  onLicenseClassChange: (value: string) => void;
  whatsappText: string;
  trackingSource: string;
  /** Gesetzt, wenn der A/B-Test läuft: hängt die Kennung an die Quelle */
  formTest?: FormTestVariant;
  /** Nur für /anmeldung: Seitenversion für PostHog, wie beim heutigen Formular */
  lpVersion?: string;
}

const LeadFormSeptember: React.FC<LeadFormSeptemberProps> = ({
  id = 'lead-form',
  title = 'Jetzt Platz sichern',
  ctaLabel,
  source,
  classOptions,
  licenseClass,
  onLicenseClassChange,
  whatsappText,
  trackingSource,
  formTest,
  lpVersion,
}) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const startedRef = useRef(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [honeyPot, setHoneyPot] = useState('');
  const [start, setStart] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const extra = lpVersion ? { lp_version: lpVersion } : {};
  const testProps = formTest ? { form_test: formTest } : {};

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const o = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          phCapture('lead_form_viewed', { form_variant: FORM_VARIANT, ...testProps, ...extra });
          o.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    o.observe(el);
    return () => o.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markStarted = (field: string) => {
    if (startedRef.current) return;
    startedRef.current = true;
    phCapture('lead_form_started', { form_variant: FORM_VARIANT, ...testProps, first_field: field, ...extra });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = leadSchema.safeParse({ name, phone, email, honeyPot });
    const fieldErrors: Errors = {};
    if (!result.success) {
      result.error.errors.forEach((err) => {
        const key = err.path[0];
        if (key === 'name' || key === 'phone' || key === 'email') fieldErrors[key] = err.message;
      });
    }
    if (!fieldErrors.phone && !PHONE_PATTERN.test(phone.trim())) {
      fieldErrors.phone = 'Bitte nur Ziffern, Leerzeichen, + oder Klammern eingeben.';
    }
    if (Object.keys(fieldErrors).length > 0 || !result.success) {
      setErrors(fieldErrors);
      phCapture('lead_form_invalid', { form_variant: FORM_VARIANT, ...testProps, ...extra });
      return;
    }
    setErrors({});
    if (!consent) {
      toast({
        title: 'Bitte zustimmen',
        description: 'Bitte stimme kurz der Datenschutzerklärung zu.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await postLead({
        name,
        phone,
        ...(email.trim() ? { email: email.trim() } : {}),
        license_class: licenseClass,
        source: withFormTestSource(source, formTest),
        message: start ? `Startwunsch: ${start}` : undefined,
        form_variant: FORM_VARIANT,
        ...getAttribution(),
      });
      if (!res.ok) throw new Error(res.error || 'Submission failed');
      const w = window as unknown as { dataLayer?: unknown[] };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({
        event: 'lead_submitted',
        form_type: source,
        form_variant: FORM_VARIANT,
        has_appointment: false,
        ...testProps,
      });
      phCapture('lead_form_submitted', {
        form_variant: FORM_VARIANT,
        has_appointment: false,
        ...testProps,
        start_wish: start || 'keine Angabe',
        license_class: licenseClass,
        ...extra,
      });
      navigate('/danke', { state: { lead: true } });
    } catch {
      toast({
        title: 'Fehler beim Senden',
        description: 'Bitte versuche es nochmal oder ruf uns direkt an.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full h-14 rounded-xl bg-white/95 text-ink px-4 text-base border-2 border-transparent focus:border-brand focus:outline-none placeholder:text-ink/60';

  return (
    <div
      id={id}
      ref={rootRef}
      className="bg-brand-dark rounded-2xl p-5 sm:p-7 shadow-[0_0_40px_rgba(26,156,255,0.25)] ring-1 ring-brand/30 scroll-mt-24"
    >
      <h2 className="text-2xl md:text-3xl font-bold text-white">{title}</h2>
      <p className="mt-1.5 text-sm text-brand font-medium flex items-center gap-1.5">
        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
        Kostenlos &amp; unverbindlich · Antwort in 24 h
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        <div>
          <label htmlFor={`${id}-name`} className="block text-sm font-medium text-white mb-1.5">
            Name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onFocus={() => markStarted('name')}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            placeholder="Dein Name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${id}-name-error` : undefined}
          />
          {errors.name && (
            <p id={`${id}-name-error`} className="mt-1 text-sm text-warning">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-phone`} className="block text-sm font-medium text-white mb-1.5">
            Telefonnummer
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={phone}
            onFocus={() => markStarted('phone')}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
            placeholder="z. B. 0175 8756463"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? `${id}-phone-error` : undefined}
          />
          {errors.phone && (
            <p id={`${id}-phone-error`} className="mt-1 text-sm text-warning">
              {errors.phone}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-email`} className="block text-sm font-medium text-white mb-1.5">
            E-Mail <span className="text-white/60">(optional)</span>
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onFocus={() => markStarted('email')}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="deine@email.de"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${id}-email-error` : undefined}
          />
          {errors.email && (
            <p id={`${id}-email-error`} className="mt-1 text-sm text-warning">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-class`} className="block text-sm font-medium text-white mb-1.5">
            Führerscheinklasse
          </label>
          <select
            id={`${id}-class`}
            name="license_class"
            value={licenseClass}
            onChange={(e) => {
              markStarted('license_class');
              onLicenseClassChange(e.target.value);
            }}
            className={`${inputClass} appearance-none`}
          >
            {classOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend className="block text-sm font-medium text-white mb-2">
            Wann möchtest du starten? <span className="text-white/60">(optional)</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {START_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  markStarted('start_wish');
                  setStart(start === opt ? '' : opt);
                }}
                aria-pressed={start === opt}
                className={`px-4 py-2.5 rounded-full text-sm font-medium border transition-colors ${
                  start === opt
                    ? 'bg-brand-strong text-white border-brand'
                    : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex items-start gap-2.5">
          <input
            id={`${id}-consent`}
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              markStarted('consent');
              setConsent(e.target.checked);
            }}
            className="mt-1 w-5 h-5 rounded accent-brand"
          />
          <label htmlFor={`${id}-consent`} className="text-xs text-white/80 leading-relaxed">
            Ich stimme zu, dass meine Angaben zur Kontaktaufnahme gespeichert werden.{' '}
            <a href="/datenschutz" className="underline hover:text-white">
              Datenschutzerklärung
            </a>
          </label>
        </div>

        <input
          type="text"
          value={honeyPot}
          onChange={(e) => setHoneyPot(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[56px] rounded-xl bg-brand-strong hover:bg-brand-strong/90 disabled:opacity-70 text-white text-lg font-bold transition-colors flex items-center justify-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> Wird gesendet…
            </>
          ) : (
            ctaLabel
          )}
        </button>
        <p className="text-center text-xs text-white/70">
          Kostenlos &amp; unverbindlich. Keine Vorkasse.
        </p>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() =>
              openWhatsApp(`${WHATSAPP_BASE}?text=${encodeURIComponent(whatsappText)}`, trackingSource)
            }
            className="min-h-[56px] rounded-xl bg-success hover:bg-success text-white font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-5 h-5" aria-hidden="true" /> WhatsApp
          </button>
          <button
            type="button"
            onClick={() => callPhone(PHONE_RAW, trackingSource)}
            className="min-h-[56px] rounded-xl border-2 border-white/40 text-white font-semibold flex items-center justify-center gap-2 hover:bg-white/10 transition-colors"
          >
            <Phone className="w-5 h-5" aria-hidden="true" /> Anrufen
          </button>
        </div>
      </form>
    </div>
  );
};

export default LeadFormSeptember;
