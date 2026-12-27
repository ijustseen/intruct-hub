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
    default: "Intruct — Community project directory",
    template: "%s — Intruct",
  },
  description:
    "Intruct is a developer community and directory of projects maintained by ijustseen, Gandalf-Rus, and other contributors — fast, simple, and genuinely useful software.",
  keywords: [
    "Intruct",
    "developer community",
    "open source",
    "ijustseen",
    "Gandalf-Rus",
    "StudiWohnkarte",
    "Intruct AI",
    "AI learning",
    "student housing Austria",
  ],
  authors: [
    { name: "ijustseen", url: "https://github.com/ijustseen" },
    { name: "Gandalf-Rus", url: "https://github.com/Gandalf-Rus" },
    { name: "Intruct Community", url: "https://github.com/intruct" },
  ],
  openGraph: {
    title: "Intruct — Community project directory",
    description:
      "A community directory of projects maintained by ijustseen, Gandalf-Rus, and others.",
    type: "website",
    siteName: "Intruct",
  },
  twitter: {
    card: "summary_large_image",
    title: "Intruct",
    description:
      "A community directory of projects maintained by ijustseen, Gandalf-Rus, and others.",
  },
};

const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var theme = stored || 'dark';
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
