import { useState } from 'react';
import { useMyJobs, useCreateJob, useDeleteJob } from '../hooks/use-jobs';
import { useJobApplications, useUpdateApplicationStatus } from '../hooks/use-applications';
import { useAuthStore } from '../stores/auth.store';
import { Pagination } from '../components/Pagination';
import { Plus, Trash2, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import type { CreateJobPayload } from '../lib/types';

export function EmployerDashboard() {
  const { user } = useAuthStore();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useMyJobs(page);
  const createJob = useCreateJob();
  const deleteJob = useDeleteJob();
  const [showForm, setShowForm] = useState(false);
  const [viewAppJobId, setViewAppJobId] = useState<string | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Employer Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user?.fullName}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Post New Job
        </button>
      </div>

      {/* Create Job Modal */}
      {showForm && (
        <CreateJobForm
          onClose={() => setShowForm(false)}
          onSubmit={(data) => {
            createJob.mutate(data, {
              onSuccess: () => {
                toast.success('Job posted!');
                setShowForm(false);
              },
              onError: (err: any) =>
                toast.error(err.response?.data?.message || 'Failed to post job'),
            });
          }}
          isPending={createJob.isPending}
          defaultCompany={user?.company || ''}
        />
      )}

      {/* View Applications Modal */}
      {viewAppJobId && (
        <ApplicationsModal
          jobId={viewAppJobId}
          onClose={() => setViewAppJobId(null)}
        />
      )}

      {/* My Jobs */}
      {isLoading && <div className="text-center py-12 text-gray-500">Loading...</div>}

      {data && (
        <>
          <div className="grid gap-4">
            {data.data.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-xl border border-gray-200 p-6 flex justify-between items-center"
              >
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {job.title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {job.location} · {job.jobType} · Posted{' '}
                    {new Date(job.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setViewAppJobId(job.id)}
                    className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                  >
                    <Users className="w-4 h-4" />
                    {job.applications?.length || 0} Applicants
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Delete this job?')) {
                        deleteJob.mutate(job.id, {
                          onSuccess: () => toast.success('Job deleted'),
                          onError: () => toast.error('Failed to delete'),
                        });
                      }
                    }}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {data.data.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              You haven't posted any jobs yet. Click "Post New Job" to get started.
            </div>
          )}

          <Pagination
            page={page}
            totalPages={data.meta.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}

// --- Create Job Form ---
function CreateJobForm({
  onClose,
  onSubmit,
  isPending,
  defaultCompany,
}: {
  onClose: () => void;
  onSubmit: (data: CreateJobPayload) => void;
  isPending: boolean;
  defaultCompany: string;
}) {
  const [form, setForm] = useState<CreateJobPayload>({
    title: '',
    description: '',
    company: defaultCompany,
    location: '',
    jobType: 'full-time',
    skills: [],
    salaryMin: undefined,
    salaryMax: undefined,
  });
  const [skillInput, setSkillInput] = useState('');

  const addSkill = () => {
    const skill = skillInput.trim();
    if (skill && !form.skills?.includes(skill)) {
      setForm({ ...form, skills: [...(form.skills || []), skill] });
      setSkillInput('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Post a New Job</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(form);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job Title
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                placeholder="Senior React Developer"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company
              </label>
              <input
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                placeholder="New York, NY"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job Type
              </label>
              <select
                value={form.jobType}
                onChange={(e) => setForm({ ...form, jobType: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              >
                <option value="full-time">Full Time</option>
                <option value="part-time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
                <option value="remote">Remote</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Salary
              </label>
              <input
                type="number"
                value={form.salaryMin || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    salaryMin: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                placeholder="50000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Salary
              </label>
              <input
                type="number"
                value={form.salaryMax || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    salaryMax: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                placeholder="120000"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Skills
            </label>
            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                placeholder="Type a skill and press Enter"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {form.skills?.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm flex items-center gap-1"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        skills: form.skills?.filter((s) => s !== skill),
                      })
                    }
                    className="hover:text-red-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              required
              rows={6}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
              placeholder="Describe the role, responsibilities, and requirements..."
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 font-medium"
            >
              {isPending ? 'Posting...' : 'Post Job'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- Applications Modal ---
function ApplicationsModal({
  jobId,
  onClose,
}: {
  jobId: string;
  onClose: () => void;
}) {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useJobApplications(jobId, page);
  const updateStatus = useUpdateApplicationStatus();

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    reviewed: 'bg-blue-100 text-blue-800',
    shortlisted: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Applicants</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        {isLoading && <div className="text-center py-8 text-gray-500">Loading...</div>}

        {data && (
          <>
            {data.data.length === 0 && (
              <p className="text-center py-8 text-gray-500">No applications yet.</p>
            )}

            <div className="space-y-4">
              {data.data.map((app) => (
                <div
                  key={app.id}
                  className="border border-gray-200 rounded-xl p-4"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {app.applicant?.fullName || 'Unknown'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {app.applicant?.email}
                      </p>
                      {app.coverLetter && (
                        <p className="mt-2 text-sm text-gray-600">
                          {app.coverLetter}
                        </p>
                      )}
                      {app.applicant?.parsedResume?.skills && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {app.applicant.parsedResume.skills.map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-gray-400 mt-2">
                        Applied {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${statusColors[app.status]}`}
                      >
                        {app.status}
                      </span>
                      <select
                        value={app.status}
                        onChange={(e) =>
                          updateStatus.mutate(
                            {
                              applicationId: app.id,
                              status: e.target.value,
                            },
                            {
                              onSuccess: () => toast.success('Status updated'),
                            },
                          )
                        }
                        className="text-xs border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              page={page}
              totalPages={data.meta.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
