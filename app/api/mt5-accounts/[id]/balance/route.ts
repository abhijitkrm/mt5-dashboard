import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import clientPromise from "@/lib/mongodb"
import { MT5Account, AccountHistory } from "@/lib/db/models"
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

    // Fetch account info from MT5 API
    const url = `${MT5_API_BASE_URL}/account_info?server=${encodeURIComponent(
      account.server
    )}&login=${encodeURIComponent(account.accountNumber)}&password=${encodeURIComponent(
      decryptedPassword
    )}`

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error("Failed to fetch account info from MT5 API")
    }

    const data = await response.json()

    if (data.status !== "ok") {
      return NextResponse.json(
        { error: "MT5 API returned error", details: data },
        { status: 500 }
      )
    }

    // Update balance, equity, and profit in database
    await db.collection<MT5Account>("mt5_accounts").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          balance: data.data.balance,
          equity: data.data.equity,
          pnl: data.data.profit,
          updatedAt: new Date(),
        },
      }
    )

    // Store daily history snapshot
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Start of day

    // Check if we already have a snapshot for today
    const existingSnapshot = await db
      .collection<AccountHistory>("account_history")
      .findOne({
        accountId: new ObjectId(id),
        date: today,
      })

    if (!existingSnapshot) {
      // Get position count for history
      let openPositions = 0
      try {
        const posUrl = `${MT5_API_BASE_URL}/positions?server=${encodeURIComponent(
          account.server
        )}&login=${encodeURIComponent(account.accountNumber)}&password=${encodeURIComponent(
          decryptedPassword
        )}`
        const posResponse = await fetch(posUrl)
        if (posResponse.ok) {
          const posData = await posResponse.json()
          openPositions = posData.data?.count || 0
        }
      } catch (error) {
        console.error("Failed to fetch positions for history:", error)
      }

      // Create new daily snapshot
      await db.collection<AccountHistory>("account_history").insertOne({
        accountId: new ObjectId(id),
        userId: new ObjectId(session.user.id),
        date: today,
        balance: data.data.balance,
        equity: data.data.equity,
        pnl: data.data.profit,
        margin: data.data.margin,
        marginFree: data.data.margin_free,
        marginLevel: data.data.margin_level,
        openPositions,
        createdAt: new Date(),
      })
    }

    // Return formatted response
    return NextResponse.json({
      accountId: id,
      balance: data.data.balance,
      equity: data.data.equity,
      profit: data.data.profit,
      margin: data.data.margin,
      marginFree: data.data.margin_free,
      marginLevel: data.data.margin_level,
      currency: data.data.currency,
      leverage: data.data.leverage,
      retrievedAt: data.data._retrieved_at,
    })
  } catch (error) {
    console.error("Get balance error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
