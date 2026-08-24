import { useCallback, useEffect, useState } from 'react';
import { supabase, type ProjectSubmission } from '@/lib/supabase';

export function useSubmissions(userId?: string) {
  const [submissions, setSubmissions] = useState<ProjectSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubmissions = useCallback(async () => {
    if (!userId) {
      setSubmissions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('project_submissions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (fetchError) throw fetchError;
      setSubmissions((data as ProjectSubmission[]) ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar envios');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const submitProject = useCallback(
    async (entry: Omit<ProjectSubmission, 'id' | 'status' | 'created_at' | 'user_id'>) => {
      const { data, error: insertError } = await supabase
        .from('project_submissions')
        .insert({ ...entry, status: 'pending' })
        .select()
        .single();
      if (insertError) throw insertError;
      setSubmissions((current) => [data as ProjectSubmission, ...current]);
      return data as ProjectSubmission;
    },
    [],
  );

  const deleteSubmission = useCallback(async (submissionId: string) => {
    const { error: deleteError } = await supabase
      .from('project_submissions')
      .delete()
      .eq('id', submissionId);
    if (deleteError) throw deleteError;
    setSubmissions((current) => current.filter((s) => s.id !== submissionId));
  }, []);

  return { submissions, loading, error, submitProject, deleteSubmission, refetch: fetchSubmissions };
}
