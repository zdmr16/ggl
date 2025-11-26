import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { contentApi, crawlApi } from '../services/api';

export const useContent = (sessionId, options = {}) => {
  const { includeDuplicates = false } = options;
  const queryClient = useQueryClient();

  // Get content
  const {
    data: contentData,
    isLoading: isLoadingContent,
    refetch: refetchContent,
    error: contentError,
  } = useQuery({
    queryKey: ['content', sessionId, includeDuplicates],
    queryFn: () => contentApi.getContent(sessionId, includeDuplicates),
    enabled: !!sessionId,
  });

  // Get crawl status
  const {
    data: crawlStatusData,
    isLoading: isLoadingCrawlStatus,
    refetch: refetchCrawlStatus,
  } = useQuery({
    queryKey: ['crawlStatus', sessionId],
    queryFn: () => crawlApi.getStatus(sessionId),
    enabled: !!sessionId,
    refetchInterval: (data) => {
      if (data?.sessionStatus === 'crawling') {
        return 2000;
      }
      return false;
    },
  });

  return {
    contents: contentData?.contents || [],
    stats: contentData?.stats || {},
    session: contentData?.session,
    isLoadingContent,
    refetchContent,
    contentError,
    crawlStatus: crawlStatusData?.sessionStatus,
    crawlStats: crawlStatusData?.crawlStats,
    isLoadingCrawlStatus,
    refetchCrawlStatus,
  };
};

export const useContentDetail = (sessionId, contentId) => {
  const {
    data: detailData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['contentDetail', sessionId, contentId],
    queryFn: () => contentApi.getContentById(sessionId, contentId),
    enabled: !!sessionId && !!contentId,
  });

  return {
    content: detailData?.content,
    analysis: detailData?.analysis,
    keywords: detailData?.keywords || [],
    isLoading,
    error,
  };
};

export const useContentComparison = (sessionId) => {
  const {
    data: comparisonData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['contentComparison', sessionId],
    queryFn: () => contentApi.compareContent(sessionId),
    enabled: !!sessionId,
  });

  return {
    comparison: comparisonData?.comparison,
    isLoading,
    error,
  };
};

export const useContentSuggestions = () => {
  const generateMutation = useMutation({
    mutationFn: contentApi.generateSuggestions,
  });

  const generateSuggestions = useCallback(
    async (data) => {
      return generateMutation.mutateAsync(data);
    },
    [generateMutation]
  );

  return {
    generateSuggestions,
    suggestions: generateMutation.data?.suggestions,
    isGenerating: generateMutation.isPending,
    error: generateMutation.error,
  };
};
