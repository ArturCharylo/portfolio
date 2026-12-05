import type { Metadata } from "next";
import { Space_Grotesk, Manrope } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar/Navbar";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Artur Charyło — Cloud & DevOps Engineer",
    template: "%s | Artur Charyło",
  },
  description:
    "Portfolio of Artur Charyło, Cloud & DevOps Engineer specializing in Kubernetes, Terraform, CI/CD pipelines, DevSecOps, and high-performance Rust/WASM systems.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${manrope.variable}`}>
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
