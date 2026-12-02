import React from "react";

export function FilmGrain({ opacity = 0.045 }: { opacity?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity }}
    >
      <filter id="altraware-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#altraware-grain)" />
    </svg>
  );
}

export function BlueprintGrid() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06]"
    >
      <defs>
        <pattern
          id="altraware-grid-pattern"
          width="48"
          height="48"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 48 0 L 0 0 0 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
          />
          <circle cx="0" cy="0" r="1.1" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#altraware-grid-pattern)" />
    </svg>
  );
}

export function OfflineSyncTopologySvg({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 840 190"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Background guide line */}
      <path
        d="M 90 95 L 750 95"
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="1.5"
        strokeDasharray="4 6"
      />
      {/* Active pulse paths */}
      <path
        d="M 165 95 C 245 95, 255 52, 335 52"
        stroke="#E84A27"
        strokeWidth="1.8"
      />
      <path
        d="M 165 95 C 245 95, 255 138, 335 138"
        stroke="#2563EB"
        strokeWidth="1.8"
      />
      <path
        d="M 505 52 C 585 52, 595 95, 675 95"
        stroke="#10B981"
        strokeWidth="1.8"
      />
      <path
        d="M 505 138 C 585 138, 595 95, 675 95"
        stroke="#F59E0B"
        strokeWidth="1.8"
      />

      {/* Node 1: Edge Device */}
      <rect
        x="24"
        y="52"
        width="142"
        height="86"
        rx="14"
        fill="currentColor"
        fillOpacity="0.04"
        stroke="currentColor"
        strokeOpacity="0.22"
      />
      <circle cx="44" cy="74" r="4" fill="#E84A27" />
      <text
        x="56"
        y="78"
        fill="currentColor"
        fontSize="11"
        fontFamily="monospace"
        fontWeight="600"
      >
        DEVICE EDGE
      </text>
      <text
        x="40"
        y="102"
        fill="currentColor"
        fillOpacity="0.7"
        fontSize="12"
      >
        Faida POS / App
      </text>
      <text
        x="40"
        y="120"
        fill="currentColor"
        fillOpacity="0.5"
        fontSize="10"
        fontFamily="monospace"
      >
        0.8s local write
      </text>

      {/* Node 2A: SQLite Queue */}
      <rect
        x="335"
        y="18"
        width="170"
        height="68"
        rx="12"
        fill="currentColor"
        fillOpacity="0.04"
        stroke="#E84A27"
        strokeOpacity="0.5"
      />
      <circle cx="355" cy="40" r="3.5" fill="#10B981" />
      <text
        x="367"
        y="44"
        fill="currentColor"
        fontSize="11"
        fontFamily="monospace"
        fontWeight="600"
      >
        SQLITE QUEUE
      </text>
      <text
        x="351"
        y="66"
        fill="currentColor"
        fillOpacity="0.65"
        fontSize="11"
      >
        Zero-bundle offline ops
      </text>

      {/* Node 2B: M-Pesa Daraja */}
      <rect
        x="335"
        y="104"
        width="170"
        height="68"
        rx="12"
        fill="currentColor"
        fillOpacity="0.04"
        stroke="#2563EB"
        strokeOpacity="0.5"
      />
      <circle cx="355" cy="126" r="3.5" fill="#2563EB" />
      <text
        x="367"
        y="130"
        fill="currentColor"
        fontSize="11"
        fontFamily="monospace"
        fontWeight="600"
      >
        DARAJA + SMS
      </text>
      <text
        x="351"
        y="152"
        fill="currentColor"
        fillOpacity="0.65"
        fontSize="11"
      >
        M-Pesa STK &amp; receipts
      </text>

      {/* Node 3: Altraware Cloud */}
      <rect
        x="674"
        y="52"
        width="142"
        height="86"
        rx="14"
        fill="currentColor"
        fillOpacity="0.04"
        stroke="currentColor"
        strokeOpacity="0.22"
      />
      <circle cx="694" cy="74" r="4" fill="#10B981" />
      <text
        x="706"
        y="78"
        fill="currentColor"
        fontSize="11"
        fontFamily="monospace"
        fontWeight="600"
      >
        SYNCED CLOUD
      </text>
      <text
        x="690"
        y="102"
        fill="currentColor"
        fillOpacity="0.7"
        fontSize="12"
      >
        2G Delta Sync
      </text>
      <text
        x="690"
        y="120"
        fill="currentColor"
        fillOpacity="0.5"
        fontSize="10"
        fontFamily="monospace"
      >
        PDPA 2022 encrypted
      </text>
    </svg>
  );
}

export function TelemetryPulseSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M2 44 L44 44 L58 18 L74 52 L92 10 L110 46 L128 34 L176 34 L190 22 L206 48 L224 14 L240 44 L318 44"
        stroke="url(#pulse-grad)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="pulse-grad" x1="0" y1="0" x2="320" y2="0">
          <stop offset="0" stopColor="#2563EB" />
          <stop offset="0.45" stopColor="#10B981" />
          <stop offset="0.75" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#E84A27" />
        </linearGradient>
      </defs>
    </svg>
  );
}
