import type { Metadata, Viewport } from "next";
import { Golos_Text, Literata } from "next/font/google";
import "./globals.css";

const golos = Golos_Text({
  subsets: ["cyrillic", "latin"],
  variable: "--font-golos",
  display: "swap",
});

const literata = Literata({
  subsets: ["cyrillic", "latin"],
  variable: "--font-literata",
  style: ["normal", "italic"],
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
  themeColor: "#1e3a31",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      data-scroll-behavior="smooth"
      className={`${golos.variable} ${literata.variable} bg-background`}
    >
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
