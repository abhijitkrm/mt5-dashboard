"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { useAccountBalance } from "@/lib/hooks/use-account-balance"
import { useAccountPositions } from "@/lib/hooks/use-account-positions"
import { useMT5Accounts } from "@/lib/hooks/use-mt5-accounts"
import { useParams } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { AnimatedPnL } from "@/components/animated-pnl"

export default function AccountDetailPage() {
  const params = useParams()
  const accountId = params.id as string

  const { data: accounts } = useMT5Accounts()
  const { data: balance, isLoading: balanceLoading } = useAccountBalance(accountId)
  const { data: positions, isLoading: positionsLoading } = useAccountPositions(accountId)

  const account = accounts?.find((acc) => acc._id === accountId)

  if (!account) {
    return (
      <SidebarProvider>
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex items-center justify-center h-full">
            <p>Account not found</p>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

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
          <div className="flex flex-col gap-6 p-4 md:p-6 w-full max-w-7xl">
            {/* Header */}
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-bold tracking-tight">
                  {account.broker} - {account.accountNumber}
                </h2>
                <Badge variant={account.status === "active" ? "default" : "secondary"}>
                  {account.status}
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1">
                {account.server}
              </p>
            </div>

            {/* Account Info - 3 Column Grid */}
            {balanceLoading ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">Loading account info...</p>
                </CardContent>
              </Card>
            ) : balance ? (
              <Card>
                <CardHeader>
                  <CardTitle>Account Information</CardTitle>
                  <CardDescription>Real-time account metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Row 1 */}
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-muted-foreground">Balance</p>
                      <p className="text-2xl font-semibold tabular-nums">
                        ${balance.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-muted-foreground">Equity</p>
                      <p className="text-2xl font-semibold tabular-nums">
                        ${balance.equity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-muted-foreground">Profit/Loss</p>
                      <div className="text-2xl font-semibold tabular-nums">
                        <AnimatedPnL value={balance.profit} className="text-2xl font-semibold !px-0 !py-0 !rounded-none !bg-transparent" />
                      </div>
                    </div>

                    {/* Row 2 */}
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-muted-foreground">Margin</p>
                      <p className="text-2xl font-semibold tabular-nums">
                        ${balance.margin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-muted-foreground">Free Margin</p>
                      <p className="text-2xl font-semibold tabular-nums">
                        ${balance.marginFree.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-muted-foreground">Margin Level</p>
                      <p className="text-2xl font-semibold tabular-nums">
                        {balance.marginLevel.toFixed(2)}%
                      </p>
                    </div>

                    {/* Row 3 */}
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-muted-foreground">Currency</p>
                      <p className="text-2xl font-semibold">{balance.currency}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-muted-foreground">Leverage</p>
                      <p className="text-2xl font-semibold">1:{balance.leverage}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-muted-foreground">Open Positions</p>
                      <p className="text-2xl font-semibold">{positions?.count || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {/* Active Positions */}
            <Card>
              <CardHeader>
                <CardTitle>Active Positions</CardTitle>
                <CardDescription>
                  {positions?.count || 0} open {positions?.count === 1 ? 'position' : 'positions'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {positionsLoading ? (
                  <p className="text-center text-muted-foreground py-8">Loading positions...</p>
                ) : positions && positions.count > 0 ? (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Ticket</TableHead>
                          <TableHead>Symbol</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead className="text-right">Volume</TableHead>
                          <TableHead className="text-right">Open Price</TableHead>
                          <TableHead className="text-right">Current Price</TableHead>
                          <TableHead className="text-right">Profit</TableHead>
                          <TableHead className="text-right">Swap</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {positions.positions.map((position) => (
                          <TableRow key={position.ticket}>
                            <TableCell className="font-mono">{position.ticket}</TableCell>
                            <TableCell className="font-semibold">{position.symbol}</TableCell>
                            <TableCell>
                              <Badge variant={position.type === "Buy" ? "default" : "destructive"}>
                                {position.type}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right tabular-nums">{position.volume}</TableCell>
                            <TableCell className="text-right tabular-nums">
                              {position.priceOpen.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {position.priceCurrent.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right">
                              <AnimatedPnL value={position.profit} className="!px-2 !py-1" />
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              ${position.swap.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No open positions</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
