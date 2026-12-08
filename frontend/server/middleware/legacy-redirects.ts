/**
 * Keep old storefront links working after the catalog moved to /beats, /kits,
 * and /notes. The legacy pages stay in place for the admin side.
 */
export default defineEventHandler((event) => {
  const path = getRequestURL(event).pathname;

  const kitMatch = path.match(/^\/drumkit\/show\/(\d+)(?:\/|$)/);
  if (kitMatch) {
    return sendRedirect(event, `/kits/${kitMatch[1]}`, 301);
  }

  const noteMatch = path.match(/^\/blogpost\/(\d+)(?:\/|$)/);
  if (noteMatch) {
    return sendRedirect(event, `/notes/${noteMatch[1]}`, 301);
  }
});
