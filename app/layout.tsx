import type { Metadata } from "next";
import { Dela_Gothic_One, Geist, Geist_Mono, JetBrains_Mono, Yusei_Magic, Zen_Kaku_Gothic_New } from "next/font/google";
import "./globals.css";
import "./game.css";
import "./header.css";
import "./resume.css";
import "./chat.css";
import "./intro.css";
import GameLayer from "@/components/game/GameLayer";
import NowPlaying from "@/components/NowPlaying";
import Guide from "@/components/guide/Guide";
import { ThemeProvider } from "@/components/ThemeProvider";
import HeaderClient from "@/components/Header";
import SmoothScroll from "@/components/SmoothScroll";
import "lenis/dist/lenis.css";

const body = Zen_Kaku_Gothic_New({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-body" });
const display = Dela_Gothic_One({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const hand = Yusei_Magic({ weight: "400", subsets: ["latin"], variable: "--font-hand" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
  metadataBase: new URL("https://shahid-portfolio-coral.vercel.app"),
  title: "Mohammed Jameel Shahid | Fullstack Engineer",
  description:
    "Fullstack engineer building thoughtful interfaces, AI-powered platforms, and reliable systems with Next.js and Python.",
  generator: "Next.js",
  keywords: [
    "Next.js",
    "React",
    "Frontend Engineer",
    "Web Developer",
    "FastAPI",
    "Portfolio",
    "Fullstack Engineer",
    "Python",
  ],
  openGraph: {
    title: "Mohammed Jameel Shahid | Portfolio",
    description:
      "Fullstack engineer who builds web apps with Next.js and Python, and loves games, manga, books, cooking, Star Wars and Marvel.",
    url: "https://shahid-portfolio-coral.vercel.app",
    siteName: "Mohammed Jameel Shahid Portfolio",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Mohammed Jameel Shahid, fullstack engineer" }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammed Jameel Shahid | Fullstack Engineer",
    description:
      "Fullstack engineer who builds web apps with Next.js and Python, and loves games, manga, books and cooking.",
    images: ["/opengraph-image"],
  },
  icons: {
    icon: [
      { url: "/logo.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

// Runs before the first paint. A returning visit, the resume view, reduced motion and
// ?intro=off skip the opening, so the page never shows for a moment and then gets covered.
const INTRO_MODE = `(function(){var d=document.documentElement,m="full";try{var q=new URLSearchParams(location.search).get("intro");
if(location.pathname!=="/"||q==="off"||matchMedia("(prefers-reduced-motion: reduce)").matches)m="off";
else if(q==="replay")m="full";
else if(sessionStorage.getItem("shahid-intro-v2"))m="off";
else{var s=localStorage.getItem("shahid-intro-seen");if(s&&Date.now()-Number(s)<30*864e5)m="quick"}}catch(e){m="off"}
d.dataset.intro=m})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_MODE }} />
        <noscript><style>{".intro{display:none!important}html{overflow:auto!important}"}</style></noscript>
      </head>
      <body
        className={`${body.variable} ${display.variable} ${hand.variable} ${mono.variable} ${geist.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <SmoothScroll />
          <a href="#top" className="skip-link">Skip to content</a>
          <HeaderClient />
          {children}
          <GameLayer />
          <NowPlaying />
          <Guide />
        </ThemeProvider>
      </body>
    </html>
  );
}
