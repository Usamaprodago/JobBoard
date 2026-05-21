import { Link } from '@tanstack/react-router';
import { Briefcase, Search, FileText, Shield } from 'lucide-react';

export function HomePage() {
  return (
    <div className="min-h-[80vh]">
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">Find Your Dream Job</h1>
          <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
            Connect with top employers, upload your resume, and apply to thousands
            of positions with just a few clicks.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/jobs"
              className="bg-white text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors"
            >
              Browse Jobs
            </Link>
            <Link
              to="/register"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<Search className="w-8 h-8" />}
              title="Search & Filter"
              description="Find jobs by location, salary, type, and skills with powerful filters."
            />
            <FeatureCard
              icon={<FileText className="w-8 h-8" />}
              title="Upload Resume"
              description="Upload your PDF or DOCX resume and we'll auto-extract your skills."
            />
            <FeatureCard
              icon={<Briefcase className="w-8 h-8" />}
              title="Apply Easily"
              description="Apply to jobs with one click. Your resume is automatically attached."
            />
            <FeatureCard
              icon={<Shield className="w-8 h-8" />}
              title="Track Applications"
              description="Monitor your application status from pending to shortlisted."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 text-center hover:shadow-lg transition-shadow">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm">{description}</p>
    </div>
  );
}
