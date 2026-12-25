import React from 'react';
import {
  BotanicalFeedPage,
  BotanicalHomeView,
  BotanicalMessagesPage,
  BotanicalNetworkPage,
  BotanicalTimelinePage,
} from './BotanicalViews';
import { FamilyTreeView } from '../../components/FamilyTreeView';

/**
 * 6-Panel Desktop All-View using the exact real Android/Phone UI components:
 * Top Row (4 panels): [Home] [Family Tree (2D/3D/Oak)] [Network] [Messages & Circles]
 * Bottom Row (2 panels): [Feed & Memories] [Timeline (wide)]
 */
export const BotanicalDesktopCollage = ({ ctrl }) => {
  const {
    currentUser,
    treePeople,
    activeCircleScope,
    circleTreePeople,
    viewingTreeOwner,
    setViewingTreeOwner,
    setViewingCircleTree,
    connectedVerifiedPeople,
    memberCircles,
    setSelectedPerson,
    setIsAddMemberOpen,
    handleLinkNodes,
    saveTreeChanges,
    navigateTo,
  } = ctrl;

  const scopedPeople = activeCircleScope
    ? circleTreePeople
    : viewingTreeOwner
      ? ctrl.people.filter(
          (p) => p.id === viewingTreeOwner.id || p.ownerUserId === viewingTreeOwner.id
        )
      : treePeople;

  return (
    <div className="space-y-3.5 pb-8">
      {/* Top Row: 4 Phone-Sized Real App Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 items-stretch">
        {/* PANEL 1: REAL PHONE HOME UI */}
        <section className="rounded-[26px] bg-[#FAF8F2] border border-[#DFD8C8] p-3 shadow-sm h-[580px] overflow-y-auto">
          <BotanicalHomeView ctrl={ctrl} isWidescreen={false} platformBadge="Desktop" />
        </section>

        {/* PANEL 2: REAL PHONE FAMILY TREE (2D KinMap / 3D Banyan / 3D Oak) */}
        <section className="rounded-[26px] bg-[#FAF8F2] border border-[#DFD8C8] p-2.5 shadow-sm h-[580px] flex flex-col overflow-hidden">
          <FamilyTreeView
            embedded
            people={scopedPeople}
            currentUserId={viewingTreeOwner ? viewingTreeOwner.id : currentUser.id}
            readOnlyOwner={viewingTreeOwner}
            activeCircleTree={activeCircleScope}
            connectedPeople={connectedVerifiedPeople}
            memberCircles={memberCircles}
            onExitReadOnly={() => {
              setViewingTreeOwner(null);
              setViewingCircleTree(null);
            }}
            onSelectMemberTree={(p) => {
              setViewingCircleTree(null);
              setViewingTreeOwner(p);
            }}
            onSelectCircleTree={(c) => {
              if (c && !c.isDirectMessage && c.memberIds.includes(currentUser.id)) {
                setViewingTreeOwner(null);
                setViewingCircleTree(c);
              }
            }}
            onClearTreeScope={() => {
              setViewingTreeOwner(null);
              setViewingCircleTree(null);
            }}
            onSelectPerson={setSelectedPerson}
            onOpenAddMember={() => setIsAddMemberOpen(true)}
            onLinkNodes={handleLinkNodes}
            onSave={saveTreeChanges}
            onNavigate={navigateTo}
          />
        </section>

        {/* PANEL 3: REAL PHONE NETWORK UI */}
        <section className="rounded-[26px] bg-[#FAF8F2] border border-[#DFD8C8] p-3 shadow-sm h-[580px] overflow-y-auto">
          <BotanicalNetworkPage ctrl={ctrl} />
        </section>

        {/* PANEL 4: REAL PHONE MESSAGES & CIRCLES UI */}
        <section className="rounded-[26px] bg-[#FAF8F2] border border-[#DFD8C8] p-3 shadow-sm h-[580px] overflow-y-auto">
          <BotanicalMessagesPage ctrl={ctrl} isWidescreen={false} defaultTab="chats" />
        </section>
      </div>

      {/* Bottom Row: REAL PHONE FEED + REAL WIDE TIMELINE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* PANEL 5: REAL PHONE FEED UI */}
        <section className="lg:col-span-4 rounded-[26px] bg-[#FAF8F2] border border-[#DFD8C8] p-3 shadow-sm h-[480px] overflow-y-auto">
          <BotanicalFeedPage ctrl={ctrl} />
        </section>

        {/* PANEL 6: REAL PHONE / WIDE TIMELINE UI */}
        <section className="lg:col-span-8 rounded-[26px] bg-[#FAF8F2] border border-[#DFD8C8] p-3 shadow-sm h-[480px] overflow-y-auto">
          <BotanicalTimelinePage ctrl={ctrl} />
        </section>
      </div>
    </div>
  );
};
