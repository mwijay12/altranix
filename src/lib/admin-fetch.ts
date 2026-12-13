"use client";
import { getFirebaseClientAuth } from "./firebase-client.ts";
/** Attach the currently signed-in Firebase identity to protected admin requests. */
export async function adminFetch(input: string | URL, init: RequestInit = {}): Promise<Response> {
  const auth = getFirebaseClientAuth();
  if (auth) await auth.authStateReady();
  const token = auth?.currentUser ? await auth.currentUser.getIdToken() : null;
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(input, { ...init, headers, cache: "no-store" });
}
