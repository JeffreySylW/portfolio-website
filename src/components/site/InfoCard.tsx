"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { EXPERIENCE_CARDS, ME_CARD, type CardId } from "@/content/cards";

/** A pixel-framed native <dialog>, like the NASA card: Escape or a click outside closes it. */
function CardDialog({ labelId, onClose, returnFocusTo, children }: { labelId: string; onClose: () => void; returnFocusTo: HTMLElement | null; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const isOutside = (e: { target: EventTarget; clientX: number; clientY: number }) => {
    const d = dialog.current;
    if (!d || e.target !== d) return false;
    const r = d.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={labelId}
      onPointerDown={(e) => { pressedOutside.current = isOutside(e); }}
      onClick={(e) => {
        if (pressedOutside.current && isOutside(e)) dialog.current?.close();
        pressedOutside.current = false;
      }}
      onClose={() => {
        returnFocusTo?.focus();
        onClose();
      }}
      className="deep-dialog folio m-auto max-h-[92dvh] w-[min(46rem,calc(100%-1rem))] overflow-y-auto bg-void p-5 text-starlight sm:p-8"
    >
      <div className="folio-top">
        <span aria-hidden="true" className="planet-mark" style={{backgroundImage: labelId === "me-title" ? "url(/textures/galaxy/milkyway-900.webp)" : `url(/textures/planets/${labelId.split("-")[0]}.webp)`}} />
        <button type="button" onClick={() => dialog.current?.close()} className="px-label py-2 text-[12px] text-starlight hover:text-lavender">
          Close &#x2715;
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function MeCard({ onClose, returnFocusTo }: { onClose: () => void; returnFocusTo: HTMLElement | null }) {
  const [main, ...more] = ME_CARD.photos;
  return (
    <CardDialog labelId="me-title" onClose={onClose} returnFocusTo={returnFocusTo}>
      <p className="px-label text-[12px] text-lavender">Richmond, Virginia</p>
      <h2 id="me-title" className="mt-2 font-display text-[44px] font-extrabold uppercase leading-none sm:text-[60px]">
        {ME_CARD.title}
      </h2>
      <p className="mt-4 max-w-[34rem] text-[18px] leading-[1.55] text-mist">{ME_CARD.lead}</p>
      <figure className="m-0 mt-6 border border-indigo">
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized webp copies */}
        <img
          src={main.src}
          srcSet={`${main.small} 560w, ${main.src} 1040w`}
          sizes="(min-width: 768px) 640px, calc(100vw - 3rem)"
          width={main.width}
          height={main.height}
          alt={main.alt}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full bg-deep"
        />
      </figure>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {more.map((p) => (
          <figure key={p.src} className="m-0 overflow-hidden border border-indigo">
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized webp copies */}
            <img
              src={p.small}
              srcSet={`${p.small} ${p.width > p.height ? 560 : 400}w, ${p.src} ${p.width}w`}
              sizes="(min-width: 768px) 320px, calc(50vw - 2rem)"
              width={p.width}
              height={p.height}
              alt={p.alt}
              loading="lazy"
              decoding="async"
              className="block aspect-[4/3] h-auto w-full bg-deep object-cover"
            />
          </figure>
        ))}
      </div>
    </CardDialog>
  );
}

export function ExperienceCard({ id, onClose, returnFocusTo }: { id: CardId; onClose: () => void; returnFocusTo: HTMLElement | null }) {
  const c = EXPERIENCE_CARDS[id];
  const tools = "tools" in c ? c.tools : undefined;
  const link = "link" in c ? c.link : undefined;
  const photos = "photos" in c ? c.photos : undefined;
  return (
    <CardDialog labelId={`${id}-title`} onClose={onClose} returnFocusTo={returnFocusTo}>
      <p className="px-label text-[12px] text-lavender">{c.dates}</p>
      <h2 id={`${id}-title`} className="mt-2 font-display text-[36px] font-extrabold uppercase leading-none sm:text-[48px]">
        {c.title}
      </h2>
      <p className="role-line">{c.role}</p>
      <p className="story-lead mt-5 max-w-[38rem] text-[17px] leading-[1.6] text-mist">{c.summary}</p>
      {id === "aspire" && (
        <figure className="fusion">
          <svg viewBox="0 0 510 132" role="img" aria-label="Illustration of camera pixels and LiDAR points aligned into one training example">
            <defs>
              <pattern id="pix" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#304558" /></pattern>
              <g id="frame"><rect width="120" height="82" rx="4" fill="url(#pix)" /><path d="M18 82 L55 36 H65 L102 82" fill="#7698a8"/><path d="M60 82V40" stroke="#ebddc4" strokeDasharray="9 7" strokeWidth="3"/></g>
              <g id="points">{Array.from({length: 88},(_,i) => <circle key={i} cx={60+(i%2?1:-1)*(5+(i%22)*2.42)} cy={34+(i%22)*1.94-(i%7)*3} r="1.45" fill="#8ce8d6"/>)}</g>
            </defs>
            <g transform="translate(12 8)"><use href="#frame"/></g>
            <g transform="translate(194 8)"><use href="#points"/></g>
            <g transform="translate(376 8)"><use href="#frame"/><use href="#points"/></g>
            <g fill="currentColor" fontSize="15" textAnchor="middle"><text x="72" y="117">Camera</text><text x="254" y="117">LiDAR</text><text x="436" y="117">Aligned data</text><text x="164" y="55">+</text><text x="345" y="55">→</text></g>
          </svg>
          <figcaption>How I prepared the training data · Illustration</figcaption>
        </figure>
      )}
      {tools && (
        <ul aria-label="Coursework and tools" className="tools-line">
          {tools.map((t) => (
            <li key={t} className="px-label border border-indigo px-2.5 py-1.5 text-[12px] text-starlight">{t}</li>
          ))}
        </ul>
      )}
      {photos && (
        <div className="rob-shelf">
          {photos.map((p) => (
            <figure key={p.src} className="m-0 overflow-hidden border border-indigo">
              {/* eslint-disable-next-line @next/next/no-img-element -- already sized webp copies */}
              <img
                src={p.src}
                width={p.width}
                height={p.height}
                alt={p.alt}
                loading="lazy"
                decoding="async"
                className={p.height > p.width
                  ? "book-art"
                  : "block aspect-[4/3] h-auto w-full bg-deep object-cover object-top"}
              />
              <figcaption className="px-label px-3 py-2 text-[12px] text-lavender">{p.caption}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {link && (
        <a href={link.href} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block py-2 text-[16px] text-starlight underline underline-offset-4 hover:text-lavender">
          {link.label}
        </a>
      )}
    </CardDialog>
  );
}
