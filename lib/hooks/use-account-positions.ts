import { useQuery } from '@tanstack/react-query'

interface Position {
  ticket: number
  symbol: string
  type: "Buy" | "Sell"
  volume: number
  priceOpen: number
  priceCurrent: number
  profit: number
  swap: number
  sl: number
  tp: number
  time: number
  comment: string
  magic: number
}

interface AccountPositions {
  accountId: string
  status: "Active" | "Not Active"
  count: number
  positions: Position[]
  unrealized: number
  retrievedAt: string
}

export function useAccountPositions(accountId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ['account-positions', accountId],
    queryFn: async () => {
      const response = await fetch(`/api/mt5-accounts/${accountId}/positions`)
      if (!response.ok) {
        throw new Error('Failed to fetch account positions')
      }
      return response.json() as Promise<AccountPositions>
    },
    enabled,
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}
