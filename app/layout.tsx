import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });

export const metadata: Metadata = {
  title: "Weekly review",
  description: "Helps admissions counselors see which students need them first.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${bricolage.variable}`}>
      <body className="bg-page font-sans text-[17px] leading-snug text-ink">
        <main className="mx-auto flex max-w-[1140px] flex-col gap-3 px-3.5 pt-[18px] pb-8 md:gap-4 md:px-[30px] md:pt-9 md:pb-12">
          {children}
        </main>
      </body>
    </html>
  );
}
