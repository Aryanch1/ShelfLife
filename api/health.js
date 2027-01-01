// ShelfLife health endpoint (Vercel serverless, Node).
module.exports = (req, res) => {
  res.status(200).json({
    status: 'ok',
    app: 'shelflife',
    coach: (process.env.GEMINI_API_KEY || '').trim() ? 'live' : 'demo',
  });
};
