// pages/EntryPage.tsx
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { io, Socket } from "socket.io-client"

let socket: Socket
function initSocket() {
  if (!socket) socket = io("http://localhost:3000")
  return socket
}

export function EntryPage() {
  const navigate = useNavigate()
  const [role, setRole] = useState<"admin" | "member">("member")
  const [sessionId, setSessionId] = useState("")
  const [participantName, setParticipantName] = useState("")
  const [sessionTitle, setSessionTitle] = useState("")

  const handleSubmit = () => {
    const socket = initSocket()
    if (!participantName) return alert("Enter your name")

    if (role === "admin") {
      if (!sessionTitle) return alert("Enter session title")

      // Admin creates session
      socket.emit(
        "create_session",
        { title: sessionTitle, ownerName: participantName },
        (res: { success: boolean; sessionId: string; participantId: string }) => {
          if (res.success) {
            // Redirect to VotePage with sessionId and server-generated participantId
            navigate(
              `/vote/${res.sessionId}?name=${participantName}&role=admin&participantId=${res.participantId}`
            )
          } else {
            alert("Failed to create session")
          }
        }
      )
    } else {
      if (!sessionId) return alert("Enter session ID")

      // Member joins session
      socket.emit(
        "join_session",
        { sessionId, participant: { name: participantName } },
        (res: { success: boolean; participantId?: string; error?: string }) => {
          if (res.success && res.participantId) {
            navigate(
              `/vote/${sessionId}?name=${participantName}&role=member&participantId=${res.participantId}`
            )
          } else {
            alert(res.error || "Failed to join session")
          }
        }
      )
    }
  }

  return (
    <Card className="max-w-md mx-auto mt-20 p-6">
      <CardHeader>
        <CardTitle>Join Confusense</CardTitle>
        <CardDescription>Select your role and enter details</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <RadioGroup value={role} onValueChange={(val) => setRole(val as "admin" | "member")} className="flex gap-4">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="admin" id="role-admin" />
            <Label htmlFor="role-admin">Admin</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="member" id="role-member" />
            <Label htmlFor="role-member">Member</Label>
          </div>
        </RadioGroup>

        {role === "admin" && (
          <Input
            placeholder="Session Title"
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
          />
        )}

        {role === "member" && (
          <Input
            placeholder="Session ID"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
          />
        )}

        <Input
          placeholder="Your Name"
          value={participantName}
          onChange={(e) => setParticipantName(e.target.value)}
        />

        <Button onClick={handleSubmit}>{role === "admin" ? "Create Session" : "Join Session"}</Button>
      </CardContent>
    </Card>
  )
}
