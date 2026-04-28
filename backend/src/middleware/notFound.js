/**
 * middleware/notFound.js

 * Catch-all for routes that do not match any registered handler.
 */

const notFound = (req, res) => {
  res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.originalUrl}` });
};

module.exports = notFound;
