import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./Providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: "Librigo — Smart Library Management",
  description:
    "Experience a seamless, digitally-integrated library environment. Smart seat tracking, instant digital catalogs, and contactless check-ins.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-[var(--font-inter)]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
