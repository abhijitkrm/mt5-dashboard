import { useQuery } from '@tanstack/react-query'

interface HistoryEntry {
  date: Date
  balance: number
  equity: number
  pnl: number
  margin: number
  marginFree: number
  marginLevel: number
  openPositions: number
}

interface AccountHistoryResponse {
  accountId: string
  days: number
  count: number
  history: HistoryEntry[]
}

export function useAccountHistory(
  accountId: string,
  days: number = 30,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: ['account-history', accountId, days],
    queryFn: async () => {
      const response = await fetch(
        `/api/mt5-accounts/${accountId}/history?days=${days}`
      )
      if (!response.ok) {
        throw new Error('Failed to fetch account history')
      }
      return response.json() as Promise<AccountHistoryResponse>
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
