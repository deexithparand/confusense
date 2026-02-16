import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { io, Socket } from "socket.io-client"

interface ButtonOutlineProps {
  label: string
  socketEvent: string
  payload?: any
  onClick?: () => void
}

let socket: Socket

// Initialize socket once
function initSocket() {
  if (!socket) {
    socket = io("http://localhost:3000") // replace with your backend URL
  }
  return socket
}

export function ButtonOutline({
  label,
  socketEvent,
  payload,
  onClick,
}: ButtonOutlineProps) {
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    initSocket()
  }, [])

  const handleClick = () => {
    setLoading(true)
    // Emit to socket.io
    socket.emit(socketEvent, payload, (response: any) => {
      console.log("Server response:", response)
      setLoading(false)
    })

    // Call optional onClick callback
    if (onClick) onClick()
  }

  return (
    <Button variant="default" onClick={handleClick} disabled={loading} className="m-3" >
      {loading ? "Processing..." : label.toUpperCase()}
    </Button>
  )
}
