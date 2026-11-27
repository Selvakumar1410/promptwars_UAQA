import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VayuMitra • Urban Air Quality Assistant for Indian Families",
  description:
    "GenAI-powered urban air quality assistant combining live CPCB NAQI metrics with personalized low-emission routines, indoor air hacks, and sustainable alternatives.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-slate-50 text-slate-900">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

