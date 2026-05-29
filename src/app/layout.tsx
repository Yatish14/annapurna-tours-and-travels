import type { Metadata } from "next";
import { Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ThemeRegistry from "@/components/ThemeRegistry";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Annapurna Tours and Travels | Luxury Travel & Car Bookings",
  description: "Book comfortable, safe, and affordable premium rides (Kia Carens & Kia Seltos) with professional verified drivers in India.",
  keywords: "travel booking, car rentals, Kia Carens, Kia Seltos, Annapurna travels, cab booking India",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${jetbrainsMono.variable} h-full`}>
      <body style={{ minHeight: "100%", display: "flex", flexDirection: "column", fontFamily: "var(--font-outfit), sans-serif" }}>
        <ThemeRegistry>
          {children}
        </ThemeRegistry>
      </body>
    </html>
  );
}
