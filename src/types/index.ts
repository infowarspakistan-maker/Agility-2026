export type PackageType = 'umrah' | 'haj' | 'visa' | 'domestic-group' | 'domestic-private' | 'expo' | 'study-abroad' | 'corporate';

export interface ExpoPass {
  id: string;
  title: string;
  price: number;
  currency: string;
  description: string;
  badgeColor?: 'slate' | 'orange' | 'emerald' | 'sky' | 'purple' | 'amber' | 'rose' | 'indigo';
  features?: string[];
  slotsTotal?: number;
  slotsAvailable?: number;
}

export interface TravelPackage {
  id: string;
  title: string;
  description: string;
  type: PackageType;
  price: number;
  currency: string;
  category: string;
  duration: string;
  itinerary: string | string[];
  itineraryDetails?: { title: string; description: string }[];
  additionalInfo?: { title: string; description: string }[];
  includedServices?: string[];
  programFocus?: string;
  expoPasses?: ExpoPass[];
  images: string[];
  videoUrl?: string;
  inventoryCount: number;
  locations?: string;
  isTrending?: boolean;
  universityId?: string;
  featured?: boolean;
  programId?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  phoneNumber?: string;
  address?: string;
  passportNumber?: string;
  passportCopyUrl?: string;
  photoWhiteBgUrl?: string;
  idCardUrl?: string;
  bankStatementUrl?: string;
  employmentLetterUrl?: string;
  educationDegreeUrl?: string;
  vaccinationCertUrl?: string;
  createdAt: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

export interface Passenger {
  name: string;
  passportNumber: string;
  age: number;
  dob?: string;
  gender?: string;
  nationality?: string;
  passportExpiry?: string;
  passportIssueDate?: string;
  issuingCountry?: string;
  studyProgram?: string;
  studyField?: string;
  companyName?: string;
  designation?: string;
  academicBackground?: string;
  travelHistory?: string;
  exhibitorProfile?: string;
}

export interface Booking {
  id: string;
  userId: string;
  packageId: string;
  packageName: string;
  packageType: PackageType;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  totalAmount: number;
  amountPaid: number;
  bookingDate: string;
  passengers: Passenger[];
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactAddress?: string;
  notes?: string;
  passportUrl?: string;
  idCardUrl?: string;
  educationDegreeUrl?: string;
  preferredStartDate?: string;
  preferredEndDate?: string;
}

export interface VisaRequest {
  id: string;
  userId: string;
  applicantName?: string;
  applicantPhone?: string;
  applicantEmail?: string;
  passportNumber?: string;
  visaType: string;
  visaDuration?: string;
  preferredTravelDate?: string;
  priorityLevel?: 'high' | 'standard';
  status: 'pending' | 'processing' | 'approved' | 'rejected';
  passportCopyUrl?: string;
  photoWhiteBgUrl?: string;
  idCardUrl?: string;
  bankStatementUrl?: string;
  employmentLetterUrl?: string;
  educationDegreeUrl?: string;
  vaccinationCertUrl?: string;
  documentsComplete?: boolean;
  missingDocuments?: string[];
  queryMessage?: string;
  submissionDate: string;
  updatedAt?: string;
  notes?: string;
}

export interface Review {
  id: string;
  packageId: string;
  packageName: string;
  userId: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  timestamp: any;
  isAdmin: boolean;
}

export interface ChatSession {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  lastMessage: string;
  updatedAt: any;
  unreadCount: number;
}

export interface HeroSlide {
  id?: string;
  tagline: string;
  title: string;
  description: string;
  image: string;
  images?: string[];
  actionText: string;
  href: string;
  order?: number;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  readTime: string;
  category: string;
  imageUrl?: string;
  type: 'blog' | 'news';
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
}


export interface MediaItem {
  id: string;
  name: string;
  seoFileName?: string;
  url: string;
  storagePath?: string;
  folder?: string;
  category?: 'images' | 'website-uploads' | 'documents';
  pillarTag?: string;
  cityTag?: string;
  altText?: string;
  seoTitle?: string;
  clientFolder?: string;
  uploadedBy?: string;
  type: string;
  size: number;
  createdAt: string;
}

export interface University {
  id: string;
  name: string;
  country: string;
  city: string;
  description: string;
  logoUrl?: string;
  coverUrl?: string;
  ranking?: number;
  website?: string;
}

export interface StudyProgram {
  id: string;
  universityId: string;
  name: string;
  level: 'Bachelors' | 'Masters' | 'PhD' | 'Diploma' | 'Certificate' | string;
  field: string;
  duration: string;
  tuitionFee: number;
  currency: string;
  requirements: string;
  description: string;
  intakes: string[];
}
