import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Family First-Home Planner",
  description:
    "Coordinate family first-home purchases with tax and estate planning",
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
