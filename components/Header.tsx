'use client';

import Link from 'next/link';
import { Mountain, Snowflake } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative">
            <Mountain className="w-8 h-8 text-powder-600" />
            <Snowflake className="w-4 h-4 text-powder-400 absolute -top-1 -right-1" />
          </div>
          <span className="text-2xl font-bold text-slate-800">
            Powder<span className="text-powder-500">Path</span>
          </span>
        </Link>
      </div>
    </header>
  );
}
