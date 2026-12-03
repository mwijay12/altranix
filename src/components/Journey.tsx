"use client";

import React, { Fragment, useEffect, useRef } from "react";
import { startJourney } from "@/lib/journey";
import { JourneyHeader } from "./JourneyHeader";
import styles from "./Journey.module.css";

const INTRO_LINES = ["mizizi", "ya", "nyumbani"];
const HERO_WORD = "altraware";
const HERO_LINE =
  "Dar es Salaam · 6.7924° S — Websites, mobile apps & business systems.";
const PORTAL_COPY = {
  left: [
    "Rooted in Dar es Salaam.",
    "M-Pesa native, Kiswahili-first",
    "and offline-ready on 2G.",
  ],
  title: ["your vision,", "brought to life."],
  right: [
    "From websites to Faida POS,",
    "we engineer systems that",
    "run your whole business.",
  ],
};

export function Journey() {
  const journey = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const header = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const portalCopy = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      !journey.current ||
      !stage.current ||
      !canvas.current ||
      !header.current ||
      !introRef.current ||
      !hero.current ||
      !portalCopy.current ||
      !note.current
    ) {
      return;
    }

    const parts = {
      journey: journey.current,
      stage: stage.current,
      canvas: canvas.current,
      header: header.current,
      intro: introRef.current,
      hero: hero.current,
      portalCopy: portalCopy.current,
      note: note.current,
      lines: [...introRef.current.children] as HTMLElement[],
    };
    return startJourney(
      parts,
      HERO_WORD,
      "/images/dar-studio-engineers.png"
    );
  }, []);

  return (
    <section
      ref={journey}
      id="top"
      className={styles.journey}
      aria-label="Altraware Technology — Mizizi ya nyumbani. Ufundi wa dunia."
    >
      <div ref={stage} className={styles.stage}>
        <canvas ref={canvas} className={styles.light} aria-hidden="true" />
        <JourneyHeader ref={header} />
        <div ref={introRef} className={styles.intro}>
          {INTRO_LINES.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
        <div ref={hero} className={styles.hero}>
          <h1 className={styles.heroTitle}>{HERO_WORD}</h1>
          <p className={styles.heroLine}>{HERO_LINE}</p>
        </div>
        <div ref={portalCopy} className={styles.portalCopy}>
          <div className={`${styles.aside} ${styles.left}`}>
            <span className={styles.asideTag}>01 · DAR ES SALAAM</span>
            <p className={styles.asideBody}>{lines(PORTAL_COPY.left)}</p>
          </div>
          <h2 className={styles.portalTitle}>{lines(PORTAL_COPY.title)}</h2>
          <div className={`${styles.aside} ${styles.right}`}>
            <span className={styles.asideTag}>02 · ENGINEERING</span>
            <p className={styles.asideBody}>{lines(PORTAL_COPY.right)}</p>
          </div>
        </div>
        <div ref={note} className={styles.note}>
          Scroll to drift into our craft <span>↓</span>
        </div>
      </div>
    </section>
  );
}

const lines = (parts: string[]) =>
  parts.map((part, i) => (
    <Fragment key={part}>
      {i > 0 && <br />}
      {part}
    </Fragment>
  ));
