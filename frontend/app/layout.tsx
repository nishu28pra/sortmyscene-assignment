import type { Metadata } from "next";
import { Bebas_Neue, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Marquee voice — big, condensed, used sparingly for event titles & headers
const display = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

// Everyday voice — body copy, labels, buttons
const body = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
});

// Ticket-stub voice — seat codes, prices, countdowns, anything printed
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Front Row — Book Your Seats",
  description: "Reserve and book event tickets online",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="bg-[var(--color-curtain)] text-[var(--color-paper)] antialiased font-[family-name:var(--font-body)]">
        {children}
      </body>
    </html>
  );
}