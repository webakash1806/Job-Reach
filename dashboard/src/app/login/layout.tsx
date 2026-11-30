import type { Metadata } from "next";
import localFont from "next/font/local";

// Same type as the home page: Inter for text, Instrument Serif italic for the blue "sticker" word.
const inter = localFont({ src: "../fonts/inter-latin.woff2", weight: "400 600", variable: "--font-login", display: "swap" });
const serif = localFont({ src: "../fonts/instrument-serif-italic-latin.woff2", weight: "400", style: "italic", variable: "--font-sticker", display: "swap" });

export const metadata: Metadata = {
  title: "Sign in | Job Outreach",
  description: "Sign in to Job Outreach. Accounts are invite-only to keep the tool free of spam.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${inter.variable} ${serif.variable} font-[family-name:var(--font-login)]`}>{children}</div>;
}
