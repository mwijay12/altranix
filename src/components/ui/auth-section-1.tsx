"use client";

import { GrainGradient } from "@paper-design/shaders-react";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

type Props = {
  kind: "admin" | "client";
  onGoogle: () => void;
  onEmail?: (email: string, password: string, create: boolean) => void;
  onReset?: (email: string) => void;
  busy?: boolean;
  error?: string;
  message?: string;
  children?: ReactNode;
};

/** Shared auth layout; actions belong to the caller, not the visual component. */
export default function AuthSectionOne({kind,onGoogle,onEmail,onReset,busy,error,message,children}: Props) {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [create,setCreate]=useState(false);
  const [animate,setAnimate]=useState(false);
  useEffect(()=>{const mq=window.matchMedia("(prefers-reduced-motion: reduce)");const update=()=>setAnimate(!mq.matches);update();mq.addEventListener("change",update);return()=>mq.removeEventListener("change",update);},[]);
  function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();onEmail?.(email.trim(),password,create);}
  return <section className="min-h-screen bg-[#f5f3f0] p-3 text-[#171717] antialiased sm:p-4">
    <div className="grid min-h-[calc(100vh-2rem)] gap-3 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="flex min-w-0 flex-col rounded-2xl border border-black/10 bg-[#fffefa] px-6 py-7 sm:px-12 lg:px-14 xl:px-20">
        <div className="flex items-center justify-between gap-4 text-sm"><Link href="/" className="font-bold tracking-tight text-xl">altraware<span className="text-[#eb5b30]">.</span></Link><Link href="/" className="inline-flex items-center gap-2 text-black/55 hover:text-black"><ArrowLeft size={15}/> Back to site</Link></div>
        <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center py-14 lg:py-20">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[.18em] text-[#d85730]">{kind === "admin" ? "Altraware · Team access" : "Altraware · Client space"}</p>
          <h1 className="text-4xl font-semibold tracking-[-.055em] sm:text-5xl">{kind === "admin" ? "Welcome back, team." : create ? "Let’s get started." : "Welcome back."}</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-black/55 sm:text-lg">{kind === "admin" ? "A thoughtful space to manage the work behind the work." : "Your projects, documents and conversations, all in one place."}</p>
          {children ?? <div className="mt-10 space-y-5">
            <button type="button" onClick={onGoogle} disabled={busy} className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-black/20 bg-white px-4 text-sm font-semibold transition hover:bg-black/[.03] disabled:opacity-50"><GoogleIcon/> {busy ? "Please wait…" : "Continue with Google"}</button>
            {kind === "admin" ? <p className="flex items-center gap-2 text-sm text-black/50"><ShieldCheck size={16}/> Only authorized team Google accounts can enter.</p> : <>
              <div className="flex items-center gap-4 text-xs font-medium uppercase tracking-wider text-black/35"><span className="h-px flex-1 bg-black/10"/>or with email<span className="h-px flex-1 bg-black/10"/></div>
              <form onSubmit={submit} className="space-y-4">
                <label className="block text-sm font-medium">Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="mt-2 block h-12 w-full rounded-xl border border-black/20 bg-white px-4 text-base outline-none focus:border-[#d85730] focus:ring-2 focus:ring-[#d85730]/20"/></label>
                <label className="block text-sm font-medium">Password<input required minLength={6} type="password" autoComplete={create?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password" className="mt-2 block h-12 w-full rounded-xl border border-black/20 bg-white px-4 text-base outline-none focus:border-[#d85730] focus:ring-2 focus:ring-[#d85730]/20"/></label>
                <button disabled={busy} type="submit" className="min-h-12 w-full rounded-xl bg-[#171717] px-5 font-semibold text-white transition hover:bg-[#df592e] disabled:opacity-50">{busy?"Please wait…":create?"Create account":"Sign in with email"}</button>
              </form>
              <div className="flex flex-wrap justify-between gap-3 text-sm"><button type="button" onClick={()=>setCreate(!create)} className="text-black/65 underline underline-offset-4 hover:text-black">{create?"Already have an account? Sign in":"New here? Create an account"}</button>{!create && <button type="button" disabled={!email || busy} onClick={()=>onReset?.(email.trim())} className="text-black/65 underline underline-offset-4 disabled:opacity-40">Forgot password?</button>}</div>
              <p className="text-xs leading-relaxed text-black/45">Use the same verified email as your project brief. By continuing, you agree to our <Link href="/privacy" className="underline">privacy policy</Link>.</p>
            </>}
          </div>}
          {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
          {message && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">{message}</p>}
        </div>
        <p className="text-xs text-black/40">Dar es Salaam, Tanzania · Built with care.</p>
      </div>
      <div className="relative flex min-h-[360px] overflow-hidden rounded-2xl bg-[#111] p-8 text-white sm:min-h-[440px] sm:p-12 lg:min-h-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_90%_90%,#ed6c2f_0%,transparent_55%),radial-gradient(ellipse_at_10%_15%,#96371e_0%,transparent_50%)]" aria-hidden="true" />
        {animate && <GrainGradient speed={0.6} scale={1} rotation={0} offsetX={0} offsetY={0} softness={0.5} intensity={0.5} noise={0.25} shape="corners" colors={["#FFFFFF", "#FC7819", "#FC7819", "#FFFFFF"]} colorBack="#00000000" className="absolute inset-0"/>}
        <div className="relative z-10 flex w-full flex-col justify-between"><span className="text-xs font-semibold uppercase tracking-[.2em] text-white/70">The Altraware way · 01</span><div><h2 className="max-w-xl text-5xl font-medium leading-[.98] tracking-[-.055em] sm:text-6xl xl:text-7xl">Good ideas.<br/>Even better<br/>together<span className="text-[#ffb684]">.</span></h2><p className="mt-7 max-w-sm text-sm leading-relaxed text-white/75 sm:text-base">From the first conversation to the final launch, we make meaningful things happen.</p></div><Link href="/process" className="mt-12 inline-flex w-fit items-center gap-3 rounded-xl border border-white/30 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10">Explore how we work <ArrowUpRight size={17}/></Link></div>
      </div>
    </div>
  </section>;
}
function GoogleIcon(){return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"/><path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"/></svg>}
