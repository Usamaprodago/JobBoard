import { Link } from '@tanstack/react-router';
import { MapPin, DollarSign, Clock, Tag } from 'lucide-react';
import type { Job } from '../lib/types';

interface JobCardProps {
  job: Job;
}

const jobTypeColors: Record<string, string> = {
  'full-time': 'bg-green-100 text-green-800',
  'part-time': 'bg-blue-100 text-blue-800',
  contract: 'bg-yellow-100 text-yellow-800',
  internship: 'bg-purple-100 text-purple-800',
  remote: 'bg-pink-100 text-pink-800',
};

export function JobCard({ job }: JobCardProps) {
  return (
    <Link
      to="/jobs/$jobId"
      params={{ jobId: job.id }}
      className="block bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
          <p className="text-indigo-600 font-medium">{job.company}</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${jobTypeColors[job.jobType] || 'bg-gray-100 text-gray-800'}`}
        >
          {job.jobType}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-sm text-gray-500">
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
          {new Date(job.createdAt).toLocaleDateString()}
        </span>
      </div>

      {job.skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {job.skills.slice(0, 5).map((skill) => (
            <span
              key={skill}
              className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
            >
              <Tag className="w-3 h-3" />
              {skill}
            </span>
          ))}
          {job.skills.length > 5 && (
            <span className="px-2 py-1 text-gray-400 text-xs">
              +{job.skills.length - 5} more
            </span>
          )}
        </div>
      )}

      <p className="mt-3 text-sm text-gray-500 line-clamp-2">
        {job.description}
      </p>
    </Link>
  );
}
