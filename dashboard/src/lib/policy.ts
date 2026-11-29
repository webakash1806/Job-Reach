// Numbers the privacy page promises. The database indexes read the same values, so they cannot drift apart.

/** Collected emails nobody has been sent anything are deleted this long after they were collected. */
export const UNCONTACTED_RETENTION_DAYS = 90;
/** Signed-out or expired sign-in sessions are removed this long after their 90-day limit. */
export const SESSION_CLEANUP_DAYS = 7;
/** Sign-in: stays signed in while used at least this often... */
export const REFRESH_TTL_DAYS = 30;
/** ...but signs in again after this many days no matter what. */
export const ABSOLUTE_TTL_DAYS = 90;
/** The worker looks for replies this often. */
export const IMAP_CHECK_MINUTES = 10;
