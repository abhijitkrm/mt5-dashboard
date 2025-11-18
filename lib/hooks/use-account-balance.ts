import { useQuery } from '@tanstack/react-query'

interface AccountBalance {
  accountId: string
  balance: number
  equity: number
  profit: number
  margin: number
  marginFree: number
  marginLevel: number
  currency: string
  leverage: number
  retrievedAt: string
}

export function useAccountBalance(accountId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ['account-balance', accountId],
    queryFn: async () => {
      const response = await fetch(`/api/mt5-accounts/${accountId}/balance`)
      if (!response.ok) {
        throw new Error('Failed to fetch account balance')
      }
      return response.json() as Promise<AccountBalance>
    },
    enabled,
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}
