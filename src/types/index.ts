export type UserRole = 'ADMIN_HR' | 'STAFF_HR' | 'APPROVER' | 'VIEWER';
export type UserStatus = 'ACTIVE' | 'INACTIVE';
export type TemplateStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
export type LetterStatus = 'DRAFT' | 'REVIEW' | 'REVISION' | 'APPROVED' | 'PUBLISHED' | 'CANCELLED';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISION_REQUESTED';
export type PdfStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt?: string;
  updatedAt?: string;
};

export type LetterCategory = {
  id: string;
  categoryName: string;
  categoryCode: string;
  description?: string | null;
  numberingFormat: string;
  isActive: boolean;
  types?: LetterType[];
};

export type LetterType = {
  id: string;
  categoryId: string;
  typeName: string;
  typeCode: string;
  description?: string | null;
  isActive: boolean;
};

export type LetterTemplate = {
  id: string;
  categoryId: string;
  letterTypeId?: string | null;
  templateName: string;
  templateContent: string;
  docxTemplatePath?: string | null;
  placeholders: string[];
  version: number;
  status: TemplateStatus;
  category?: LetterCategory;
  letterType?: LetterType | null;
};

export type Letter = {
  id: string;
  letterNumber?: string | null;
  generatedLetterNumber?: string | null;
  categoryId: string;
  letterTypeId?: string | null;
  sequenceNumber?: number | null;
  letterDate?: string | null;
  letterMonth?: number | null;
  letterYear?: number | null;
  letterMonthRoman?: string | null;
  templateId: string;
  creatorId: string;
  approverId?: string | null;
  status: LetterStatus;
  pdfStatus: PdfStatus;
  content: Record<string, unknown>;
  htmlContent?: string | null;
  generatedDocx?: string | null;
  generatedPdf?: string | null;
  category?: LetterCategory;
  letterType?: LetterType | null;
  template?: LetterTemplate;
  creator?: Pick<User, 'id' | 'name' | 'email'>;
  approver?: Pick<User, 'id' | 'name' | 'email'>;
  createdAt?: string;
};

export type Approval = {
  id: string;
  letterId: string;
  approverId: string;
  status: ApprovalStatus;
  notes?: string | null;
  approvedAt?: string | null;
};

export type AuditLog = {
  id: string;
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  oldValue?: unknown;
  newValue?: unknown;
  timestamp: string;
  user?: Pick<User, 'id' | 'name' | 'email' | 'role'>;
};

export type DashboardStats = {
  totalLetters: number;
  pendingApproval: number;
  publishedLetters: number;
  categories: number;
};

export type OutgoingLetterNumber = {
  id: string;
  letterNumber: string;
  generatedLetterNumber?: string | null;
  sequenceNumber?: number | null;
  createdAt: string;
  letterTypeId?: string | null;
  letterType: string;
  typeCode: string;
  category: string;
  categoryCode: string;
  categoryId: string;
  subject: string;
  employeeName: string;
  createdBy: string;
  createdById: string;
  status: LetterStatus;
  pdfUrl: string;
  docxUrl: string;
};

export type PaginatedMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type OutgoingLetterNumbersResponse = {
  data: OutgoingLetterNumber[];
  meta: PaginatedMeta;
};

export type OutgoingLetterNumbersSummary = {
  totalLetters: number;
  totalPublished: number;
  totalDraft: number;
  totalCancelled: number;
  totalByCategory: Array<{ categoryId?: string; category: string; total: number }>;
};
