"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { DURATION, EASE_EXPO, EASE_OUT } from "@/lib/motion";
import styles from "./RouteCurtain.module.css";

const titles: Record<string, [string, string]> = {
  "/": ["Nyumbani", "HOME"], "/about": ["Sisi", "THE STUDIO"],
  "/services": ["Huduma", "SERVICES"], "/platforms": ["Mifumo", "PLATFORMS"],
  "/impact": ["Kazi", "SELECTED WORK"], "/pricing": ["Bei", "PRICING"],
  "/process": ["Safari", "OUR PROCESS"], "/contact": ["Tuongee", "START A PROJECT"],
};
const isStudioPage = (path: string) => Boolean(titles[path]) && path !== "/";
const motionAllowed = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const NavigationContext = createContext<((href: string) => boolean) | null>(null);

/** Only primary navigation is delayed; normal links, history, and forms keep native Next behavior. */
export function TransitionLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string }) {
  const navigate = useContext(NavigationContext);
  return <Link href={href} {...props} onNavigate={event => {
    if (navigate?.(href)) event.preventDefault();
  }} />;
}

export function RouteCurtain({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const curtain = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const previous = useRef(pathname);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const watchdog = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frame = useRef<number | null>(null);
  const finish = useCallback(() => {
    if (curtain.current) curtain.current.dataset.phase = "reveal";
  }, []);
  const setTitle = useCallback((path: string) => {
    const [word, label] = titles[path] ?? ["Altraware", "DIGITAL STUDIO"];
    if (wordRef.current) wordRef.current.textContent = word;
    if (labelRef.current) labelRef.current.textContent = `ALTRAWARE · ${label}`;
  }, []);

  const navigate = useCallback((href: string) => {
    if (!isStudioPage(href) || href === pathname || !motionAllowed()) {
      if (timer.current) { clearTimeout(timer.current); timer.current = null; }
      if (watchdog.current) { clearTimeout(watchdog.current); watchdog.current = null; }
      if (frame.current !== null) { cancelAnimationFrame(frame.current); frame.current = null; }
      if (curtain.current) curtain.current.dataset.phase = "idle";
      return false;
    }
    if (timer.current) clearTimeout(timer.current);
    if (watchdog.current) clearTimeout(watchdog.current);
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    setTitle(href);
    if (curtain.current) curtain.current.dataset.phase = "cover";
    timer.current = setTimeout(() => { router.push(href); timer.current = null; }, DURATION.ui * 1000);
    // A failed or stalled navigation must never leave a curtain on screen.
    watchdog.current = setTimeout(finish, 3000);
    return true;
  }, [finish, pathname, router, setTitle]);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (frame.current !== null) { cancelAnimationFrame(frame.current); frame.current = null; }
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (watchdog.current) { clearTimeout(watchdog.current); watchdog.current = null; }
    if (!isStudioPage(pathname) || !motionAllowed()) {
      if (curtain.current) curtain.current.dataset.phase = "idle";
      return;
    }
    setTitle(pathname);
    if (curtain.current?.dataset.phase === "cover") finish();
    else {
      // Restart the arrival animation for browser history and ordinary links.
      if (curtain.current) curtain.current.dataset.phase = "idle";
      frame.current = requestAnimationFrame(() => { frame.current = requestAnimationFrame(() => { frame.current = null; finish(); }); });
    }
  }, [pathname, finish, setTitle]);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    if (watchdog.current) clearTimeout(watchdog.current);
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  return <NavigationContext.Provider value={navigate}>
    <div ref={curtain} style={{ "--route-ui": `${DURATION.ui}s`, "--route-reveal": `${DURATION.reveal}s`, "--route-fast": `${DURATION.fast}s`, "--route-expo": `cubic-bezier(${EASE_EXPO.join(",")})`, "--route-out": `cubic-bezier(${EASE_OUT.join(",")})` } as CSSProperties} className={styles.curtain} data-phase="idle" aria-hidden="true">
      <svg className={styles.back} viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0H100V89Q50 111 0 89Z"/></svg>
      <svg className={styles.front} viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0H100V89Q50 111 0 89Z"/></svg>
      <div className={styles.label}><span ref={labelRef}>ALTRAWARE · DIGITAL STUDIO</span><strong><span ref={wordRef}>Altraware</span><i>.</i></strong><div className={styles.rule}/></div>
    </div>
    {children}
  </NavigationContext.Provider>;
}
