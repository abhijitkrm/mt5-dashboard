"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { columns, Account } from "./columns"
import { DataTable } from "./data-table"
import { useMT5Accounts } from "@/lib/hooks/use-mt5-accounts"
import { useMemo, useEffect, useState } from "react"
import { AddAccountDialog } from "@/components/add-account-dialog"

export default function AccountsPage() {
  const { data: mt5Accounts, isLoading, error } = useMT5Accounts()
  const [balanceData, setBalanceData] = useState<Record<string, { balance: number; profit: number }>>({})

  // Fetch balance and positions for all accounts
  useEffect(() => {
    if (mt5Accounts && mt5Accounts.length > 0) {
      const fetchAccountData = async (account: any) => {
        try {
          // Fetch balance
          const balanceResponse = await fetch(`/api/mt5-accounts/${account._id}/balance`)
          if (balanceResponse.ok) {
            const balanceData = await balanceResponse.json()
            setBalanceData((prev) => ({
              ...prev,
              [account._id]: {
                balance: balanceData.balance,
                profit: balanceData.profit,
              },
            }))
          }

          // Fetch positions to determine status
          const positionsResponse = await fetch(`/api/mt5-accounts/${account._id}/positions`)
          if (positionsResponse.ok) {
            const positionsData = await positionsResponse.json()
            // Update account status in database
            await fetch(`/api/mt5-accounts/${account._id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                status: positionsData.count > 0 ? 'active' : 'inactive' 
              }),
            })
          }
        } catch (error) {
          console.error(`Failed to fetch data for account ${account._id}:`, error)
        }
      }

      // Initial fetch
      mt5Accounts.forEach(fetchAccountData)

      // Set up interval to refresh every 30 seconds
      const interval = setInterval(() => {
        mt5Accounts.forEach(fetchAccountData)
      }, 30000)

      return () => clearInterval(interval)
    }
  }, [mt5Accounts])

  const accounts: Account[] = useMemo(() => {
    if (!mt5Accounts) return []
    
    return mt5Accounts.map((account) => {
      const liveData = balanceData[account._id]
      
      return {
        id: account._id,
        broker: account.broker,
        server: account.server,
        account: account.accountNumber,
        balance: liveData?.balance || account.balance || 0,
        pnl: liveData?.profit || account.pnl || 0,
        status: account.status,
      }
    })
  }, [mt5Accounts, balanceData])

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col items-center">
          <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6 w-full max-w-7xl">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Trading Accounts</h2>
                <p className="text-muted-foreground mt-1">
                  Manage and monitor all your MT5 trading accounts in one place
                </p>
              </div>
              <AddAccountDialog />
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <p className="text-muted-foreground">Loading accounts...</p>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="flex items-center justify-center py-8">
                <p className="text-destructive">Failed to load accounts. Please try again.</p>
              </div>
            )}

            {/* Data Table */}
            {!isLoading && !error && (
              <DataTable columns={columns} data={accounts} />
            )}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
