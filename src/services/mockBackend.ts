import { User, CertificateTemplate, VerificationRequest } from '../types';
import { analyzeCertificateWithGemini } from './geminiService';

// Initial Data
const INITIAL_USERS: User[] = [
  { _id: '1', name: 'Master Admin', email: 'admin@cert.com', password: '123', role: 'master_admin' },
  { _id: '2', name: 'KL University', email: 'kluniversity@gmail.com', password: '123', role: 'sub_admin' },
  { _id: '3', name: 'Google Inc', email: 'hr@google.com', password: '123', role: 'company' },
  { _id: '4', name: 'Student 2520090137', email: '2520090137@gmail.com', password: '123', role: 'student', assignedAdminEmail: 'kluniversity@gmail.com', instituteName: 'KL University', isApproved: true }
];

// Changed keys to '_v4' to FORCE a hard reset of your local data
const DB_KEYS = {
  USERS: 'cv_users_v4',
  TEMPLATES: 'cv_templates_v4',
  REQUESTS: 'cv_requests_v4'
};

const getStorage = <T>(key: string, initial: T): T => {
  const s = localStorage.getItem(key);
  if (!s) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(s);
};

const setStorage = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));

// Helper to fetch blob from blob:url
const getBlobFromUrl = async (url: string): Promise<Blob | null> => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return blob;
  } catch (e) {
    console.error("Failed to fetch blob from URL", e);
    return null;
  }
}

export const mockBackend = {
  init: () => {
    // Check if we need to seed initial data
    getStorage(DB_KEYS.USERS, INITIAL_USERS);
    getStorage(DB_KEYS.TEMPLATES, []);
    getStorage(DB_KEYS.REQUESTS, []);
  },

  login: async (email: string, pass: string): Promise<User | null> => {
    await new Promise(r => setTimeout(r, 500)); // Simulate network
    const users = getStorage<User[]>(DB_KEYS.USERS, []);
    const user = users.find(u => u.email === email && u.password === pass);
    return user || null;
  },

  register: async (user: Omit<User, '_id'>): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 500));
    const users = getStorage<User[]>(DB_KEYS.USERS, []);
    if (users.find(u => u.email === user.email)) return false;
    
    const newUser = { ...user, _id: Math.random().toString(36).substr(2, 9) };
    users.push(newUser);
    setStorage(DB_KEYS.USERS, users);
    return true;
  },

  getUsers: async (): Promise<User[]> => {
    return getStorage<User[]>(DB_KEYS.USERS, []);
  },

  getTemplates: async (): Promise<CertificateTemplate[]> => {
    return getStorage<CertificateTemplate[]>(DB_KEYS.TEMPLATES, []);
  },

  getRequests: async (): Promise<VerificationRequest[]> => {
    return getStorage<VerificationRequest[]>(DB_KEYS.REQUESTS, []);
  },

  // BACKEND: Stores the uploaded reference certificate
  saveTemplate: async (template: Omit<CertificateTemplate, '_id'>) => {
    const templates = getStorage<CertificateTemplate[]>(DB_KEYS.TEMPLATES, []);
    // In a real backend, we would handle file storage here (AWS S3, etc).
    // For this mock, the 'fileUrl' is passed from the frontend (blob URL)
    templates.push({ ...template, _id: Math.random().toString(36).substr(2, 9) });
    setStorage(DB_KEYS.TEMPLATES, templates);
  },

  createRequest: async (req: Omit<VerificationRequest, '_id' | 'status'>): Promise<boolean> => {
    const users = getStorage<User[]>(DB_KEYS.USERS, []);
    if (!users.find(u => u.email === req.studentEmail && u.role === 'student')) return false;

    const requests = getStorage<VerificationRequest[]>(DB_KEYS.REQUESTS, []);
    requests.push({ 
        ...req, 
        _id: Math.random().toString(36).substr(2, 9),
        status: 'pending_student_upload' 
    });
    setStorage(DB_KEYS.REQUESTS, requests);
    return true;
  },

  verifyRequest: async (requestId: string, studentFile: File): Promise<VerificationRequest> => {
    const requests = getStorage<VerificationRequest[]>(DB_KEYS.REQUESTS, []);
    const idx = requests.findIndex(r => r._id === requestId);
    if (idx === -1) throw new Error("Not found");
    
    const request = requests[idx];
    const users = getStorage<User[]>(DB_KEYS.USERS, []);
    const student = users.find(u => u.email === request.studentEmail);
    const templates = getStorage<CertificateTemplate[]>(DB_KEYS.TEMPLATES, []);

    // 1. Find references for the specific institute
    const instituteTemplates = templates.filter(t => t.uploadedByAdmin === student?.assignedAdminEmail);
    
    let aiResult = { score: 0, summary: "Analysis failed." };

    // 2. Prepare files for AI
    let referenceBlob: Blob | null = null;
    
    // Logic: Try to find a template that matches the docName, or fallback to the first one available
    const matchedRef = instituteTemplates.find(t => t.docType.toLowerCase().includes(request.docName.toLowerCase())) || instituteTemplates[0];

    if (matchedRef && matchedRef.fileUrl) {
      // Fetch the actual blob data from the object URL stored in memory
      referenceBlob = await getBlobFromUrl(matchedRef.fileUrl);
    }

    if (instituteTemplates.length === 0) {
       aiResult = {
         score: 0,
         summary: `Verification FAILED.\nCRITICAL: The Institute (${student?.instituteName}) has not uploaded any reference templates to the secure database.`
       };
    } else {
       // 3. REAL AI CALL
       const context = `${request.docName} issued by ${student?.instituteName}`;
       aiResult = await analyzeCertificateWithGemini(studentFile, referenceBlob, context);
    }
    
    // 4. Update Status based on AI Score
    const isSuccess = aiResult.score > 80; // Threshold for verification

    request.status = isSuccess ? 'verified' : 'verification_failed';
    request.aiScore = aiResult.score;
    request.blockchainHash = isSuccess ? `0x${Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('')}` : undefined;
    request.fileUrl = URL.createObjectURL(studentFile); // Store student file url for display
    request.genAiData = {
        visualConfidence: aiResult.score,
        summary: aiResult.summary
    };

    requests[idx] = request;
    setStorage(DB_KEYS.REQUESTS, requests);
    return request;
  }
};