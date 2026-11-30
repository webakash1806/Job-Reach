import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { SwRegister } from "@/components/sw-register";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

// Fonts ship with the app (Latin subset from Google Fonts), so the build never has to reach Google:
// a server build can get font links next/font/google cannot read, which fails the whole build.
const geistSans = localFont({ src: "./fonts/geist-latin.woff2", weight: "100 900", variable: "--font-geist-sans", display: "swap" });
const geistMono = localFont({ src: "./fonts/geist-mono-latin.woff2", weight: "100 900", variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Job Outreach",
  description: "Collect recruiter emails from LinkedIn and send your CV on a schedule.",
  applicationName: "Job Outreach",
  // iPhone and iPad: Share > Add to Home Screen opens full screen, under a see-through status bar
  appleWebApp: { capable: true, title: "Outreach", statusBarStyle: "black-translucent" },
};

// viewportFit cover: the app draws to the screen edges and uses env(safe-area-inset-*) itself
export const viewport: Viewport = { themeColor: "#0a0a0a", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster richColors position="bottom-right" />
          <SwRegister />
        </ThemeProvider>
      </body>
    </html>
  );
}
