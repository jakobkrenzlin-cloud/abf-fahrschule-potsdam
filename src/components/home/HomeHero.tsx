import React from 'react';
import { ArrowRight, BookOpen, Clock, ShieldCheck } from 'lucide-react';
import OfferFlyer from '@/components/OfferFlyer';
import flyerAsset from '@/assets/pkw-winter-flyer-2027.jpeg.asset.json';
import { Stars } from '@/components/lp/SocialProof';
import { GOOGLE_REVIEWS_URL, RATING_VALUE, REVIEW_COUNT } from '@/components/lp/constants';
import { HOME_FORM_ID } from './homeContent';

const flyerUrl = import.meta.env.DEV ? `https://abf-fahrschule.de${flyerAsset.url}` : flyerAsset.url;

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const FACTS = [
  { icon: BookOpen, text: 'Theorie in einer Woche' },
  { icon: ShieldCheck, text: 'Beratung kostenlos' },
  { icon: Clock, text: 'Büro Mo–Fr 12–18 Uhr' },
];

const HomeHero: React.FC = () => (
  <section id="home" className="relative overflow-hidden bg-gradient-to-b from-surface to-white">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand/10 blur-3xl"
    />
    <div className="container-page relative grid grid-cols-1 items-center gap-8 pb-12 pt-6 md:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-20">
      <div className="min-w-0">
        <a
          href={GOOGLE_REVIEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-black/[0.07] bg-white px-3 py-1.5 shadow-card"
        >
          <Stars className="h-4 w-4" />
          <span className="text-sm font-semibold text-brand-dark">
            {RATING_VALUE} · {REVIEW_COUNT} Google-Bewertungen
          </span>
        </a>

        <p className="mt-5 text-xs font-bold uppercase tracking-wider text-brand-strong">
          Fahrschule ABF · Weberpark Babelsberg
        </p>
        <h1 className="mt-2 text-[2rem] font-extrabold leading-[1.1] tracking-tight text-brand-dark md:text-5xl lg:text-[3.4rem]">
          Deine Fahrschule in Potsdam-Babelsberg
        </h1>
        <div className="mt-5 lg:hidden">
          <OfferFlyer assetUrl={flyerUrl} loading="eager" />
        </div>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink/75">
          Auto, Automatik, Motorrad und B196 bei Fahrlehrern, die ruhig erklären. Theorie in einer Woche, die
          Fahrstunden planen wir gemeinsam mit dir.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => scrollToId(HOME_FORM_ID)}
            className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-xl bg-brand-strong px-7 text-lg font-bold text-white transition-colors hover:bg-brand-strong/90"
          >
            Kostenlos beraten lassen
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollToId('preise')}
            className="inline-flex min-h-[56px] items-center justify-center rounded-xl border-2 border-brand-dark/15 bg-white px-7 text-lg font-semibold text-brand-dark transition-colors hover:bg-surface"
          >
            Preise ansehen
          </button>
        </div>

        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
          {FACTS.map((f) => (
            <li key={f.text} className="inline-flex items-center gap-2 text-[15px] text-ink/75">
              <f.icon className="h-4 w-4 text-brand-strong" aria-hidden="true" />
              {f.text}
            </li>
          ))}
        </ul>

      </div>

      <div className="hidden min-w-0 lg:block">
        <OfferFlyer assetUrl={flyerUrl} loading="eager" className="max-w-[400px]" />
      </div>
    </div>
  </section>
);

export default HomeHero;
