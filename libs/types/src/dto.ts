// ===== Auth =====
export class RegisterInput {
  email!: string;
  password!: string;
  name!: string;
  parishId?: string;
}

export class LoginInput {
  email!: string;
  password!: string;
}

export class AuthWire {
  user!: {
    id: string;
    email: string;
    name: string;
    avatar: string | null;
    parishId: string | null;
    isSuperAdmin: boolean;
  } | null;
}

// ===== Parishes =====
export class CreateParishInput {
  name!: string;
  slug!: string;
  label?: string;
  gradient?: string;
  avatar?: string;
  about?: string;
  tags?: string[];
  latitude?: number;
  longitude?: number;
  address?: string;
}

export class UpdateParishInput {
  name?: string;
  label?: string;
  gradient?: string;
  avatar?: string;
  about?: string;
  tags?: string[];
  latitude?: number;
  longitude?: number;
  address?: string;
}

export class ParishWire {
  id!: string;
  name!: string;
  slug!: string;
  distance?: string;
  label!: string;
  gradient!: string;
  avatar!: string;
  founded!: string;
  followers!: string;
  served!: string;
  about!: string;
  tags!: string[];
  latitude?: number;
  longitude?: number;
  address?: string;
  createdAt!: string;
}

// ===== Posts =====
export class CreatePostInput {
  parishId!: string;
  text!: string;
  hasPhotos?: boolean;
}

export class PostWire {
  id!: string;
  authorId!: string;
  authorName!: string;
  authorAvatar!: string;
  authorGradient!: string;
  parishId!: string;
  text!: string;
  likes!: number;
  comments!: number;
  time!: string;
  likedBy!: string[];
  commentList!: string[];
  hasPhotos!: boolean;
  createdAt!: string;
}

export class FeedWire {
  data!: PostWire[];
  pagination!: PaginationWire;
}

// ===== Comments =====
export class CreateCommentInput {
  text!: string;
}

export class CommentWire {
  id!: string;
  postId!: string;
  userId!: string;
  userName!: string;
  userAvatar!: string;
  text!: string;
  createdAt!: string;
}

// ===== Likes =====
export class LikeWire {
  id!: string;
  postId!: string;
  userId!: string;
  userName!: string;
  createdAt!: string;
}

// ===== Users =====
export class UpdateUserInput {
  name?: string;
  avatar?: string;
  parishId?: string;
}

export class UserWire {
  id!: string;
  email!: string;
  name!: string;
  avatar!: string | null;
  parishId!: string | null;
  memberSince!: string;
  isSuperAdmin!: boolean;
  posts!: number;
  prayers!: number;
  events!: number;
  createdAt!: string;
}

// ===== Pagination =====
export class PaginationWire {
  page!: number;
  pageSize!: number;
  total!: number;
}

export class PaginatedWire<T> {
  data!: T[];
  pagination!: PaginationWire;
}

// ===== Messages / Responses =====
export class MessageResponseWire {
  message!: string;
}

export class LikeResponseWire {
  liked!: boolean;
}

export class UnlikeResponseWire {
  unliked!: boolean;
}

// ===== Donations / Stripe =====
export class CreateDonationInput {
  amount!: number;
}

export class DonationSessionResponseWire {
  url!: string;
}

export class StripeOnboardResponseWire {
  url!: string;
}

// ===== Check Ins =====
export class CreateCheckInInput {
  parishId!: string;
  notes!: string;
}

export class CheckInWire {
  id!: string;
  userId!: string;
  parishId!: string;
  notes!: string;
  visitedAt!: string;
  createdAt!: string;
  parishName?: string;
  parishGradient?: string;
  parishAvatar?: string;
}

// ===== Prayers =====
export class CreatePrayerInput {
  slug!: string;
  name!: string;
  subtitle?: string;
  icon?: string;
  category?: string;
  duration?: string;
  body!: string;
  sortOrder?: number;
  isPublished?: boolean;
}

export class UpdatePrayerInput {
  slug?: string;
  name?: string;
  subtitle?: string;
  icon?: string;
  category?: string;
  duration?: string;
  body?: string;
  sortOrder?: number;
  isPublished?: boolean;
}

export class PrayerWire {
  id!: string;
  slug!: string;
  name!: string;
  subtitle!: string;
  icon!: string;
  category!: string;
  duration!: string;
  /** Prayer text authored as Markdown. */
  body!: string;
  sortOrder!: number;
  isPublished!: boolean;
  createdAt!: string;
  updatedAt!: string;
}

// ===== Saints =====
export class SaintWire {
  id!: string;
  name!: string;
  feastDate!: string;
  patronage!: string[];
  biography!: string;
  prayer!: string;
  avatar!: string;
  createdAt!: string;
  updatedAt!: string;
}
