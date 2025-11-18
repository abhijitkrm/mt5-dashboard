"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { IconExternalLink } from "@tabler/icons-react"
import { AnimatedPnL } from "@/components/animated-pnl"

export type Account = {
  id: string
  broker: string
  server: string
  account: string
  balance: number
  pnl: number
  status: "active" | "inactive"
}

export const columns: ColumnDef<Account>[] = [
  {
    accessorKey: "broker",
    header: "Broker",
    cell: ({ row }) => <div className="font-medium">{row.getValue("broker")}</div>,
  },
  {
    accessorKey: "server",
    header: "Server",
    cell: ({ row }) => (
      <div className="text-muted-foreground">{row.getValue("server")}</div>
    ),
  },
  {
    accessorKey: "account",
    header: "Account",
    cell: ({ row }) => <div className="font-mono">{row.getValue("account")}</div>,
  },
  {
    accessorKey: "balance",
    header: () => <div className="text-right">Balance</div>,
    cell: ({ row }) => {
      const balance = parseFloat(row.getValue("balance"))
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(balance)
      return <div className="text-right font-semibold tabular-nums">{formatted}</div>
    },
  },
  {
    accessorKey: "pnl",
    header: () => <div className="text-right">P&L</div>,
    cell: ({ row }) => {
      const pnl = parseFloat(row.getValue("pnl"))
      return (
        <div className="text-right">
          <AnimatedPnL value={pnl} />
        </div>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string
      return (
        <Badge variant={status === "active" ? "default" : "secondary"}>
          {status}
        </Badge>
      )
    },
  },
  {
    id: "actions",
    header: () => <div className="text-center">Actions</div>,
    cell: ({ row }) => {
      const accountId = row.original.id
      return (
        <div className="text-center">
          <Button variant="ghost" size="sm" asChild>
            <a href={`/accounts/${accountId}`}>
              <IconExternalLink className="h-4 w-4" />
              <span className="sr-only">View details</span>
            </a>
          </Button>
        </div>
      )
    },
  },
]
