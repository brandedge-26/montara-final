import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import ThemeProvider from "@/components/ThemeProvider";
import { AdminAuthProvider } from "@/components/AdminAuthContext";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: "variable",
});

export const metadata: Metadata = {
  title: "Montara Admin",
  description: "Montara admin dashboard.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-background text-foreground lg:flex-row lg:py-[10px] lg:pl-[10px]">
        <ThemeProvider>
          <AdminAuthProvider>{children}</AdminAuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
