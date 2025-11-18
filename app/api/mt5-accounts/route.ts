import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import clientPromise from "@/lib/mongodb"
import { MT5Account } from "@/lib/db/models"
import { ObjectId } from "mongodb"
import { encrypt } from "@/lib/crypto"

export async function GET() {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const client = await clientPromise
    const db = client.db("mt5dashboard")

    const accounts = await db
      .collection<MT5Account>("mt5_accounts")
      .find({ userId: new ObjectId(session.user.id) })
      .toArray()

    // Don't send passwords to client
    const sanitizedAccounts = accounts.map(({ password, ...account }) => ({
      ...account,
      _id: account._id?.toString(),
      userId: account.userId.toString(),
    }))

    return NextResponse.json(sanitizedAccounts)
  } catch (error) {
    console.error("Get MT5 accounts error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { broker, server, accountNumber, password } = await request.json()

    if (!broker || !server || !accountNumber || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db("mt5dashboard")

    // Encrypt MT5 password (can be decrypted later for API calls)
    const encryptedPassword = encrypt(password)

    const result = await db.collection<MT5Account>("mt5_accounts").insertOne({
      userId: new ObjectId(session.user.id),
      broker,
      server,
      accountNumber,
      password: encryptedPassword,
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json(
      {
        message: "MT5 account added successfully",
        accountId: result.insertedId.toString(),
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Add MT5 account error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
