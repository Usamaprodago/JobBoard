import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import type {
  Job,
  PaginatedResponse,
  JobFilters,
  CreateJobPayload,
} from '../lib/types';

export function useJobs(filters: JobFilters) {
  return useQuery({
    queryKey: ['jobs', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
      const res = await api.get<PaginatedResponse<Job>>(`/jobs?${params}`);
      return res.data;
    },
  });
}

export function useJob(id: string) {
  return useQuery({
    queryKey: ['job', id],
    queryFn: async () => {
      const res = await api.get<Job>(`/jobs/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useMyJobs(page = 1, limit = 10) {
  return useQuery({
    queryKey: ['my-jobs', page, limit],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<Job>>(
        `/jobs/employer/my-jobs?page=${page}&limit=${limit}`,
      );
      return res.data;
    },
  });
}

export function useCreateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateJobPayload) => {
      const res = await api.post<Job>('/jobs', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-jobs'] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}

export function useUpdateJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: CreateJobPayload & { id: string }) => {
      const res = await api.put<Job>(`/jobs/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-jobs'] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/jobs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-jobs'] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}
