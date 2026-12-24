import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Weekly review",
  description: "Helps admissions counselors see which students need them first.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="bg-stone-50 text-stone-900">{children}</body>
    </html>
  );
}
