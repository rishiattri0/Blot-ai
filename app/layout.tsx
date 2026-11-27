import type { Metadata, Viewport } from "next";
import { Archivo, Caveat, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Blot — a small ink creature who listens",
  description:
    "Blot is a tiny ink creature on a piece of paper. Say the thing. Nothing is saved, nothing is analysed, and you can burn the whole conversation when you're done.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F2F0EA",
};

const themeBoot = `(function(){try{var t=localStorage.getItem("blot-theme");if(t==="ink"){document.documentElement.dataset.theme="ink";}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="paper">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body
        className={`${archivo.variable} ${jetbrains.variable} ${caveat.variable} antialiased`}
      >
        <div className="grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
