"use client"

import { TrendingUp } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useLocation } from 'react-router'
import { useParams } from "react-router-dom"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import { io, Socket } from "socket.io-client"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

// --- Chart Configuration ---
const chartConfig = {
  vote: {
    label: "Vote",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

interface ChartData {
  month: string
  vote: number
}

const initialData: ChartData[] = [
  { month: "Understood", vote: 0 },
  { month: "Somewhat", vote: 0 },
  { month: "Not a word", vote: 0 },
]

export function VotePage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const { search } = useLocation()
  const query = new URLSearchParams(search)
  const participantId = query.get("participantId") // Must exist

  const [chartData, setChartData] = useState<ChartData[]>(initialData)

  // Use useRef to store the socket so it persists across renders
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    if (!sessionId || !participantId) {
      console.error("Missing sessionId or participantId!")
      return
    }

    // Initialize socket only once
    if (!socketRef.current) {
      socketRef.current = io("http://localhost:3000")
    }

    const socket = socketRef.current

    // Subscribe to vote updates
    socket.on("vote_updated", (votes: { understood: number, somewhat: number, notUnderstood: number }) => {
      console.log("Vote updated from backend:", votes) // ✅ Debug log
      setChartData([
        { month: "Understood", vote: votes.understood },
        { month: "Somewhat", vote: votes.somewhat },
        { month: "Not a word", vote: votes.notUnderstood },
      ])
    })

    // Optionally, fetch the current vote counts immediately when joining
    socket.emit("get_votes", { sessionId }, (votes: { understood: number, somewhat: number, notUnderstood: number }) => {
      if (votes) {
        setChartData([
          { month: "Understood", vote: votes.understood },
          { month: "Somewhat", vote: votes.somewhat },
          { month: "Not a word", vote: votes.notUnderstood },
        ])
      }
    })

    return () => {
      socket.off("vote_updated")
      // socket.disconnect() // Don't disconnect if you want live updates
    }
  }, [sessionId, participantId, chartData])

  const castVoteHandler = (vote: "understood" | "somewhat" | "notUnderstood") => {
    if (!socketRef.current || !sessionId || !participantId) return
    socketRef.current.emit("cast_vote", { sessionId, participantId, vote })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Confusense</CardTitle>
        <CardDescription>Tell the truth, no one is here to judge you</CardDescription>
      </CardHeader>

      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Bar dataKey="vote" fill="var(--color-vote)" radius={8} />
          </BarChart>
        </ChartContainer>

        {/* Dynamic Buttons */}
        <div className="flex gap-2 mt-4">
          <button
            className="px-4 py-2 bg-green-600 text-white rounded"
            onClick={() => castVoteHandler("understood")}
          >
            Understood
          </button>
          <button
            className="px-4 py-2 bg-yellow-500 text-white rounded"
            onClick={() => castVoteHandler("somewhat")}
          >
            Somewhat
          </button>
          <button
            className="px-4 py-2 bg-red-600 text-white rounded"
            onClick={() => castVoteHandler("notUnderstood")}
          >
            Not a word
          </button>
        </div>
      </CardContent>

      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          Lets try to make it more understandable <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-none">
          Showing total votes in real-time
        </div>
      </CardFooter>
    </Card>
  )
}
