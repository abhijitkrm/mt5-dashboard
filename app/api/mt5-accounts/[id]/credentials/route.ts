import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import clientPromise from "@/lib/mongodb"
import { MT5Account } from "@/lib/db/models"
import { ObjectId } from "mongodb"
import { decrypt } from "@/lib/crypto"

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

    // Return credentials for MT5 API
    return NextResponse.json({
      broker: account.broker,
      server: account.server,
      accountNumber: account.accountNumber,
      password: decryptedPassword,
    })
  } catch (error) {
    console.error("Get credentials error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
