import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getProjects } from '@/lib/firestore';
import { isFirebaseConfigured } from '@/lib/firebase';
import { DEFAULT_PROJECTS } from '@/data/defaults';
import { toGames } from '@/data/games';

export function useGames() {
  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
    enabled: isFirebaseConfigured,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const games = useMemo(() => (isLoading ? [] : toGames(data ?? DEFAULT_PROJECTS)), [data, isLoading]);
  return { games, isLoading };
}
