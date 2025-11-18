import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import clientPromise from "@/lib/mongodb"
import { MT5Account } from "@/lib/db/models"
import { ObjectId } from "mongodb"
import { decrypt } from "@/lib/crypto"

const MT5_API_BASE_URL = process.env.MT5_API_BASE_URL || "http://45-82-67-153.hosted-by-worldstream.net:8000"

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

    const client = await clientPromise
    const db = client.db("mt5dashboard")

    // Find the account and verify ownership
    const account = await db
      .collection<MT5Account>("mt5_accounts")
      .findOne({
        _id: new ObjectId(id),
        userId: new ObjectId(session.user.id),
      })

    if (!account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 })
    }

    // Decrypt the password
    const decryptedPassword = decrypt(account.password)

    // Fetch positions from MT5 API
    const url = `${MT5_API_BASE_URL}/positions?server=${encodeURIComponent(
      account.server
    )}&login=${encodeURIComponent(account.accountNumber)}&password=${encodeURIComponent(
      decryptedPassword
    )}`

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error("Failed to fetch positions from MT5 API")
    }

    const data = await response.json()

    if (data.status !== "ok") {
      return NextResponse.json(
        { error: "MT5 API returned error", details: data },
        { status: 500 }
      )
    }

    // Determine status based on position count
    const positionCount = data.data.count
    const status = positionCount > 0 ? "Active" : "Not Active"

    // Format positions
    const positions = data.data.positions.map((pos: any) => ({
      ticket: pos.ticket,
      symbol: pos.symbol,
      type: pos.type === 0 ? "Buy" : "Sell",
      volume: pos.volume,
      priceOpen: pos.price_open,
      priceCurrent: pos.price_current,
      profit: pos.profit,
      swap: pos.swap,
      sl: pos.sl,
      tp: pos.tp,
      time: pos.time,
      comment: pos.comment,
      magic: pos.magic,
    }))

    // Return formatted response
    return NextResponse.json({
      accountId: id,
      status,
      count: positionCount,
      positions,
      unrealized: data.data.unrealized,
      retrievedAt: data.data._retrieved_at,
    })
  } catch (error) {
    console.error("Get positions error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
