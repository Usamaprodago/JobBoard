import { useAuthStore } from '../stores/auth.store';
import { EmployerDashboard } from './EmployerDashboard';
import { SeekerDashboard } from './SeekerDashboard';
import { useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

export function DashboardPage() {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate({ to: '/login' });
    }
  }, [isAuthenticated, navigate]);

  if (!user) return null;

  return user.role === 'employer' ? <EmployerDashboard /> : <SeekerDashboard />;
}
