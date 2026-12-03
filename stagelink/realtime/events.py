"""The WebSocket event vocabulary (build guide, section 5).

Single source of truth for event names. Web (src/lib/wsEvents.js) and Android
mirror these strings; change them here first. Every frame is JSON:
    {"type": "<event>", ...payload}
Details per event live in docs/WEBSOCKET_EVENTS.md.
"""

# Connection
READY = "ready"                      # server -> client, after auth succeeds

# Chat
CHAT_MESSAGE = "chat.message"        # both
REACTION = "reaction"                # client -> server
MODERATION_REMOVED = "moderation.removed"  # server -> all

# Money (the DB transaction happens in REST first; the socket only announces)
GIFT_SENT = "gift.sent"              # server -> all

# Room state
VIEWER_COUNT = "viewer.count"        # server -> all
STREAM_ENDED = "stream.ended"        # server -> all

# Polls
POLL_OPEN = "poll.open"
POLL_UPDATE = "poll.update"
POLL_CLOSE = "poll.close"            # all three: server -> all

# Guests on stage
GUEST_INVITED = "guest.invited"      # server -> targeted user
GUEST_JOINED = "guest.joined"
GUEST_REMOVED = "guest.removed"

CLIENT_TO_SERVER = {CHAT_MESSAGE, REACTION}
SERVER_TO_CLIENT = {
    READY, CHAT_MESSAGE, MODERATION_REMOVED, GIFT_SENT, VIEWER_COUNT,
    STREAM_ENDED, POLL_OPEN, POLL_UPDATE, POLL_CLOSE,
    GUEST_INVITED, GUEST_JOINED, GUEST_REMOVED,
}
ALL_EVENTS = CLIENT_TO_SERVER | SERVER_TO_CLIENT

# Close codes
CLOSE_UNAUTHORIZED = 4401
CLOSE_FORBIDDEN = 4403
CLOSE_NOT_FOUND = 4404
