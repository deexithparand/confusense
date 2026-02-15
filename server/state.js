// Master DB
const sessions = new Map();

/*
Session Structure:

{
  id,
  title,
  ownerName,
  ownerId,
  meetingId,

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

export function createSession({ id, title, ownerName, ownerId, meetingId }) {
  const session = {
    id,
    title,
    ownerName,
    ownerId,
    meetingId,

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
