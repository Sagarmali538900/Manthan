import React from "react";

interface BjsEmblemProps {
  className?: string;
}

export function BjsEmblem({ className = "h-12 w-12" }: BjsEmblemProps) {
  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="44" cy="44" r="41" fill="#591320" stroke="#C9A45C" strokeWidth="3" />
      <circle cx="44" cy="44" r="35" stroke="#E6CA8E" strokeWidth="1.2" />
      {/* Stylized lotus/crown motif */}
      <path
        d="M44 13C49.5 20.5 49.5 24 44 27C38.5 24 38.5 20.5 44 13Z"
        fill="#E6CA8E"
      />
      <path
        d="M31 18C37.5 20.5 39.5 23.5 38.5 27C33.5 26 31.5 23 31 18Z"
        fill="#E6CA8E"
      />
      <path
        d="M57 18C50.5 20.5 48.5 23.5 49.5 27C54.5 26 56.5 23 57 18Z"
        fill="#E6CA8E"
      />
      <text
        x="44"
        y="50"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="23"
        fontWeight="700"
        fontFamily="Georgia, serif"
        letterSpacing="1"
      >
        BJS
      </text>
      <text
        x="44"
        y="68"
        textAnchor="middle"
        fill="#E6CA8E"
        fontSize="7.5"
        fontWeight="700"
        fontFamily="Arial, sans-serif"
        letterSpacing="1.2"
      >
        EST. 1985
      </text>
    </svg>
  );
}
