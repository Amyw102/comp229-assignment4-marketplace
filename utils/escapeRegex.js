/**
 * Escape user input before it is used inside a regular expression.
 * Without this, a search such as "(" would throw and ".*" would match
 * every product regardless of its name.
 */
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = escapeRegex;
