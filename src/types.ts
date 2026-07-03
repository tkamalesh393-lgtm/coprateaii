export type UserRole = 'applicant' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organization?: string;
}

export type GrantStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Needs Revision';

export interface GrantSubmission {
  id: string;
  applicantId: string;
  applicantName: string;
  organization: string;
  title: string;
  category: string;
  budget: number;
  timeline: number; // in months
  abstract: string;
  detailedPitch: string;
  keyDeliverables: string[];
  status: GrantStatus;
  submittedAt: string;
  updatedAt: string;
}

export interface ReviewLog {
  id: string;
  grantId: string;
  statusFrom: GrantStatus;
  statusTo: GrantStatus;
  authorName: string;
  authorEmail: string;
  comment: string;
  timestamp: string;
}
