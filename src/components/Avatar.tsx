import React from 'react';
import { Check } from 'lucide-react';
import type { Person } from '../types/clan';

interface AvatarProps {
  person: Person;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showOrder?: boolean;
}

const SIZE_CLASSES = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
};

export const Avatar: React.FC<AvatarProps> = ({ person, size = 'md', showOrder = false }) => {
  return (
    <div className="relative inline-flex shrink-0">
      <div
        className={`${SIZE_CLASSES[size]} rounded-full flex items-center justify-center font-semibold text-white shadow-sm ring-2 ring-white overflow-hidden`}
        style={{ backgroundColor: person.avatarBg }}
        title={person.name}
      >
        {person.avatarUrl ? (
          <img
            src={person.avatarUrl}
            alt={person.name}
            className="w-full h-full object-cover"
          />
        ) : (
          person.initials
        )}
      </div>
      {showOrder && person.birthOrder && (
        <span
          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#1B4D2B] text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white"
          title={`Birth order #${person.birthOrder}`}
        >
          {person.birthOrder}
        </span>
      )}
      {person.isVerified && size !== 'xs' && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#0EA5E9] text-white flex items-center justify-center ring-2 ring-white shadow-2xs"
          title="Verified Family Member"
        >
          <Check className="w-2.5 h-2.5 stroke-[3]" />
        </span>
      )}
      {person.isNonCordialMuted && (
        <span
          className="absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5 rounded-full bg-amber-500 text-white text-[8px] font-bold flex items-center justify-center ring-2 ring-white"
          title="Privacy muted"
        >
          !
        </span>
      )}
    </div>
  );
};
