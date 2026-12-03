// Mirror of stagelink/realtime/events.py. Change the backend file first.
export const WS = Object.freeze({
  READY: "ready",
  CHAT_MESSAGE: "chat.message",
  REACTION: "reaction",
  MODERATION_REMOVED: "moderation.removed",
  GIFT_SENT: "gift.sent",
  VIEWER_COUNT: "viewer.count",
  STREAM_ENDED: "stream.ended",
  POLL_OPEN: "poll.open",
  POLL_UPDATE: "poll.update",
  POLL_CLOSE: "poll.close",
  GUEST_INVITED: "guest.invited",
  GUEST_JOINED: "guest.joined",
  GUEST_REMOVED: "guest.removed",
});

export const WS_CLOSE = Object.freeze({
  UNAUTHORIZED: 4401,
  FORBIDDEN: 4403,
  NOT_FOUND: 4404,
});
