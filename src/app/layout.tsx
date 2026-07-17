import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://intruct.com"),
  title: {
    default: "Intruct — Building software that solves real problems",
    template: "%s — Intruct",
  },
  description:
    "Intruct is an independent software studio creating modern digital products. From AI-powered learning tools to practical everyday services, we build software that is fast, simple, and genuinely useful.",
  keywords: [
    "Intruct",
    "software studio",
    "StudiWohnkarte",
    "Intruct AI",
    "AI learning",
    "student housing Austria",
  ],
  authors: [{ name: "Intruct" }],
  openGraph: {
    title: "Intruct — Building software that solves real problems",
    description:
      "An independent software studio creating modern digital products — fast, simple, and genuinely useful.",
    type: "website",
    siteName: "Intruct",
  },
  twitter: {
    card: "summary_large_image",
    title: "Intruct",
    description:
      "An independent software studio creating modern digital products.",
  },
};

const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored || (prefersDark ? 'dark' : 'light');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
