import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TalentAI – Intelligent Resume Screening",
  description: "AI-powered resume screening, candidate ranking, and skill gap analysis platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
