import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Navbar from "../components/Navbar";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "TaskTracker - Professional Task Management",
  description: "A production-quality task tracking application built with Next.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} min-h-screen bg-background font-sans antialiased text-foreground selection:bg-primary/30`}>
        <Navbar />
        <main className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
        <Toaster 
          position="bottom-right" 
          toastOptions={{
            className: 'bg-card text-card-foreground border border-border shadow-lg',
            style: {
              borderRadius: '8px',
            },
          }} 
        />
      </body>
    </html>
  );
}
