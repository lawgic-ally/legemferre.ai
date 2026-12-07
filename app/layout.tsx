import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Legem Ferre — AI standards, built in the open",
  description:
    "An independent public-interest commons for developing, debating, and adopting voluntary standards for AI.",
  applicationName: "Legem Ferre",
  openGraph: {
    title: "Legem Ferre — AI standards, built in the open",
    description:
      "Help shape voluntary AI standards through open proposals, expert review, and accountable decisions.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
