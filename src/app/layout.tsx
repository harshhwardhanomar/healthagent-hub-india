import type { Metadata } from "next";
import "./globals.css";
import "driver.js/dist/driver.css";

export const metadata: Metadata = {
  title: "HealthAgent Hub India",
  description:
    "A private, family-first health record and doctor-preparation app. Not a diagnosis app.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
