import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Resourcify | Crowd-Sourced Resource Allocation Tool',
  description:
    'A transparent, crowd-sourced resource allocation web application that fairly distributes limited aid, laptops, food supplies, and medical kits using explainable ranking algorithms and community upvoting.',
  keywords: [
    'Resource Allocation',
    'Crowd-Sourced',
    'Transparent Ranking',
    'Community Voting',
    'Fair Allocation',
    'Next.js',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${inter.className} bg-slate-950 text-slate-100 antialiased min-h-screen flex flex-col selection:bg-indigo-500 selection:text-white`}>
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
