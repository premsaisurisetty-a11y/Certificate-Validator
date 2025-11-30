export type UserRole = 'master_admin' | 'sub_admin' | 'company' | 'student';

export interface User {
  _id: string;
  name: string;
  email: string;
  password?: string; // In a real app, never store plain text
  role: UserRole;
  assignedAdminEmail?: string;
  instituteName?: string;
  isApproved?: boolean;
}

export interface CertificateTemplate {
  _id: string;
  docType: string;
  uploadedByAdmin: string;
  issueDate: string;
  layoutData?: string; // For canvas serialization if needed
  fileName?: string;   // Name of the uploaded reference file
  fileUrl?: string;    // URL/Path to the uploaded reference file
}

export type RequestStatus = 'pending_student_upload' | 'verified' | 'verification_failed';

export interface VerificationRequest {
  _id: string;
  studentEmail: string;
  docName: string;
  requesterEmail: string;
  requestedBy: string;
  status: RequestStatus;
  aiScore?: number;
  genAiData?: {
    visualConfidence: number;
    summary: string;
  };
  blockchainHash?: string;
  fileUrl?: string;
}

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}