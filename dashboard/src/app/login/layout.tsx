import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";

// Same type as the home page: Inter for text, Instrument Serif italic for the blue "sticker" word.
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-login" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-sticker" });

export const metadata: Metadata = {
  title: "Sign in | Job Outreach",
  description: "Sign in to Job Outreach. Accounts are invite-only to keep the tool free of spam.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${inter.variable} ${serif.variable} font-[family-name:var(--font-login)]`}>{children}</div>;
}
