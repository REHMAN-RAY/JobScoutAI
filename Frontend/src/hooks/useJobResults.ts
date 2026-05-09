import { useQuery } from '@tanstack/react-query'
import { getResults } from '../api/jobscout'
import { JobResultsResponse } from '../types'

export function useJobResults(sessionId: string | null, minScore?: number, limit?: number) {
  return useQuery<JobResultsResponse>({
    queryKey: ['jobResults', sessionId, minScore, limit],
    queryFn: () => getResults(sessionId!, minScore, limit),
    enabled: Boolean(sessionId),
    staleTime: 1000 * 60 * 5,
  })
}
