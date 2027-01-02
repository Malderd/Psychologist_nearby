import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["cyrillic", "latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["cyrillic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Наталья Паэглис — психолог и нейротренер",
    template: "%s · Наталья Паэглис",
  },
  description:
    "Психолог и нейротренер для женщин 40+. Помогаю справиться с тревожностью, выгоранием и ощущением потери себя. Бесплатная диагностическая сессия.",
};

export const viewport: Viewport = {
  themeColor: "#0f211c",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${manrope.variable} bg-background`}
    >
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
