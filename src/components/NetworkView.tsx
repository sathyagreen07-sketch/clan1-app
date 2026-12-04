import React, { useState } from 'react';
import {
  Search,
  Globe2,
  GitFork,
  ArrowRight,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import type { ActiveTab, Person } from '../types/clan';
import { findConnectionPath, getCountryBreakdown } from '../utils/familyGraph';
import { Avatar } from './Avatar';

interface NetworkViewProps {
  people: Person[];
  currentUserId: string;
  onSelectPerson: (person: Person) => void;
  onNavigate: (tab: ActiveTab) => void;
}

export const NetworkView: React.FC<NetworkViewProps> = ({
  people,
  currentUserId,
  onSelectPerson,
  onNavigate,
}) => {
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState<'All' | 'Family' | 'Friends' | 'College' | 'Professional'>('All');
  const [fromId, setFromId] = useState(currentUserId);
  const [toId, setToId] = useState('p-rohan-cousin');

  const path = findConnectionPath(people, fromId, toId);
  const breakdown = getCountryBreakdown(people);

  const filtered = people.filter((p) => {
    const matchesTag = tagFilter === 'All' || p.networkTags.includes(tagFilter);
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.relationToCurrentUser.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.country.toLowerCase().includes(q);
    return matchesTag && matchesSearch;
  });

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div>
        <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
          Network &amp; Connections
        </h1>
        <p className="text-[11px] text-[#5C6B5E]">
          One world, one family — discover how every person connects across the globe.
        </p>
      </div>

      {/* Visual "How Are We Connected?" Path Finder (Page 14 & 20) */}
      <div className="rounded-2xl bg-gradient-to-br from-[#FBF7EE] to-[#E8F1E8] border border-[#CFE0D0] p-3.5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#1B4D2B] flex items-center gap-1.5">
            <GitFork className="w-4 h-4" />
            How Are We Connected?
          </span>
          {path && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1B4D2B] text-white">
              {Math.max(0, path.length - 1)} relationship step
              {path.length - 1 === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-semibold text-[#5C6B5E]">Person A</label>
            <select
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7] focus:outline-none"
            >
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-semibold text-[#5C6B5E]">Person B</label>
            <select
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7] focus:outline-none"
            >
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Visual Path */}
        {path ? (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {path.map((step, idx) => (
              <React.Fragment key={step.person.id}>
                {idx > 0 && (
                  <div className="flex flex-col items-center px-1">
                    <span className="text-[9px] font-bold text-[#7F5539]">{step.edgeLabel}</span>
                    <ArrowRight className="w-3 h-3 text-[#6D4C41]" />
                  </div>
                )}
                <button
                  onClick={() => onSelectPerson(step.person)}
                  className="inline-flex items-center gap-1.5 pr-2 pl-1 py-1 rounded-full bg-white border border-[#D4CEC0] hover:border-[#1B4D2B] cursor-pointer shadow-2xs"
                >
                  <Avatar person={step.person} size="xs" />
                  <span className="text-[11px] font-bold text-[#1B2A1E]">
                    {step.person.name.split(' ')[0]}
                  </span>
                </button>
              </React.Fragment>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#6D4C41]">
            No direct lineage link yet — add a parent or spouse link to connect them!
          </p>
        )}
      </div>

      {/* Family Around the World (India separately + Global) */}
      <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5 shadow-xs space-y-2.5">
        <div className="text-xs font-bold text-[#1B2A1E] flex items-center gap-1.5">
          <Globe2 className="w-4 h-4 text-[#1B4D2B]" />
          Family Around the World
        </div>
        <div className="flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#1B4D2B] text-white">
            <MapPin className="w-3 h-3" />
            India: {breakdown.indiaCount} members
          </span>
          {breakdown.globalCountries.map((gc) => (
            <span
              key={gc.country}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B]"
            >
              {gc.country}: {gc.count}
            </span>
          ))}
        </div>
      </div>

      {/* Search & Filter */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7A6D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, relationship (e.g. Maternal), or city..."
            className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {(['All', 'Family', 'Friends', 'College', 'Professional'] as const).map((tag) => (
            <button
              key={tag}
              onClick={() => setTagFilter(tag)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 ${
                tagFilter === tag
                  ? 'bg-[#1B4D2B] text-white'
                  : 'bg-white border border-[#E5E0D5] text-[#4A584C]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Directory List with Granular Relationship Badges (Page 21 requirement) */}
      <div className="space-y-2">
        {filtered.map((person) => (
          <div
            key={person.id}
            onClick={() => onSelectPerson(person)}
            className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/50 shadow-xs transition cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Avatar person={person} size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm font-bold text-[#1B2A1E] truncate">
                    {person.name}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B]">
                    {person.relationToCurrentUser}
                  </span>
                </div>
                <div className="text-[11px] text-[#5C6B5E] mt-0.5">
                  {person.city}, {person.country}
                  {person.occupation ? ` • ${person.occupation}` : ''}
                </div>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('circles');
              }}
              className="p-2 rounded-xl bg-[#FAF8F2] hover:bg-[#E6EFE6] text-[#1B4D2B] shrink-0 cursor-pointer"
              title="Message in Circle"
            >
              <MessageCircle className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
