// Master DB
const sessions = new Map();

/*
Session Structure:

{
  id,
  title,
  ownerName,
  ownerId,

  participants: Map<participantId, { id, name }>

  votes: {
    understood: Set<participantId>,
    somewhat: Set<participantId>,
    notUnderstood: Set<participantId>
  }

  questions: {
    understood: Map<questionId, questionObject>,
    somewhat: Map<questionId, questionObject>,
    notUnderstood: Map<questionId, questionObject>
  }
}
*/

export function createSession({ id, title, ownerName, ownerId }) {
  const session = {
    id,
    title,
    ownerName,
    ownerId,

    participants: new Map(),

    votes: {
      understood: new Set(),
      somewhat: new Set(),
      notUnderstood: new Set()
    },

    questions: {
      understood: new Map(),
      somewhat: new Map(),
      notUnderstood: new Map()
    }
  };

  sessions.set(id, session);
  return session;
}

export function getSession(sessionId) {
  return sessions.get(sessionId);
}

export function deleteSession(sessionId) {
  return sessions.delete(sessionId);
}

export function getAllSessions() {
  return sessions;
}

// Cast a vote
export function castVote(sessionId, participantId, newVote) {
  const session = sessions.get(sessionId);
  if (!session) return null;

  const participant = session.participants.get(participantId);
  if (!participant) return null; 

  const { votes, questions } = session;

  // Remove participant from all vote buckets
  Object.values(votes).forEach((bucket) => bucket.delete(participantId));

  // Add to new vote bucket
  votes[newVote].add(participantId);

  // Move participant's questions to new bucket
  const categories = ["understood", "somewhat", "notUnderstood"];
  categories.forEach((category) => {
    questions[category].forEach((question, questionId) => {
      if (question.participantId === participantId) {
        questions[category].delete(questionId);
        questions[newVote].set(questionId, question);
      }
    });
  });

  return {
    understood: votes.understood.size,
    somewhat: votes.somewhat.size,
    notUnderstood: votes.notUnderstood.size,
  };
}

// Add participant with server-generated ID
export function joinSession(sessionId, participant) {
  const session = sessions.get(sessionId);
  if (!session) return null;

  // participant.id should already be unique UUID
  session.participants.set(participant.id, participant);

  return session;
}
