import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/providers";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Pursue — Student Outreach Platform",
  description:
    "Build your student profile once, get a polished CV instantly, and send AI-crafted personalised emails to professors — all in one place.",
  keywords: ["student CV", "professor outreach", "research application", "academic portfolio"],
  openGraph: {
    title: "Pursue — Student Outreach Platform",
    description: "From no CV to 10 personalised professor emails in minutes.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn(geistSans.variable, geistMono.variable, "font-sans")}>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
