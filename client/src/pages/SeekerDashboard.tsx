import { useState, useRef } from 'react';
import { useAuthStore } from '../stores/auth.store';
import { useMyApplications } from '../hooks/use-applications';
import { useUploadResume, useParsedResume } from '../hooks/use-resume';
import { Pagination } from '../components/Pagination';
import { Link } from '@tanstack/react-router';
import { Upload, FileText, CheckCircle, Clock, XCircle, Star } from 'lucide-react';
import toast from 'react-hot-toast';

export function SeekerDashboard() {
  const { user } = useAuthStore();
  const [page, setPage] = useState(1);
  const { data: applications, isLoading } = useMyApplications(page);
  const { data: resumeData } = useParsedResume();
  const uploadResume = useUploadResume();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadResume.mutate(file, {
      onSuccess: () => toast.success('Resume uploaded & parsed!'),
      onError: (err: any) =>
        toast.error(err.response?.data?.message || 'Upload failed'),
    });
  };

  const statusIcons: Record<string, typeof CheckCircle> = {
    pending: Clock,
    reviewed: FileText,
    shortlisted: Star,
    rejected: XCircle,
  };

  const statusColors: Record<string, string> = {
    pending: 'text-yellow-600 bg-yellow-50',
    reviewed: 'text-blue-600 bg-blue-50',
    shortlisted: 'text-green-600 bg-green-50',
    rejected: 'text-red-600 bg-red-50',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Seeker Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {user?.fullName}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Resume Section */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              My Resume
            </h2>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadResume.isPending}
              className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-lg py-8 hover:border-indigo-400 hover:bg-indigo-50 transition-colors disabled:opacity-50"
            >
              <Upload className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-500">
                {uploadResume.isPending
                  ? 'Uploading...'
                  : 'Upload PDF or DOCX'}
              </span>
            </button>

            {uploadResume.isPending && (
              <div className="mt-3">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-indigo-600 h-2 rounded-full animate-pulse w-3/4" />
                </div>
              </div>
            )}

            {resumeData?.parsedResume && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Resume parsed</span>
                </div>

                {resumeData.parsedResume.name && (
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">
                      Detected Name
                    </p>
                    <p className="text-sm text-gray-800">
                      {resumeData.parsedResume.name}
                    </p>
                  </div>
                )}

                {resumeData.parsedResume.skills?.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                      Detected Skills
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {resumeData.parsedResume.skills.map((s: string) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Applications Section */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                My Applications
              </h2>
              <Link
                to="/jobs"
                className="text-sm text-indigo-600 hover:underline"
              >
                Browse Jobs →
              </Link>
            </div>

            {isLoading && (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            )}

            {applications && (
              <>
                {applications.data.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>You haven't applied to any jobs yet.</p>
                    <Link
                      to="/jobs"
                      className="text-indigo-600 hover:underline mt-2 inline-block"
                    >
                      Start browsing jobs
                    </Link>
                  </div>
                )}

                <div className="space-y-3">
                  {applications.data.map((app) => {
                    const StatusIcon = statusIcons[app.status] || Clock;
                    return (
                      <Link
                        key={app.id}
                        to="/jobs/$jobId"
                        params={{ jobId: app.jobId }}
                        className="block border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-900">
                              {app.job?.title || 'Unknown Job'}
                            </p>
                            <p className="text-sm text-gray-500">
                              {app.job?.company} · {app.job?.location}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              Applied {new Date(app.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div
                            className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium capitalize ${statusColors[app.status]}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            {app.status}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                <Pagination
                  page={page}
                  totalPages={applications.meta.totalPages}
                  onPageChange={setPage}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
