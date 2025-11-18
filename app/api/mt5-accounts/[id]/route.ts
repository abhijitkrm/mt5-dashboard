import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import clientPromise from "@/lib/mongodb"
import { MT5Account } from "@/lib/db/models"
import { ObjectId } from "mongodb"

export async function PATCH(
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
    const body = await request.json()

    const client = await clientPromise
    const db = client.db("mt5dashboard")

    // Verify ownership
    const account = await db
      .collection<MT5Account>("mt5_accounts")
      .findOne({
        _id: new ObjectId(id),
        userId: new ObjectId(session.user.id),
      })

    if (!account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 })
    }

    // Update account
    const updateData: any = {
      updatedAt: new Date(),
    }

    if (body.status) {
      updateData.status = body.status
    }

    await db.collection<MT5Account>("mt5_accounts").updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    )

    return NextResponse.json({
      message: "Account updated successfully",
      accountId: id,
    })
  } catch (error) {
    console.error("Update account error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
