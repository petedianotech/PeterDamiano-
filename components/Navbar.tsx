'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Projects', href: '#systems' },
    { name: 'Capabilities', href: '#stack' },
    { name: 'Pricing', href: '#services' },
    { name: 'Journal', href: '#blog' },
    { name: 'Socials', href: '#socials' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#090A0C]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-12 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Clean single-line brand wordmark */}
        <Link
          href="/"
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-[#F2B705] transition-colors"
        >
          Peter Damiano
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1.5px] after:bg-[#F2B705] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Single primary action CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="#contact"
            className="hidden md:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#F2B705] hover:bg-[#eab308] text-black font-semibold text-xs tracking-wide transition-colors whitespace-nowrap shrink-0"
          >
            Start a Project
          </Link>

          <button
            type="button"
            className="md:hidden text-gray-200 hover:text-white p-2 -mr-2 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 bg-black/80 z-[60] transition-opacity duration-200 md:hidden ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      {/* Mobile Side Drawer */}
      <div
        className={`fixed top-0 right-0 bottom-0 w-[280px] bg-[#0B0D10] border-l border-white/10 z-[70] transition-transform duration-200 md:hidden ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full p-7 bg-[#0B0D10]">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
            <span className="font-display font-bold text-white text-base">Menu</span>
            <button
              type="button"
              className="text-gray-400 hover:text-white p-2 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close navigation menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-base font-medium text-gray-200 hover:text-[#F2B705] py-3 border-b border-white/5 transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-white/10 space-y-3">
            <Link
              href="#contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-center bg-[#F2B705] hover:bg-[#eab308] text-black px-5 py-3.5 rounded-lg font-bold text-sm transition-colors"
            >
              Start a Project
            </Link>
            <a
              href="https://wa.me/265987066051"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-center bg-white/5 hover:bg-white/10 text-gray-200 px-5 py-3 rounded-lg font-medium text-sm border border-white/10 transition-colors"
            >
              WhatsApp +265 98 706 6051
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
