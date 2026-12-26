import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { announceId } from "@/components/announceId";
import { SaveMessages } from "@/components/saving/SaveMessages";
import { WaitingSaves } from "@/components/saving/WaitingSaves";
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
        <WaitingSaves>
          <SaveMessages>
            <main className="mx-auto flex max-w-[1140px] flex-col gap-3 px-3.5 pt-2.5 pb-8 lg:gap-4 lg:px-[30px] lg:pt-7 lg:pb-12">
              {children}
            </main>
          </SaveMessages>
        </WaitingSaves>
        <p id={announceId} role="status" className="sr-only" />
      </body>
    </html>
  );
}
