export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'employer' | 'seeker';
  company?: string;
  resumePath?: string;
  parsedResume?: ParsedResume;
  createdAt: string;
  updatedAt: string;
}

export interface ParsedResume {
  name?: string;
  skills?: string[];
  experience?: string;
  rawText?: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  company: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  jobType: 'full-time' | 'part-time' | 'contract' | 'internship' | 'remote';
  skills: string[];
  isActive: boolean;
  employerId: string;
  employer?: User;
  applications?: Application[];
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  coverLetter?: string;
  resumePath?: string;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'rejected';
  applicantId: string;
  applicant?: User;
  jobId: string;
  job?: Job;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: Pick<User, 'id' | 'email' | 'fullName' | 'role' | 'company'>;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  role: 'employer' | 'seeker';
  company?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface CreateJobPayload {
  title: string;
  description: string;
  company: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  jobType: string;
  skills?: string[];
}

export interface JobFilters {
  search?: string;
  location?: string;
  jobType?: string;
  salaryMin?: number;
  salaryMax?: number;
  skills?: string;
  page?: number;
  limit?: number;
}
