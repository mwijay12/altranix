"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_OUT, SPRING_SNAPPY } from "@/lib/motion";
import styles from "./preview.module.css";

export function EmailPreviewStage({ html }: { html: string }) {
  const [mode, setMode] = useState<"desktop" | "mobile">("desktop");
  const reduced = useReducedMotion();
  return <div className={styles.stage}>
    <div className={styles.modes} role="group" aria-label="Email viewport">
      {([['desktop', 'Desktop (600px)'], ['mobile', 'Mobile (375px)']] as const).map(([id, label]) => <button type="button" key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>{mode === id && <motion.i aria-hidden="true" layoutId="email-preview-mode" transition={reduced ? {duration:0} : SPRING_SNAPPY}/>}<span>{label}</span></button>)}
    </div>
    <motion.div key={mode} className={`${styles.frameWrap} ${mode === 'mobile' ? styles.mobileFrame : ''}`} initial={reduced ? false : {opacity:0}} animate={{opacity:1}} transition={reduced ? {duration:0} : {duration:DURATION.ui, ease:EASE_OUT}}>
      <iframe title="Project brief acknowledgement email preview" sandbox="" srcDoc={html} className={styles.frame}/>
    </motion.div>
  </div>;
}
