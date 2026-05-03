import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const interFont = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfairFont = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["italic"],
  weight: ["500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "HelixDesk",
    template: "%s | HelixDesk",
  },
  description:
    "HelixDesk is an enterprise-grade ticketing platform for requesters, agents, and admins.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${interFont.variable} ${playfairFont.variable} h-full antialiased scroll-smooth scroll-pt-[104px]`}
    >
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  );
}
