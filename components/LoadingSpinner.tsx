'use client';

import { Snowflake } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
}

export default function LoadingSpinner({ message = 'Loading...' }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Snowflake className="w-12 h-12 text-powder-500 animate-spin" />
      <p className="mt-4 text-slate-600">{message}</p>
    </div>
  );
}
