"use client";

import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";

let cachedApp: FirebaseApp | null = null;

export function getFirebaseClientApp(): FirebaseApp | null {
  if (typeof window === "undefined") return null;
  if (cachedApp) return cachedApp;
  const existing = getApps();
  if (existing.length > 0) {
    cachedApp = existing[0];
    return cachedApp;
  }
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
  if (!apiKey || !authDomain || !projectId || !appId) return null;

  cachedApp = initializeApp({
    apiKey,
    authDomain,
    projectId,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  });
  return cachedApp;
}

export function getFirebaseClientAuth(): Auth | null {
  const app = getFirebaseClientApp();
  return app ? getAuth(app) : null;
}

function formatFirebaseAuthError(err: unknown): string {
  const code = typeof err === "object" && err !== null && "code" in err ? String((err as { code: unknown }).code) : "";
  const host = typeof window !== "undefined" ? window.location.hostname : "this domain";
  if (code === "auth/unauthorized-domain") {
    return `Domain "${host}" is not authorized in Firebase Auth. Add it in Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "Google sign-in popup was closed before completing.";
  }
  if (code === "auth/network-request-failed") {
    return "Network error while contacting Google / Firebase Auth.";
  }
  return err instanceof Error ? err.message : "Google sign-in failed.";
}

export async function signInWithGooglePopup(): Promise<{ user: User; idToken: string } | null> {
  const auth = getFirebaseClientAuth();
  if (!auth) {
    throw new Error("Firebase client configuration is missing.");
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try {
    const cred = await signInWithPopup(auth, provider);
    const idToken = await cred.user.getIdToken(true);
    return { user: cred.user, idToken };
  } catch (err) {
    const code = typeof err === "object" && err !== null && "code" in err ? String((err as { code: unknown }).code) : "";
    if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw new Error(formatFirebaseAuthError(err));
  }
}

export async function consumeGoogleRedirectToken(): Promise<string | null> {
  const auth = getFirebaseClientAuth();
  if (!auth) return null;
  try {
    const cred = await getRedirectResult(auth);
    if (!cred?.user) return null;
    return await cred.user.getIdToken(true);
  } catch (err) {
    throw new Error(formatFirebaseAuthError(err));
  }
}

export async function signOutFirebaseClient(): Promise<void> {
  const auth = getFirebaseClientAuth();
  if (auth) {
    await signOut(auth);
  }
}
