"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { IconPlus } from "@tabler/icons-react"
import { columns, Account } from "./columns"
import { DataTable } from "./data-table"
import { useMT5Accounts } from "@/lib/hooks/use-mt5-accounts"
import { useEffect, useMemo } from "react"

export default function AccountsPage() {
  const { data: mt5Accounts, isLoading, error } = useMT5Accounts()

  const accounts: Account[] = useMemo(() => {
    if (!mt5Accounts) return []
    
    return mt5Accounts.map((account) => ({
      id: account._id,
      broker: account.broker,
      server: account.server,
      account: account.accountNumber,
      balance: account.balance || 0,
      pnl: account.pnl || 0,
      status: account.status,
    }))
  }, [mt5Accounts])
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
        <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Trading Accounts</h2>
              <p className="text-muted-foreground mt-1">
                Manage and monitor all your MT5 trading accounts in one place
              </p>
            </div>
            <Button>
              <IconPlus className="mr-2 h-4 w-4" />
              Add Account
            </Button>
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
      </SidebarInset>
    </SidebarProvider>
  )
}
