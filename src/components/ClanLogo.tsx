import React from 'react';

interface ClanLogoProps {
  compact?: boolean;
}

export const ClanLogo: React.FC<ClanLogoProps> = ({ compact = false }) => {
  return (
    <div className="inline-flex flex-col select-none">
      <div className="flex items-end gap-0.5 leading-none">
        <span className="font-serif-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1B4D2B]">
          C
        </span>
        {/* The L becomes the tree */}
        <svg
          width={compact ? 22 : 28}
          height={compact ? 26 : 32}
          viewBox="0 0 32 36"
          fill="none"
          aria-label="Tree L"
          className="-mx-0.5 mb-0.5"
        >
          {/* Roots */}
          <path
            d="M11 33 C13 30, 15 30, 16 28 C17 30, 19 30, 21 33"
            stroke="#6D4C41"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Brown Trunk */}
          <path
            d="M16 29 L16 14"
            stroke="#6D4C41"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Branches */}
          <path
            d="M16 20 L10 15 M16 18 L22 13"
            stroke="#6D4C41"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Green Canopy */}
          <circle cx="16" cy="11" r="7.5" fill="#1B5E20" />
          <circle cx="10.5" cy="13.5" r="5" fill="#2E7D32" />
          <circle cx="21.5" cy="13" r="5" fill="#2E7D32" />
          <circle cx="16" cy="7" r="4.5" fill="#43A047" />
          {/* Flowers / Fruits */}
          <circle cx="11" cy="11.5" r="1.4" fill="#F4A261" />
          <circle cx="20.5" cy="10.5" r="1.4" fill="#E76F51" />
          <circle cx="16.5" cy="6.5" r="1.3" fill="#F4A261" />
        </svg>
        <span className="font-serif-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1B4D2B]">
          an
        </span>
        <span className="font-serif-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1D6FA5]">
          1
        </span>
      </div>
      {!compact && (
        <span className="text-[10px] sm:text-[11px] font-medium tracking-wide text-[#6D4C41] mt-0.5">
          One World. One Family.
        </span>
      )}
    </div>
  );
};
