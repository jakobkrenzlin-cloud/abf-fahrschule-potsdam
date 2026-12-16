// A/B-Test Anfrageformular (/anmeldung, /anmeldungmotorrad, /b196).
// 'ab' = 50/50-Test: Variante a = heutiges Formular, Variante b = Formular vom 30.09.2026.
// Notschalter: 'a' oder 'b' stellt alle Besucher auf genau diese Variante (ohne Test-Kennung in der Quelle).
export const FORM_TEST_MODE: 'ab' | 'a' | 'b' = 'ab';
