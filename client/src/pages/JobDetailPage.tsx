import { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useJob } from '../hooks/use-jobs';
import { useApplyToJob } from '../hooks/use-applications';
import { useAuthStore } from '../stores/auth.store';
import { MapPin, DollarSign, Clock, Tag, Building, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export function JobDetailPage() {
  const { jobId } = useParams({ from: '/jobs/$jobId' });
  const navigate = useNavigate();
  const { data: job, isLoading } = useJob(jobId);
  const applyMutation = useApplyToJob();
  const { isAuthenticated, isSeeker } = useAuthStore();
  const [showApply, setShowApply] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  const handleApply = () => {
    applyMutation.mutate(
      { jobId, coverLetter: coverLetter || undefined },
      {
        onSuccess: () => {
          toast.success('Application submitted!');
          setShowApply(false);
          setCoverLetter('');
        },
        onError: (err: any) => {
          toast.error(err.response?.data?.message || 'Failed to apply');
        },
      },
    );
  };

  if (isLoading) {
    return <div className="text-center py-12 text-gray-500">Loading...</div>;
  }

  if (!job) {
    return <div className="text-center py-12 text-red-500">Job not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate({ to: '/jobs' })}
        className="flex items-center gap-1 text-gray-500 hover:text-indigo-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Jobs
      </button>

      <div className="bg-white rounded-2xl border border-gray-200 p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
            <div className="flex items-center gap-2 mt-2 text-indigo-600">
              <Building className="w-4 h-4" />
              <span className="font-medium">{job.company}</span>
            </div>
          </div>
          <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800 capitalize">
            {job.jobType}
          </span>
        </div>

        <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-6">
          <span className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            {job.location}
          </span>
          {(job.salaryMin || job.salaryMax) && (
            <span className="flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              {job.salaryMin && `$${Number(job.salaryMin).toLocaleString()}`}
              {job.salaryMin && job.salaryMax && ' - '}
              {job.salaryMax && `$${Number(job.salaryMax).toLocaleString()}`}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            Posted {new Date(job.createdAt).toLocaleDateString()}
          </span>
        </div>

        {job.skills.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-2">
              Required Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                >
                  <Tag className="w-3 h-3" />
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-gray-200 pt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Description
          </h2>
          <div className="text-gray-600 whitespace-pre-wrap leading-relaxed">
            {job.description}
          </div>
        </div>

        {/* Apply Section */}
        {isAuthenticated() && isSeeker() && (
          <div className="border-t border-gray-200 pt-6 mt-6">
            {!showApply ? (
              <button
                onClick={() => setShowApply(true)}
                className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                Apply Now
              </button>
            ) : (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Submit Application
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cover Letter (optional)
                  </label>
                  <textarea
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    rows={5}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
                    placeholder="Tell the employer why you're a great fit..."
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleApply}
                    disabled={applyMutation.isPending}
                    className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 font-medium"
                  >
                    {applyMutation.isPending ? 'Submitting...' : 'Submit Application'}
                  </button>
                  <button
                    onClick={() => setShowApply(false)}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {!isAuthenticated() && (
          <div className="border-t border-gray-200 pt-6 mt-6 text-center">
            <p className="text-gray-500 mb-3">Sign in to apply for this job</p>
            <button
              onClick={() => navigate({ to: '/login' })}
              className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              Sign In to Apply
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
