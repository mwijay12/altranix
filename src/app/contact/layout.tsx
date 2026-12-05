import type { ReactNode } from "react";
import { pageSeo } from "@/lib/seo";

export const metadata = pageSeo("/contact", "Start a project", "Tell Altraware about your website, app or business system and start a conversation with our Dar es Salaam team.");
export default function Layout({ children }: { children: ReactNode }) { return children; }
