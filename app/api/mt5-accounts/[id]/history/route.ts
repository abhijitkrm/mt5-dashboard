import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import clientPromise from "@/lib/mongodb"
import { AccountHistory } from "@/lib/db/models"
import { ObjectId } from "mongodb"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Await params
    const { id } = await params

    // Get query parameters for date range
    const { searchParams } = new URL(request.url)
    const days = parseInt(searchParams.get('days') || '30')

    const client = await clientPromise
    const db = client.db("mt5dashboard")

    // Calculate date range
    const endDate = new Date()
    endDate.setHours(23, 59, 59, 999)
    
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    startDate.setHours(0, 0, 0, 0)

    // Fetch history data
    const history = await db
      .collection<AccountHistory>("account_history")
      .find({
        accountId: new ObjectId(id),
        userId: new ObjectId(session.user.id),
        date: {
          $gte: startDate,
          $lte: endDate,
        },
      })
      .sort({ date: 1 })
      .toArray()

    // Format response
    const formattedHistory = history.map((entry) => ({
      date: entry.date,
      balance: entry.balance,
      equity: entry.equity,
      pnl: entry.pnl,
      margin: entry.margin,
      marginFree: entry.marginFree,
      marginLevel: entry.marginLevel,
      openPositions: entry.openPositions,
    }))

    return NextResponse.json({
      accountId: id,
      days,
      count: formattedHistory.length,
      history: formattedHistory,
    })
  } catch (error) {
    console.error("Get history error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
