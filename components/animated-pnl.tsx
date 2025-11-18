"use client"

import { useEffect, useState, useRef } from "react"
import { cn } from "@/lib/utils"

interface AnimatedPnLProps {
  value: number
  className?: string
}

export function AnimatedPnL({ value, className }: AnimatedPnLProps) {
  const [previousValue, setPreviousValue] = useState(value)
  const [changeDirection, setChangeDirection] = useState<"up" | "down" | null>(null)
  const [isBlinking, setIsBlinking] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)

  useEffect(() => {
    if (value !== previousValue && previousValue !== 0) {
      // Determine direction
      const direction = value > previousValue ? "up" : "down"
      setChangeDirection(direction)
      setIsBlinking(true)

      // Clear any existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // Stop blinking and clear direction after 1 second
      timeoutRef.current = setTimeout(() => {
        setIsBlinking(false)
        setChangeDirection(null)
      }, 1000)
    }

    setPreviousValue(value)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [value, previousValue])

  const isPositive = value >= 0

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded px-2 py-1 text-sm font-semibold tabular-nums transition-all duration-300",
        // Blinking state with background (flipped colors)
        isBlinking && changeDirection === "up" && "bg-red-500 !text-white animate-pulse",
        isBlinking && changeDirection === "down" && "bg-green-500 !text-white animate-pulse",
        // Default state - show positive/negative color with !important to override parent
        !isBlinking && (isPositive ? "!text-green-600 dark:!text-green-400" : "!text-red-600 dark:!text-red-400"),
        className
      )}
    >
      {isPositive ? "+$" : "-$"}{Math.abs(value).toFixed(2)}
    </span>
  )
}
