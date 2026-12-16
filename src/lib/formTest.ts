import { useEffect, useState } from 'react';
import { FORM_TEST_MODE } from '@/config/formTest';
import { CookieConsentManager } from '@/lib/cookieConsent';

// Bewusst nur diese zwei Importe: formVariant.ts und booking.ts würden date-fns-tz mitziehen.

export type FormTestVariant = 'a' | 'b';

const STORAGE_KEY = 'abf_form_test';

type Resolved = { variant: FormTestVariant; forced: boolean };

let memo: FormTestVariant | null = null;

function isVariant(v: unknown): v is FormTestVariant {
  return v === 'a' || v === 'b';
}

function readUrlOverride(): FormTestVariant | null {
  try {
    const v = new URLSearchParams(window.location.search).get('formvariant');
    return isVariant(v) ? v : null;
  } catch {
    return null;
  }
}

function canStore(): boolean {
  try {
    return CookieConsentManager.hasConsentFor('statistics');
  } catch {
    return false;
  }
}

function readStored(): FormTestVariant | null {
  try {
    if (!canStore()) return null;
    const v = window.localStorage.getItem(STORAGE_KEY);
    return isVariant(v) ? v : null;
  } catch {
    return null;
  }
}

function writeStored(v: FormTestVariant): void {
  try {
    if (!canStore()) return;
    window.localStorage.setItem(STORAGE_KEY, v);
  } catch {
    /* ignore */
  }
}

/** Ohne Seiteneffekt: schreibt nichts, würfelt nichts. Gibt null zurück, wenn noch nichts feststeht. */
function peek(): Resolved | null {
  const override = readUrlOverride();
  if (override) return { variant: override, forced: true };
  if (FORM_TEST_MODE === 'a' || FORM_TEST_MODE === 'b') return { variant: FORM_TEST_MODE, forced: false };
  const stored = readStored();
  if (stored) return { variant: stored, forced: false };
  if (memo) return { variant: memo, forced: false };
  return null;
}

export function resolveFormTest(): Resolved {
  const known = peek();
  if (known) {
    // Gespeicherten Wert gleich in die Modulvariable übernehmen (stabil über SPA-Seitenwechsel)
    if (!known.forced && FORM_TEST_MODE === 'ab') {
      memo = known.variant;
      // Einwilligung kam erst nach der ersten Zuteilung: Variante jetzt speichern (writeStored prüft die Einwilligung)
      writeStored(known.variant);
    }
    return known;
  }
  const picked: FormTestVariant = Math.random() < 0.5 ? 'a' : 'b';
  memo = picked;
  writeStored(picked);
  return { variant: picked, forced: false };
}

/** Ob der Test läuft (Notschalter steht auf 'ab'). */
export function isFormTestActive(): boolean {
  return FORM_TEST_MODE === 'ab';
}

/**
 * Variante, die in Quelle und Ereignissen gezählt wird.
 * Vorschau-Aufrufe über ?formvariant=a|b zählen nie als Testteilnehmer.
 */
export function countedVariant(
  resolved: { variant: FormTestVariant; forced: boolean } | null | undefined,
  mode: 'ab' | 'a' | 'b' = FORM_TEST_MODE,
): FormTestVariant | undefined {
  if (mode !== 'ab' || !resolved || resolved.forced) return undefined;
  return resolved.variant;
}

/** Aktuelle gezählte Variante ohne Seiteneffekt, für tracking.ts. undefined ohne Test, bei Vorschau oder solange nichts feststeht. */
export function currentFormTest(): FormTestVariant | undefined {
  return countedVariant(peek());
}

/** Quelle mit Test-Kennung, nur wenn der Test läuft. Beispiel: landingpage-pkw-ab-b */
export function withFormTestSource(base: string, variant: FormTestVariant | undefined): string {
  if (!variant || !isFormTestActive()) return base;
  return `${base}-ab-${variant}`;
}

function capture(event: string, props: Record<string, unknown>): void {
  try {
    const ph = (window as unknown as { posthog?: { capture?: (e: string, p: Record<string, unknown>) => void } })
      .posthog;
    if (ph && typeof ph.capture === 'function') ph.capture(event, { page: window.location.pathname, ...props });
  } catch {
    /* ignore */
  }
}

/** Variante einmal pro Seitenaufruf festlegen (synchron, kein Flackern) und Zuteilung melden. */
export function useFormTest(): { variant: FormTestVariant; forced: boolean; tracked: FormTestVariant | undefined } {
  const [resolved] = useState<Resolved>(() => resolveFormTest());
  useEffect(() => {
    // Vorschau-Aufrufe (?formvariant=) melden keine Zuteilung
    const counted = countedVariant(resolved);
    if (!counted) return;
    capture('form_test_assigned', { form_test: counted });
  }, [resolved]);
  // tracked: nur gesetzt, wenn der Test läuft und die Variante zufällig zugeteilt wurde. Daran hängen Quelle und Ereignisse der Formulare.
  return { ...resolved, tracked: countedVariant(resolved) };
}
