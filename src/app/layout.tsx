import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "See Your Transformation — AI Fitness Preview",
  description:
    "Answer a few questions, upload two photos, and get a private AI-generated preview of your goal physique — plus a free strategy call with a coach.",
  openGraph: {
    title: "See Your Transformation — AI Fitness Preview",
    description:
      "A private, AI-generated preview of your goal physique based on your own photos.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
