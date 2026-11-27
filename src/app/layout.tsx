import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, JetBrains_Mono, Press_Start_2P } from "next/font/google";
import "./globals.css";

const pixel = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-press-start",
  display: "swap",
});

const terminal = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-terminal",
  display: "swap",
});

const letter = Cormorant_Garamond({
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-letter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gift Flor",
  description: "Buquês ASCII animados — arranjos florais paramétricos com dedicatória.",
  openGraph: {
    title: "Gift Flor",
    description: "Buquês ASCII animados com dedicatória e presets florais.",
  },
};

export const viewport: Viewport = {
  themeColor: "#07060d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${pixel.variable} ${terminal.variable} ${letter.variable} h-full antialiased`}
    >
      <body className="h-dvh overflow-hidden">{children}</body>
    </html>
  );
}
