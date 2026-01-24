'use client';

import { useEffect, useState } from 'react';

interface Snowflake {
  id: number;
  left: number;
  animationDuration: number;
  delay: number;
  size: number;
  opacity: number;
}

export default function HeroBackground() {
  const [snowflakes, setSnowflakes] = useState<Snowflake[]>([]);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check for reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);

    // Check if mobile
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Generate snowflakes
    if (!mediaQuery.matches) {
      const flakes: Snowflake[] = [];
      const count = window.innerWidth < 768 ? 15 : 30;

      for (let i = 0; i < count; i++) {
        flakes.push({
          id: i,
          left: Math.random() * 100,
          animationDuration: 8 + Math.random() * 10,
          delay: Math.random() * 10,
          size: 2 + Math.random() * 4,
          opacity: 0.3 + Math.random() * 0.5,
        });
      }
      setSnowflakes(flakes);
    }

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Sky gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-mountain-100 via-powder-50 to-white" />

      {/* Mountain silhouettes */}
      <svg
        className="absolute bottom-0 left-0 right-0 w-full"
        viewBox="0 0 1440 400"
        preserveAspectRatio="xMidYMax slice"
        style={{ minHeight: '300px', maxHeight: '50vh' }}
      >
        {/* Back mountain range - lighter */}
        <path
          d="M0 400 L0 280 Q120 180 240 240 Q360 100 480 200 Q600 80 720 180 Q840 60 960 160 Q1080 40 1200 140 Q1320 60 1440 180 L1440 400 Z"
          fill="#94a3b8"
          fillOpacity="0.3"
        />

        {/* Middle mountain range */}
        <path
          d="M0 400 L0 300 Q100 220 200 280 Q300 160 400 250 Q500 140 600 220 Q700 120 800 200 Q900 100 1000 180 Q1100 80 1200 160 Q1300 100 1440 200 L1440 400 Z"
          fill="#64748b"
          fillOpacity="0.4"
        />

        {/* Front mountain range - darkest */}
        <path
          d="M0 400 L0 340 Q80 280 160 320 Q240 240 320 300 Q400 200 480 280 Q560 180 640 260 Q720 160 800 240 Q880 140 960 220 Q1040 120 1120 200 Q1200 140 1280 220 Q1360 180 1440 260 L1440 400 Z"
          fill="#1e40af"
          fillOpacity="0.2"
        />

        {/* Snow caps on tallest peaks */}
        <path
          d="M480 200 L460 230 L500 230 Z M720 180 L695 215 L745 215 Z M960 160 L930 200 L990 200 Z M1200 140 L1165 185 L1235 185 Z"
          fill="white"
          fillOpacity="0.9"
        />
      </svg>

      {/* Animated snowflakes */}
      {!reduceMotion && !isMobile && snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animation: `snowfall ${flake.animationDuration}s linear ${flake.delay}s infinite`,
            boxShadow: '0 0 4px rgba(255,255,255,0.8)',
          }}
        />
      ))}

      {/* Animated gondola (desktop only) */}
      {!reduceMotion && !isMobile && (
        <div
          className="absolute bottom-[45%] animate-gondola"
          style={{ animationDelay: '5s' }}
        >
          <svg width="50" height="40" viewBox="0 0 50 40" className="opacity-60">
            {/* Cable */}
            <line x1="-100" y1="5" x2="150" y2="5" stroke="#475569" strokeWidth="2" />
            {/* Gondola body */}
            <rect x="10" y="10" width="30" height="25" rx="3" fill="#1e40af" />
            {/* Windows */}
            <rect x="14" y="14" width="8" height="10" rx="1" fill="#e0f2fe" />
            <rect x="28" y="14" width="8" height="10" rx="1" fill="#e0f2fe" />
            {/* Connector */}
            <line x1="25" y1="5" x2="25" y2="10" stroke="#475569" strokeWidth="3" />
          </svg>
        </div>
      )}

      {/* Subtle sun glow */}
      <div
        className="absolute top-10 right-10 md:right-20 w-20 h-20 md:w-32 md:h-32 rounded-full opacity-40"
        style={{
          background: 'radial-gradient(circle, #fbbf24 0%, transparent 70%)',
        }}
      />
    </div>
  );
}
