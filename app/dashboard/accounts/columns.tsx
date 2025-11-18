"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { IconExternalLink } from "@tabler/icons-react"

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
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        signDisplay: "always",
      }).format(pnl)
      const isProfitable = pnl >= 0
      return (
        <div className="text-right">
          <Badge
            variant={isProfitable ? "default" : "destructive"}
            className="font-semibold tabular-nums"
          >
            {formatted}
          </Badge>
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
      return (
        <div className="text-center">
          <Button variant="ghost" size="sm">
            <IconExternalLink className="h-4 w-4" />
            <span className="sr-only">View details</span>
          </Button>
        </div>
      )
    },
  },
]
