'use client';

import Link from 'next/link';
import { Mountain, Snowflake, Compass } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="relative">
              <Mountain className="w-8 h-8 text-powder-600" />
              <Snowflake className="w-4 h-4 text-powder-400 absolute -top-1 -right-1" />
            </div>
            <span className="text-2xl font-bold text-slate-800">
              Powder<span className="text-powder-500">Path</span>
            </span>
          </Link>
          <nav>
            <Link
              href="/mountains"
              className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-powder-600 transition-colors px-3 py-2 rounded-lg hover:bg-powder-50"
            >
              <Compass className="w-4 h-4" />
              <span className="hidden sm:inline">Explore Mountains</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
