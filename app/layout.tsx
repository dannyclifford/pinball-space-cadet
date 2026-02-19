import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { ConvexClientProvider } from "@/components/convex-client-provider";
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
  title: "3D Pinball: Space Cadet",
  description:
    "Play the classic 3D Pinball Space Cadet game from Windows XP, right in your browser. Compiled to WebAssembly for authentic gameplay.",
  keywords: [
    "pinball",
    "space cadet",
    "windows xp",
    "retro",
    "wasm",
    "browser game",
  ],
  openGraph: {
    title: "3D Pinball: Space Cadet",
    description: "The classic Windows XP pinball game, now in your browser.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black text-white`}
      >
        <ConvexClientProvider>
          {children}
          <Toaster
            theme="dark"
            position="bottom-center"
            toastOptions={{
              style: {
                background: "rgba(15, 15, 15, 0.95)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#fff",
              },
            }}
          />
        </ConvexClientProvider>
      </body>
    </html>
  );
}
