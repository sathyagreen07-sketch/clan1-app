import React from 'react';

interface IconProps {
  className?: string;
}

/** Multi-tone Roots icon (earthy walnut & sage) */
export const RootsIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3V11M12 11C10 13 7 14 4 17M12 11C14 13 17 14 20 17M12 11C11 15 9.5 18 8 21M12 11C13 15 14.5 18 16 21"
      stroke="#6D4C41"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <circle cx="12" cy="4.5" r="2" fill="#2E7D32" />
  </svg>
);

/** Multi-tone Tree Trunk & Canopy icon */
export const TrunkTreeIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 21V11M9 21H15M12 14L8.5 11.5M12 13L15.5 10.5"
      stroke="#6D4C41"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle cx="12" cy="7.5" r="4.5" fill="#1B5E20" />
    <circle cx="8" cy="9.5" r="3" fill="#2E7D32" />
    <circle cx="16" cy="9.5" r="3" fill="#2E7D32" />
    <circle cx="12" cy="5.5" r="2.2" fill="#43A047" />
  </svg>
);

/** Multi-tone Blossom / Flower icon for Grandchildren */
export const BlossomIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="6.5" r="3" fill="#F4A261" />
    <circle cx="17" cy="10.2" r="3" fill="#E76F51" />
    <circle cx="15" cy="16" r="3" fill="#F4A261" />
    <circle cx="9" cy="16" r="3" fill="#E76F51" />
    <circle cx="7" cy="10.2" r="3" fill="#F4A261" />
    <circle cx="12" cy="12" r="2.6" fill="#FFE082" stroke="#D97706" strokeWidth="1" />
  </svg>
);

/** Multi-tone Leaf & Fruit icon */
export const FruitSproutIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 19V8C12 5.5 14 4 17 4"
      stroke="#2E7D32"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M12 9C8.5 9 6 6.8 6 4C9.2 4 12 6.2 12 9Z"
      fill="#43A047"
    />
    <circle cx="16.5" cy="11.5" r="3.5" fill="#E76F51" />
    <circle cx="15.3" cy="10.3" r="1" fill="#FFD6BA" />
  </svg>
);

/** Delicate Leaf Garland Accent */
export const LeafAccentIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M5 19C5 11 11 5 19 5C19 13 13 19 5 19Z"
      fill="#43A047"
      opacity="0.9"
    />
    <path
      d="M5 19C9 15 13 11 19 5"
      stroke="#1B5E20"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);
