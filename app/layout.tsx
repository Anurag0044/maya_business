import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { PageLoadProvider } from "@/context/PageLoadContext";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "MAYA Business",
  description:
    "MAYA Business is your always-on AI receptionist, lead manager and operations partner — so you can focus on what truly matters.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`} data-theme="dark" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          as="image"
          href="/videos/night_poster.webp"
          type="image/webp"
          fetchPriority="high"
        />
      </head>
      <body className="antialiased selection:bg-neutral-500/20">
        <ThemeProvider>
          <AuthProvider>
            <PageLoadProvider>{children}</PageLoadProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
