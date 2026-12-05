import type { Metadata } from "next";
import { AppPreview } from "./preview";

export const metadata: Metadata = { title: "App preview · Altraware", robots: { index: false, follow: false } };
export default function AppPreviewPage() { return <AppPreview />; }
