'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, Snowflake, Wind, ThermometerSnowflake } from 'lucide-react';

interface ConditionItem {
  id: string;
  label: string;
  status: 'good' | 'caution' | 'warning';
  icon: React.ReactNode;
}

const TAGLINES = [
  "Because powder waits for no one",
  "Fresh tracks start with good planning",
  "Send it responsibly",
  "Your mountain adventure starts here",
  "Know before you go",
];

export default function ConditionsTicker() {
  const [conditions, setConditions] = useState<ConditionItem[]>([]);
  const [tagline, setTagline] = useState('');
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    // Check for reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mediaQuery.matches);

    // Set random tagline
    setTagline(TAGLINES[Math.floor(Math.random() * TAGLINES.length)]);

    // Simulated conditions - in production, this would fetch from the API
    setConditions([
      {
        id: 'i70',
        label: 'I-70',
        status: 'good',
        icon: <CheckCircle className="w-3.5 h-3.5" />,
      },
      {
        id: 'eisenhower',
        label: 'Eisenhower Tunnel',
        status: 'good',
        icon: <CheckCircle className="w-3.5 h-3.5" />,
      },
      {
        id: 'loveland-pass',
        label: 'Loveland Pass',
        status: 'caution',
        icon: <AlertTriangle className="w-3.5 h-3.5" />,
      },
      {
        id: 'snow',
        label: 'Fresh snow falling',
        status: 'good',
        icon: <Snowflake className="w-3.5 h-3.5" />,
      },
    ]);
  }, []);

  const getStatusColor = (status: ConditionItem['status']) => {
    switch (status) {
      case 'good':
        return 'text-green-600 bg-green-100';
      case 'caution':
        return 'text-amber-600 bg-amber-100';
      case 'warning':
        return 'text-red-600 bg-red-100';
    }
  };

  if (conditions.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-mountain-800 to-mountain-900 text-white py-2 px-4 overflow-hidden">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        {/* Tagline */}
        <div className="hidden md:flex items-center gap-2 text-sm text-white/70 italic whitespace-nowrap">
          <Snowflake className="w-4 h-4 text-cyan-400" />
          <span>{tagline}</span>
        </div>

        {/* Conditions */}
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
          <span className="text-xs font-semibold text-white/60 uppercase tracking-wider whitespace-nowrap">
            Live:
          </span>
          <div className="flex items-center gap-2">
            {conditions.map((condition) => (
              <div
                key={condition.id}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(condition.status)}`}
              >
                {condition.icon}
                <span>{condition.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
