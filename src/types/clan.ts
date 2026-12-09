export type Gender = 'M' | 'F' | 'Other';

export interface SpouseLink {
  partnerId: string;
  status: 'married' | 'divorced' | 'widowed';
  year?: number;
}

export interface Person {
  id: string;
  name: string;
  username?: string;
  phone?: string;
  email?: string;
  isVerified?: boolean;
  isPlaceholder?: boolean;
  ownerUserId?: string;
  linkedUserId?: string;
  avatarUrl?: string;
  gender: Gender;
  birthYear: number;
  birthDate?: string; // MM-DD
  deathYear?: number;
  generation: number; // 0 = Grandparents, 1 = Parents, 2 = Children (Trunk), 3 = Grandchildren (Flowers/Fruits)
  birthOrder?: number; // 1, 2, 3...
  roleLabel: string;
  relationToCurrentUser: string;
  city: string;
  country: string;
  initials: string;
  avatarBg: string;
  bio: string;
  occupation?: string;
  parentIds: string[];
  spouseIds: SpouseLink[];
  isNonCordialMuted?: boolean;
  privacyLevel: 'immediate' | 'extended' | 'clan';
  networkTags: ('Family' | 'Friends' | 'College' | 'Professional')[];
}

export type EventCategory =
  | 'birth'
  | 'education'
  | 'career'
  | 'marriage'
  | 'children'
  | 'migration'
  | 'business'
  | 'milestone'
  | 'reunion';

export interface MemoryEnrichment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  name?: string;
}

export interface TimelineEvent {
  id: string;
  title: string;
  date: string;
  year: number;
  category: EventCategory;
  description: string;
  place: string;
  peopleIds: string[];
  circleId?: string;
  mediaLabels: string[];
  mediaItems?: MediaItem[];
  hasAudioStory?: boolean;
  audioTranscript?: string;
  fromEventCircleId?: string;
  enrichments: MemoryEnrichment[];
}

export interface CircleTask {
  id: string;
  title: string;
  assigneeId?: string;
  done: boolean;
}

export interface CirclePollOption {
  id: string;
  label: string;
  voterIds: string[];
}

export interface CirclePoll {
  question: string;
  options: CirclePollOption[];
}

export interface Circle {
  id: string;
  name: string;
  type: 'immediate' | 'maternal' | 'paternal' | 'event' | 'travel' | 'custom';
  memberIds: string[];
  description: string;
  isDirectMessage?: boolean;
  isEventCircle?: boolean;
  eventDate?: string;
  eventPlace?: string;
  isFrozenToTimeline?: boolean;
  rsvps: Record<string, 'going' | 'maybe' | 'declined'>;
  tasks: CircleTask[];
  poll?: CirclePoll;
  privacyRule: string;
}

export interface ChatMessage {
  id: string;
  circleId: string;
  senderId: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
  replyToId?: string;
  reactions?: Record<string, string[]>;
  mediaItems?: MediaItem[];
}

export interface FeedComment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface FeedPost {
  id: string;
  authorId: string;
  circleId: string;
  text: string;
  createdAt: string;
  place?: string;
  taggedPeopleIds: string[];
  eventYear?: number;
  likes: string[];
  comments: FeedComment[];
  mediaItems?: MediaItem[];
  isVoiceStory?: boolean;
  voiceDuration?: string;
  isSavedToTimeline?: boolean;
}

export interface FamilyPrompt {
  id: string;
  type: 'missing_relationship' | 'birthday' | 'oral_history';
  title: string;
  question: string;
  targetPersonId?: string;
  answered: boolean;
  answerText?: string;
}

export type InvitationStatus = 'Pending' | 'Accepted' | 'Expired';

export interface FamilyInvitation {
  id: string;
  token: string;
  email: string;
  inviteeName: string;
  relation: string;
  generation: number;
  parentId?: string;
  gender: Gender;
  birthYear: number;
  city: string;
  country: string;
  status: InvitationStatus;
  invitedById: string;
  invitedByName: string;
  createdAt: string;
  expiresAt: string;
  acceptedAt?: string;
}

export interface ConnectionRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export type ActiveTab = 'home' | 'tree' | 'timeline' | 'circles' | 'feed' | 'network';
