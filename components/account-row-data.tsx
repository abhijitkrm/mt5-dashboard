"use client"

import { useAccountBalance } from "@/lib/hooks/use-account-balance"
import { useEffect } from "react"

interface AccountRowDataProps {
  accountId: string
  onDataUpdate: (data: { balance: number; profit: number }) => void
}

export function AccountRowData({ accountId, onDataUpdate }: AccountRowDataProps) {
  const { data: balanceData } = useAccountBalance(accountId)

  useEffect(() => {
    if (balanceData) {
      onDataUpdate({
        balance: balanceData.balance,
        profit: balanceData.profit,
      })
    }
  }, [balanceData, onDataUpdate])

  return null
}
