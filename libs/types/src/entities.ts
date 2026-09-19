// NOTE: These are plain interfaces for the frontend/sdk.
// TypeORM entity decorators go in the API module files.

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  parishId: string | null;
  memberSince: string;
  createdAt: string;
  updatedAt: string;
}

export interface Parish {
  id: string;
  name: string;
  slug: string;
  distance: string | null;
  label: string;
  gradient: string;
  avatar: string;
  founded: string;
  followers: string;
  served: string;
  about: string;
  tags: string[];
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorGradient: string;
  parishId: string;
  text: string;
  likes: number;
  comments: number;
  time: string;
  likedBy: string[];
  commentList: string[];
  hasPhotos: boolean;
  createdAt: string;
}

export interface FeedPost extends Post {
  profileType: 'parish' | 'person' | 'group';
  profileId: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  createdAt: string;
}

export interface Like {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  createdAt: string;
}

export interface Session {
  id: string;
  userId: string;
  createdAt: string;
}

export type PageId = 'home' | 'explore' | 'pray' | 'give' | 'you';
export type ScheduleView = 'daily' | 'weekly' | 'monthly';

export interface CheckIn {
  id: string;
  userId: string;
  parishId: string;
  visitedAt: string;
  notes: string;
  createdAt: string;
}

export interface Saint {
  id: string;
  name: string;
  feastDate: string;
  patronage: string[];
  biography: string;
  prayer: string;
  avatar: string;
  createdAt: string;
  updatedAt: string;
}

export interface Prayer {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  icon: string;
  category: string;
  duration: string;
  /** Prayer text authored as Markdown. */
  body: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}
