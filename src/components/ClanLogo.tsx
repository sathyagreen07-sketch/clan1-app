import React from 'react';

interface ClanLogoProps {
  compact?: boolean;
}

export const ClanLogo: React.FC<ClanLogoProps> = ({ compact = false }) => {
  return (
    <div className="inline-flex items-center gap-2 select-none">
      <img
        src="/clan1-logo.webp"
        alt="Clan1"
        className={`${
          compact ? 'h-9 w-auto' : 'h-12 w-auto'
        } rounded-xl bg-white px-1.5 py-0.5 object-contain shadow-2xs`}
      />
    </div>
  );
};
