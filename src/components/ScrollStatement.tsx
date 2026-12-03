import styles from "./ScrollStatement.module.css";

type ScrollStatementProps = {
  eyebrow: string;
  lines: [string, string, string];
  description: string;
  number: string;
};

/** A readable editorial interlude. Scroll motion is a progressive enhancement. */
export function ScrollStatement({ eyebrow, lines, description, number }: ScrollStatementProps) {
  return <section className={styles.statement}>
    <div className={styles.inner}>
      <div className={styles.meta}><span>{eyebrow}</span><span>{number} / ALTRAWARE</span></div>
      <div className={styles.content}>
        <h2 className={styles.heading}>{lines.map((line, index) => <span className={styles.line} key={line}><span className={index === 1 ? styles.accent : undefined}>{line}</span></span>)}</h2>
        <div className={styles.detail}><div className={styles.orbit} aria-hidden="true"><span/><span/><i>✳</i></div><p>{description}</p></div>
      </div>
      <div className={styles.track} aria-hidden="true"><span/></div>
    </div>
  </section>;
}
