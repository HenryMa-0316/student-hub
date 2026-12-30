type RequestWindow = {
  timestamps: number[];
};

const voteWindows = new Map<string, RequestWindow>();
const commentWindows = new Map<string, RequestWindow>();

function isAllowed(
  windows: Map<string, RequestWindow>,
  key: string,
  limit: number,
  windowMs: number,
  now: number,
) {
  const window = windows.get(key) ?? { timestamps: [] };
  window.timestamps = window.timestamps.filter(
    (timestamp) => now - timestamp < windowMs,
  );

  if (window.timestamps.length >= limit) {
    windows.set(key, window);
    return false;
  }

  window.timestamps.push(now);
  windows.set(key, window);
  return true;
}

export function isVoteRequestAllowed(key: string, now = Date.now()) {
  return isAllowed(voteWindows, key, 5, 60 * 1000, now);
}

export function isCommentRequestAllowed(
  pollId: string,
  sessionKey: string,
  now = Date.now(),
) {
  return isAllowed(
    commentWindows,
    `${pollId}:${sessionKey}`,
    5,
    60 * 60 * 1000,
    now,
  );
}
