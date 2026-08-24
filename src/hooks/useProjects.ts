import { useCallback, useEffect, useState } from 'react';
import { supabase, type Project, type ProjectVote } from '@/lib/supabase';
import { getVoterToken } from '@/lib/voter';

type ProjectWithVotes = Project & { vote_count: number; has_voted: boolean };

export function useProjects() {
  const [projects, setProjects] = useState<ProjectWithVotes[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [voterToken] = useState(getVoterToken);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [{ data: projectData, error: projectError }, { data: voteData, error: voteError }] =
        await Promise.all([
          supabase.from('projects').select('*').order('display_order', { ascending: true }),
          supabase.from('project_votes').select('project_id, voter_token'),
        ]);

      if (projectError) throw projectError;
      if (voteError) throw voteError;

      const voteCounts = new Map<string, number>();
      const votedSet = new Set<string>();
      for (const vote of (voteData as ProjectVote[]) ?? []) {
        voteCounts.set(vote.project_id, (voteCounts.get(vote.project_id) ?? 0) + 1);
        if (vote.voter_token === voterToken) votedSet.add(vote.project_id);
      }

      setProjects(
        (projectData as Project[] ?? []).map((project) => ({
          ...project,
          vote_count: voteCounts.get(project.id) ?? 0,
          has_voted: votedSet.has(project.id),
        })),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar projetos');
    } finally {
      setLoading(false);
    }
  }, [voterToken]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const toggleVote = useCallback(
    async (projectId: string) => {
      const project = projects.find((p) => p.id === projectId);
      if (!project) return;

      if (project.has_voted) {
        setProjects((current) =>
          current.map((p) =>
            p.id === projectId ? { ...p, has_voted: false, vote_count: Math.max(0, p.vote_count - 1) } : p,
          ),
        );
        const { error: deleteError } = await supabase
          .from('project_votes')
          .delete()
          .eq('project_id', projectId)
          .eq('voter_token', voterToken);
        if (deleteError) fetchProjects();
      } else {
        setProjects((current) =>
          current.map((p) =>
            p.id === projectId ? { ...p, has_voted: true, vote_count: p.vote_count + 1 } : p,
          ),
        );
        const { error: insertError } = await supabase
          .from('project_votes')
          .insert({ project_id: projectId, voter_token: voterToken });
        if (insertError) fetchProjects();
      }
    },
    [projects, voterToken, fetchProjects],
  );

  return { projects, loading, error, toggleVote, refetch: fetchProjects };
}
