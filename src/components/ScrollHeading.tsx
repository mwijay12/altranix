import styles from "./ScrollHeading.module.css";

type ScrollHeadingProps = { first: string; accent: string; className?: string };

/** Semantic heading with a progressive scroll reveal and a drawn accent. */
export function ScrollHeading({ first, accent, className = "" }: ScrollHeadingProps) {
  return <h2 className={`${styles.heading} ${className}`}><span className={styles.mask}><span className={styles.first}>{first}</span></span>{" "}<span className={styles.mask}><span className={styles.accent}>{accent}</span></span></h2>;
}
