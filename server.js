// server.js
const express = require('express');
const cors = require('cors');
const postsRouter = require('./routes/posts');

const app = express();

app.use(cors()); // allow frontend to fetch
app.use(express.json());

// API routes
app.use('/api/posts', postsRouter);

// Basic health check
app.get('/', (req, res) => {
  res.send('SocialConnect API is running');
});

// Error handler (fallback)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`SocialConnect API listening on port ${PORT}`);
});
