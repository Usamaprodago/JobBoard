import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';

export function useUploadResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parsed-resume'] });
    },
  });
}

export function useParsedResume() {
  return useQuery({
    queryKey: ['parsed-resume'],
    queryFn: async () => {
      const res = await api.get('/resume/parsed');
      return res.data;
    },
  });
}
