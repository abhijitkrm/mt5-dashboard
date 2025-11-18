import { ObjectId } from 'mongodb'

export interface User {
  _id?: ObjectId
  email: string
  password: string
  name: string
  createdAt: Date
  updatedAt: Date
}

export interface MT5Account {
  _id?: ObjectId
  userId: ObjectId
  broker: string
  server: string
  accountNumber: string
  password: string // Encrypted
  status: 'active' | 'inactive'
  balance?: number
  equity?: number
  pnl?: number
  createdAt: Date
  updatedAt: Date
}

export interface AccountHistory {
  _id?: ObjectId
  accountId: ObjectId
  userId: ObjectId
  date: Date
  balance: number
  equity: number
  pnl: number
  margin: number
  marginFree: number
  marginLevel: number
  openPositions: number
  createdAt: Date
}
