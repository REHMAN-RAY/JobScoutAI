import { useQuery } from '@tanstack/react-query'
import { getStatus } from '../api/jobscout'
import { StatusResponse } from '../types'

export function useJobStatus(sessionId: string | null) {
  return useQuery<StatusResponse>({
    queryKey: ['jobStatus', sessionId],
    queryFn: () => getStatus(sessionId!),
    enabled: Boolean(sessionId),
    refetchInterval: (query) =>
      query?.state.data?.status === 'processing' ? 3000 : false,
  })
}
