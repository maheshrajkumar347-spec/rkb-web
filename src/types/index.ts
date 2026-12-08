export type BrushCategory =
  | 'Cylindrical & Roller Brushes'
  | 'Disc & Sweeper Brushes'
  | 'Wire End & Cup Brushes'
  | 'Wire Wheel Brushes'
  | 'Strip Brushes'
  | 'Tube & Pipe Cleaning Brushes'
  | 'Spiral Brushes'
  | 'Hand & Block Brushes';

export type SortOption = 'featured' | 'popular' | 'newest' | 'az';

export interface RawBrushEntry {
  slug: string;
  name: string;
  industry: string;
  mutualAllIndustries?: boolean;
  category: BrushCategory;
  image: string;
  material: string[];
  colors: string[];
  sizes: string[];
  applications: string[];
  sizeClass: string[];
  short?: string;
  featured?: boolean;
  popular?: boolean;
  best?: boolean;
  isNew?: boolean;
  excluded?: boolean;
  order: number;
}

export interface Product {
  slug: string;
  name: string;
  normalizedName: string;
  category: BrushCategory;
  img: string;
  short: string;
  description: string;
  material: string[];
  colors: string[];
  sizes: string[];
  applications: string[];
  industry: string;
  industries: string[];
  mutualAllIndustries: boolean;
  sizeClass: string[];
  shape: string;
  machine: string[];
  use: string;
  type: string;
  custom: boolean;
  availability: string;
  priceBand: string;
  features: string[];
  uses: string[];
  featured: boolean;
  popular: boolean;
  best: boolean;
  isNew: boolean;
  order: number;
}

export interface CategoryInfo {
  id: BrushCategory;
  img: string;
  blurb: string;
}

export interface IndustryInfo {
  name: string;
  count: number;
  suggest: string[];
  description: string;
}

export type FilterKey =
  | 'category'
  | 'industry'
  | 'application'
  | 'material'
  | 'size'
  | 'color'
  | 'shape'
  | 'machine'
  | 'use'
  | 'type'
  | 'availability';

export type FilterState = Partial<Record<FilterKey, string[]>>;

export interface FilterGroup {
  key: FilterKey;
  label: string;
  get: (product: Product) => string[];
}

export interface InquiryPayload {
  name: string;
  company: string;
  email: string;
  phone: string;
  industry: string;
  quantity: string;
  product: string;
  message: string;
}

export interface InquiryResult {
  referenceId: string;
  submittedAt: string;
  mode: 'remote' | 'local';
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: 'user' | 'admin';
  isVerified: boolean;
  pendingAdminVerify: boolean;
  isAdminVerified: boolean;
  loginCount: number;
  createdAt: string;
  lastLoginAt: string | null;
}

export type InquiryStatus = 'new' | 'in_review' | 'quoted' | 'closed';

export interface AdminUserRecord {
  id: number;
  name: string;
  email: string;
  avatar_url: string | null;
  auth_provider: string;
  providers: string[];
  role: 'user' | 'admin';
  is_verified: number;
  login_count: number;
  active_sessions: number;
  created_at: string;
  last_login_at: string | null;
}

export interface AdminInquiryRecord {
  id: number;
  reference_id: string;
  name: string;
  company: string | null;
  email: string;
  phone_whatsapp: string | null;
  industry: string | null;
  product_name: string | null;
  required_quantity: string | null;
  specifications: string;
  status: InquiryStatus;
  created_at: string;
}

export interface AuditLogRecord {
  id: number;
  user_id: number | null;
  identifier: string;
  provider: string;
  role: string;
  outcome: string;
  success: number;
  ip_address: string | null;
  created_at: string;
}

export interface AdminOverviewData {
  stats: {
    totalUsers: number;
    newUsers7d: number;
    googleLinkedUsers: number;
    activeSessions: number;
    activeLoggedInUsers: number;
    totalInquiries: number;
    newInquiries: number;
    inReviewInquiries: number;
    quotedInquiries: number;
    totalLogins: number;
    successfulLogins: number;
    failedLogins: number;
  };
  users: AdminUserRecord[];
  inquiries: AdminInquiryRecord[];
  auditLogs: AuditLogRecord[];
}
