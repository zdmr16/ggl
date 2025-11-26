import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { searchApi, crawlApi } from '../services/api';

export const useSearch = () => {
  const queryClient = useQueryClient();
  const [currentSessionId, setCurrentSessionId] = useState(null);

  // Get all sessions
  const {
    data: sessionsData,
    isLoading: isLoadingSessions,
    refetch: refetchSessions,
  } = useQuery({
    queryKey: ['sessions'],
    queryFn: searchApi.getAllSessions,
  });

  // Start search mutation
  const startSearchMutation = useMutation({
    mutationFn: searchApi.startSearch,
    onSuccess: (data) => {
      setCurrentSessionId(data.sessionId);
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
  });

  // Delete session mutation
  const deleteSessionMutation = useMutation({
    mutationFn: searchApi.deleteSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
  });

  // Start search
  const startSearch = useCallback(
    async (searchData) => {
      return startSearchMutation.mutateAsync(searchData);
    },
    [startSearchMutation]
  );

  // Delete session
  const deleteSession = useCallback(
    async (sessionId) => {
      return deleteSessionMutation.mutateAsync(sessionId);
    },
    [deleteSessionMutation]
  );

  return {
    sessions: sessionsData?.sessions || [],
    isLoadingSessions,
    refetchSessions,
    currentSessionId,
    setCurrentSessionId,
    startSearch,
    isStartingSearch: startSearchMutation.isPending,
    searchError: startSearchMutation.error,
    deleteSession,
    isDeletingSession: deleteSessionMutation.isPending,
  };
};

export const useSearchSession = (sessionId) => {
  const queryClient = useQueryClient();

  // Get session status
  const {
    data: statusData,
    isLoading: isLoadingStatus,
    refetch: refetchStatus,
  } = useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => searchApi.getStatus(sessionId),
    enabled: !!sessionId,
    refetchInterval: (data) => {
      const status = data?.session?.status;
      if (status === 'searching' || status === 'crawling') {
        return 2000; // Poll every 2 seconds while in progress
      }
      return false;
    },
  });

  // Get search results
  const {
    data: resultsData,
    isLoading: isLoadingResults,
    refetch: refetchResults,
  } = useQuery({
    queryKey: ['results', sessionId],
    queryFn: () => searchApi.getResults(sessionId),
    enabled: !!sessionId && statusData?.session?.status === 'completed',
  });

  // Start crawl mutation
  const startCrawlMutation = useMutation({
    mutationFn: () => crawlApi.startCrawl(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['session', sessionId] });
    },
  });

  // Start crawling
  const startCrawl = useCallback(async () => {
    return startCrawlMutation.mutateAsync();
  }, [startCrawlMutation]);

  return {
    session: statusData?.session,
    resultsFound: statusData?.session?.resultsFound || 0,
    isLoadingStatus,
    refetchStatus,
    results: resultsData?.results || [],
    groupedResults: resultsData?.groupedResults || {},
    isLoadingResults,
    refetchResults,
    startCrawl,
    isStartingCrawl: startCrawlMutation.isPending,
    crawlError: startCrawlMutation.error,
  };
};
