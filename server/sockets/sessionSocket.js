import { randomUUID } from "crypto";
import { castVote, createSession, getSession } from "../state.js";

export function registerSessionSocket(io) {
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // CREATE SESSION (admin)
    socket.on("create_session", (data, callback) => {
      const sessionId = randomUUID();

      const session = createSession({
        id: sessionId,
        title: data.title,
        ownerName: data.ownerName,
        ownerId: randomUUID(), // server-generated admin participantId
      });

      // Add admin as participant
      session.participants.set(session.ownerId, { id: session.ownerId, name: data.ownerName });

      socket.join(sessionId);

      console.log("Session created:", sessionId, "Admin ID:", session.ownerId);

      if (callback) callback({ success: true, sessionId, participantId: session.ownerId });
    });

    // JOIN SESSION (member)
    socket.on("join_session", ({ sessionId, participant }, callback) => {
      const session = getSession(sessionId);
      if (!session) {
        if (callback) callback({ success: false, error: "Session not found" });
        return;
      }

      const participantId = randomUUID(); // server-generated unique ID
      const newParticipant = { id: participantId, name: participant.name };

      session.participants.set(participantId, newParticipant);

      socket.join(sessionId);

      console.log("Participant joined session:", sessionId, "Participant ID:", participantId);

      // Notify everyone in session
      io.to(sessionId).emit("participants_updated", {
        count: session.participants.size,
      });

      // Return participantId to client
      if (callback) callback({ success: true, participantId });
    });

    // CAST VOTE
    socket.on("cast_vote", ({ sessionId, participantId, vote }) => {
      const voteCounts = castVote(sessionId, participantId, vote);
      if (!voteCounts) return;

      // Log the session info
      const session = getSession(sessionId);
      if (session) {
        console.log(`--- Session ${sessionId} vote update ---`);
        console.log("Participants:", Array.from(session.participants.values()));
        console.log("Votes:", {
          understood: Array.from(session.votes.understood),
          somewhat: Array.from(session.votes.somewhat),
          notUnderstood: Array.from(session.votes.notUnderstood),
        });
        console.log("-------------------------------");
      }

      io.to(sessionId).emit("vote_updated", voteCounts);
    });

    // GET VOTES
    socket.on("get_votes", ({ sessionId }, callback) => {
      const session = getSession(sessionId);
      if (!session) return callback({ understood: 0, somewhat: 0, notUnderstood: 0 });
      const { votes } = session;
      callback({
        understood: votes.understood.size,
        somewhat: votes.somewhat.size,
        notUnderstood: votes.notUnderstood.size
      });
    });


    // DISCONNECT
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });
}
