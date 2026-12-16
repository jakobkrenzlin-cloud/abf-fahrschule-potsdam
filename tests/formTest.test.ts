import { describe, expect, test } from 'bun:test';
import { countedVariant } from '../src/lib/formTest';

describe('A/B-Test Anfrageformular: was zählt', () => {
  test('zufällig zugeteilte Variante zählt im laufenden Test', () => {
    expect(countedVariant({ variant: 'a', forced: false }, 'ab')).toBe('a');
    expect(countedVariant({ variant: 'b', forced: false }, 'ab')).toBe('b');
  });

  test('Vorschau-Aufruf über ?formvariant= zählt nicht als Testteilnehmer', () => {
    expect(countedVariant({ variant: 'a', forced: true }, 'ab')).toBeUndefined();
    expect(countedVariant({ variant: 'b', forced: true }, 'ab')).toBeUndefined();
  });

  test('Notschalter (alle auf a oder b) vergibt keine Test-Kennung', () => {
    expect(countedVariant({ variant: 'b', forced: false }, 'b')).toBeUndefined();
    expect(countedVariant({ variant: 'a', forced: false }, 'a')).toBeUndefined();
  });

  test('ohne feststehende Variante gibt es keine Kennung', () => {
    expect(countedVariant(null, 'ab')).toBeUndefined();
  });
});
