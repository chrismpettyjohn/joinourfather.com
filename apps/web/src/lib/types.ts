export interface Parish {
  id: string;
  name: string;
  distance: string;
  label: string;
  gradient: string;
  avatar: string;
  founded: string;
  followers: string;
  served: string;
  about: string;
  tags: string[];
}

export interface Post {
  id: string;
  author: string;
  avatar: string;
  gradient: string;
  profile: string;
  text: string;
  likes: number;
  comments: number;
  time: string;
  commentList: string[];
}

export interface FeedPost extends Post {
  profileType: 'parish' | 'person' | 'group';
  profileId: string;
  likedBy: string[];
  hasPhotos?: boolean;
}

export type PageId = 'home' | 'explore' | 'pray' | 'give' | 'settings';
export type DetailId = string;
export type ScheduleView = 'daily' | 'weekly' | 'monthly';

export interface AppState {
  currentPage: PageId;
  selectedParish: string;
  selectedGiveParish: string;
  selectedGiveAmount: number;
  history: PageId[];
  activeDetail: DetailId | null;
  activeModal: string | null;
}
