import type { Metadata } from "next";
import { Geist_Mono, Outfit } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { AnimatedBackground } from "@/components/layout/animated-background";
import { RouteTransitions } from "@/components/layout/route-transitions";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();

export const metadata: Metadata = {
  ...(appUrl ? { metadataBase: new URL(appUrl) } : {}),
  title: {
    default: "Codenza — AI • Software • Solutions",
    template: "%s | Codenza",
  },
  description:
    "AI & Software Solutions platform. Project-based tech learning, internships, and verified certificates.",
  keywords: ["codenza", "ai", "software", "solutions", "internships", "students", "courses", "certification"],
  openGraph: {
    title: "Codenza — AI • Software • Solutions",
    description: "Build your career with AI, software solutions, and structured online internships",
    type: "website",
    images: [{ url: "/codenza.jpeg", width: 512, height: 512, alt: "Codenza" }],
  },
  icons: {
    icon: [{ url: "/codenza.jpeg", type: "image/jpeg" }],
    apple: [{ url: "/codenza.jpeg", type: "image/jpeg" }],
    shortcut: "/codenza.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${outfit.variable} ${geistMono.variable} min-h-screen antialiased`}>
        <AppProviders>
          <AnimatedBackground />
          <RouteTransitions>{children}</RouteTransitions>
        </AppProviders>
      </body>
    </html>
  );
}
