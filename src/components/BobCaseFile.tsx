"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  COMMUNICATION,
  PIPELINE,
  TOOLING,
  AI_NOTE,
  WORK,
  RESULTS,
  BOB_SITE_URL,
  BOB_SITE_SSL_OK,
} from "@/content/bobCaseFile";

function SiteGallery() {
  const [side, setSide] = useState<"after" | "before">("after");
  const [index, setIndex] = useState(0);
  const shots = WORK.filter((item) => item.side === side);
  const photo = shots[index];
  return (
    <section aria-label="Website comparison" className="site-gallery">
      <div className="shot-controls">
        <div>{(["before", "after"] as const).map((value) => (
          <button type="button" key={value} aria-pressed={side === value} onClick={() => {
            if (side === value) return;
            const match = ["home", "services", "networking", "footer"].find(k => photo.src.includes(k));
            setIndex(match ? Math.max(0, WORK.filter(s => s.side === value).findIndex(s => s.src.includes(match))) : 0);
            setSide(value);
          }}>{value === "after" ? "After" : "Before"}</button>
        ))}</div>
        <div>
          <button type="button" aria-label="Previous screenshot" onClick={() => setIndex((index + shots.length - 1) % shots.length)}>←</button>
          <span aria-live="polite">{index + 1} / {shots.length}</span>
          <button type="button" aria-label="Next screenshot" onClick={() => setIndex((index + 1) % shots.length)}>→</button>
        </div>
      </div>
      <figure>
        <a href={photo.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size image: ${photo.alt}`}>
          <Image unoptimized src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} className="h-full w-full object-contain" />
        </a>
        <figcaption>{photo.caption}</figcaption>
      </figure>
      <div className="shot-strip">
        {shots.map((s, i) => <button type="button" key={s.src} aria-label={s.caption} aria-pressed={index === i} onClick={() => setIndex(i)}>
          <Image unoptimized src={s.src} alt="" width={s.width} height={s.height} className="h-full w-full object-cover object-top" />
        </button>)}
      </div>
    </section>
  );
}

export function BobCaseFile({
  open,
  onClose,
  returnFocusTo,
}: {
  open: boolean;
  onClose: () => void;
  returnFocusTo?: HTMLElement | null;
}) {
  const [rendered, setRendered] = useState(open);
  const [entered, setEntered] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  // a click beside the case file's content closes it; press and release must both land there
  const pressedOutside = useRef(false);

  if (open && !rendered) setRendered(true);
  if (!open && entered) setEntered(false);

  useEffect(() => {
    if (!open || !rendered) return;
    opener.current = returnFocusTo ?? document.activeElement;
    const raf = requestAnimationFrame(() => {
      setEntered(true);
      closeRef.current?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [open, rendered, returnFocusTo]);

  useEffect(() => {
    if (open || !rendered) return;
    const t = setTimeout(() => setRendered(false), 300);
    return () => clearTimeout(t);
  }, [open, rendered]);

  // Keep keyboard and screen-reader focus inside the dialog: everything else on
  // the page is inert while it is open. Focus goes back to the opener after.
  useEffect(() => {
    if (!rendered) return;
    const dialog = dialogRef.current;
    const others = [...document.body.children].filter((el) => el !== dialog);
    others.forEach((el) => el.setAttribute("inert", ""));
    return () => {
      others.forEach((el) => el.removeAttribute("inert"));
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [rendered]);

  useEffect(() => {
    if (!rendered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [rendered, onClose]);

  if (!rendered) return null;

  return createPortal(
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Bob The Tech Guy case file" className="fixed inset-0 z-[100]">
      <div aria-hidden="true" className={`absolute inset-0 bg-void transition-opacity duration-200 ease-out ${entered ? "opacity-100" : "opacity-0"}`} />
      <div aria-hidden="true" className={`stars absolute inset-0 transition-opacity duration-200 ${entered ? "opacity-40" : "opacity-0"}`} />

      <div
        style={{ pointerEvents: entered ? "auto" : "none" }}
        onPointerDown={(e) => { pressedOutside.current = e.target === e.currentTarget; }}
        onClick={(e) => {
          if (pressedOutside.current && e.target === e.currentTarget) onClose();
          pressedOutside.current = false;
        }}
        className={`relative z-10 h-full overflow-y-auto px-4 py-6 transition-opacity ease-out sm:py-10 ${
          entered ? "opacity-100 duration-200 delay-150" : "opacity-0 duration-100"
        }`}
      >
        <div className="folio bob-story mx-auto max-w-3xl bg-void p-5 sm:p-8">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="px-label text-[12px] text-lavender">Freelance software engineer · Aug 2026 – present</p>
              <h2 className="mt-2 font-display text-[34px] font-extrabold uppercase leading-none text-starlight sm:text-[44px]">Bob The Tech Guy</h2>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="px-label shrink-0 py-2 text-[12px] text-starlight hover:text-lavender"
            >
              Close &#x2715;
            </button>
          </div>

          <p className="story-lead">Bob repairs computers in Virginia and New Jersey. I rebuilt his WordPress site so customers could find their town, check what he fixes and call him from a phone.</p>
          <SiteGallery />
          <section className="mb-10">
            <h3>Running the Amazon store</h3>
            <div className="space-y-3 text-[16px] leading-[1.6] text-mist">
              <p>Bob and his wife used to check three separate tools to decide what to reorder and which prices to review. I built a Python pipeline that combines exports from Seller Central, 3PMercury and SmartRepricer into one interactive JavaScript dashboard.</p>
              <p>The dashboard shows what needs attention first. It flags stock that needs reordering and checks new prices against costs. Bob and his wife save over $4,000 a month with those checks automated.</p>
            </div>
            <p className="mt-5 mb-3 text-sm text-lavender">These screenshots use sample data. Select one to see it full size.</p>
            {[
              { id: "priorities", height: 810, alt: "Priorities dashboard with filters and a ranked list of stock and pricing tasks", caption: "Priorities · A sold-out item and a price below break-even move to the top of the queue." },
              { id: "stock", height: 902, alt: "Stock watch with days to the next storage fee and remaining days of supply", caption: "Stock watch · Compare storage deadlines with sales pace, inbound units and days of stock left." },
            ].map(({ id, height, alt, caption }) => (
              <figure key={id} className="mb-5 overflow-hidden border border-indigo">
                <a className="block focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-indigo" href={`/images/bob/ops-${id}.png`} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size ${id} dashboard in a new tab`}>
                  <Image src={`/images/bob/ops-${id}.png`} width={1140} height={height} unoptimized alt={alt} className="block h-auto w-full cursor-zoom-in" />
                </a>
                <figcaption className="px-3 py-2 text-sm text-mist">{caption}</figcaption>
              </figure>
            ))}
          </section>
          <details className="story-detail">
            <summary>Working with Bob</summary>
            <div className="grid gap-3 sm:grid-cols-2">
              {COMMUNICATION.map((c) => (
                <div key={c.title} className="border border-indigo bg-deep px-4 py-4">
                  <p className="px-label text-[12px] text-lavender">{c.title}</p>
                  <p className="mt-2 text-[15px] leading-[1.6] text-mist">{c.detail}</p>
                </div>
              ))}
            </div>
          </details>
          <details className="story-detail">
            <summary>How I ship changes</summary>
            <ol className="grid gap-2 sm:grid-cols-4">
              {PIPELINE.map((s, i) => (
                <li
                  key={s.label}
                  className={`border px-3 py-3 ${s.test ? "border-lavender bg-deep" : "border-indigo"}`}
                >
                  <p className={`px-label text-[12px] ${s.test ? "text-starlight" : "text-lavender"}`}>
                    {String(i + 1).padStart(2, "0")} {s.label}
                  </p>
                  <p className="mt-1 text-[14px] leading-snug text-mist">{s.detail}</p>
                </li>
              ))}
            </ol>
          </details>
          <details className="story-detail">
            <summary>Tools I used</summary>
            <div className="grid gap-3 sm:grid-cols-3">
              {TOOLING.map((t) => (
                <div key={t.name} className="border border-indigo px-4 py-3">
                  <p className="px-label text-[12px] text-lavender">{t.name}</p>
                  <p className="mt-1 text-[14px] leading-snug text-mist">{t.detail}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[13px] text-mist">{AI_NOTE}</p>
          </details>

          <section className="mt-8">
            <h3>Website results</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {RESULTS.map((r) => (
                <div key={r.label} className="border border-indigo px-4 py-4">
                  <p className="font-display text-[40px] font-extrabold leading-none text-starlight">{r.value}</p>
                  <p className="px-label mt-2 text-[12px] text-lavender">{r.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a
                href={BOB_SITE_URL}
                aria-describedby={BOB_SITE_SSL_OK ? undefined : "bob-ssl-note-casefile"}
                target="_blank"
                rel="noopener noreferrer"
                className="px-btn"
              >
                See it live &#8599;
              </a>
              {!BOB_SITE_SSL_OK && (
                <span id="bob-ssl-note-casefile" className="text-[13px] text-mist">
                  SSL certificate pending — the browser may warn you
                </span>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
}
