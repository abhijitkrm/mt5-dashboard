import { useQuery } from '@tanstack/react-query'

interface AccountPnL {
  accountId: string
  account: {
    balance: number
    currency: string
    equity: number
    leverage: number
    login: number
    margin: number
    marginFree: number
    marginLevel: number
    profit: number
  }
  openPositions: number
  pnl: {
    bySymbol: Record<string, number>
    unrealized: number
  }
  retrievedAt: string
}

export function useAccountPnL(accountId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ['account-pnl', accountId],
    queryFn: async () => {
      const response = await fetch(`/api/mt5-accounts/${accountId}/pnl`)
      if (!response.ok) {
        throw new Error('Failed to fetch account P&L')
      }
      return response.json() as Promise<AccountPnL>
    },
    enabled,
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}
