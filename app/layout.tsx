import type { Metadata, Viewport } from "next";
import "@fontsource-variable/urbanist";
import "@fontsource-variable/figtree";
import "./globals.css";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: `${site.name}'s story`,
  description: site.intro,
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#eef0fb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
