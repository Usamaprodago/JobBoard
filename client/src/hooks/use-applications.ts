import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import type { Application, PaginatedResponse } from '../lib/types';

export function useMyApplications(page = 1, limit = 10) {
  return useQuery({
    queryKey: ['my-applications', page, limit],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<Application>>(
        `/applications/my?page=${page}&limit=${limit}`,
      );
      return res.data;
    },
  });
}

export function useJobApplications(jobId: string, page = 1, limit = 10) {
  return useQuery({
    queryKey: ['job-applications', jobId, page, limit],
    queryFn: async () => {
      const res = await api.get<PaginatedResponse<Application>>(
        `/applications/job/${jobId}?page=${page}&limit=${limit}`,
      );
      return res.data;
    },
    enabled: !!jobId,
  });
}

export function useApplyToJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { jobId: string; coverLetter?: string }) => {
      const res = await api.post<Application>('/applications', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-applications'] });
    },
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      applicationId,
      status,
    }: {
      applicationId: string;
      status: string;
    }) => {
      const res = await api.patch<Application>(
        `/applications/${applicationId}/status`,
        { status },
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-applications'] });
    },
  });
}
