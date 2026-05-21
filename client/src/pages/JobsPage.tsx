import { useState, useEffect } from 'react';
import { useJobs } from '../hooks/use-jobs';
import { JobCard } from '../components/JobCard';
import { Pagination } from '../components/Pagination';
import { Search, MapPin, Briefcase, DollarSign } from 'lucide-react';
import type { JobFilters } from '../lib/types';

export function JobsPage() {
  const [filters, setFilters] = useState<JobFilters>({ page: 1, limit: 10 });
  const [searchInput, setSearchInput] = useState('');
  const { data, isLoading, error } = useJobs(filters);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((f) => ({ ...f, search: searchInput, page: 1 }));
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Find Your Next Role</h1>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search jobs..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Location"
              value={filters.location || ''}
              onChange={(e) =>
                setFilters({ ...filters, location: e.target.value, page: 1 })
              }
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="relative">
            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={filters.jobType || ''}
              onChange={(e) =>
                setFilters({ ...filters, jobType: e.target.value, page: 1 })
              }
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none appearance-none bg-white"
            >
              <option value="">All Types</option>
              <option value="full-time">Full Time</option>
              <option value="part-time">Part Time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="remote">Remote</option>
            </select>
          </div>

          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Skills (comma separated)"
              value={filters.skills || ''}
              onChange={(e) =>
                setFilters({ ...filters, skills: e.target.value, page: 1 })
              }
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {isLoading && (
        <div className="text-center py-12 text-gray-500">Loading jobs...</div>
      )}

      {error && (
        <div className="text-center py-12 text-red-500">
          Failed to load jobs. Please try again.
        </div>
      )}

      {data && (
        <>
          <p className="text-sm text-gray-500 mb-4">
            {data.meta.total} jobs found
          </p>
          <div className="grid gap-4">
            {data.data.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>

          {data.data.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No jobs found matching your criteria.
            </div>
          )}

          <Pagination
            page={filters.page || 1}
            totalPages={data.meta.totalPages}
            onPageChange={(p) => setFilters({ ...filters, page: p })}
          />
        </>
      )}
    </div>
  );
}
