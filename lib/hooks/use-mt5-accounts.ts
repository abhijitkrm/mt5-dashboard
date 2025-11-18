import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { MT5Account } from '@/lib/db/models'

interface MT5AccountResponse extends Omit<MT5Account, '_id' | 'userId' | 'password'> {
  _id: string
  userId: string
}

export function useMT5Accounts() {
  return useQuery({
    queryKey: ['mt5-accounts'],
    queryFn: async () => {
      const response = await fetch('/api/mt5-accounts')
      if (!response.ok) {
        throw new Error('Failed to fetch MT5 accounts')
      }
      return response.json() as Promise<MT5AccountResponse[]>
    },
  })
}

export function useAddMT5Account() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      broker: string
      server: string
      accountNumber: string
      password: string
    }) => {
      const response = await fetch('/api/mt5-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add MT5 account')
      }

      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mt5-accounts'] })
    },
  })
}
