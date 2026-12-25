import React from 'react';

export const ClanLogo = ({ compact = false, showTagline = false }) => {
  return (
    <div className="inline-flex items-center gap-2 select-none">
      <div className="flex flex-col items-start">
        <img
          src="/clan1-logo.webp"
          alt="Clan1 — One World. One Family."
          className={`${compact ? 'h-8 w-auto' : 'h-11 w-auto'} rounded-xl bg-white/95 px-1.5 py-0.5 object-contain shadow-2xs`}
        />
        {showTagline && (
          <span className="text-[10px] font-semibold tracking-wide text-[#2D6A4F] pl-1 mt-0.5">
            One World. One Family.
          </span>
        )}
      </div>
    </div>
  );
};
