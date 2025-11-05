// routes/posts.js
const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const router = express.Router();
const DATA_PATH = path.join(__dirname, '..', 'data', 'posts.json');

// Helper: ensure posts file exists and is valid JSON array
async function readPostsFile() {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        // If file exists but not an array, backup and recreate
        await fs.rename(DATA_PATH, DATA_PATH + '.backup.' + Date.now());
        await fs.writeFile(DATA_PATH, JSON.stringify([], null, 2), 'utf8');
        return [];
      }
      return parsed;
    } catch (parseErr) {
      // Corrupted JSON -> backup and recreate
      await fs.rename(DATA_PATH, DATA_PATH + '.corrupt.' + Date.now());
      await fs.writeFile(DATA_PATH, JSON.stringify([], null, 2), 'utf8');
      return [];
    }
  } catch (err) {
    // File missing -> create directory & file
    if (err.code === 'ENOENT') {
      await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
      await fs.writeFile(DATA_PATH, JSON.stringify([], null, 2), 'utf8');
      return [];
    }
    throw err; // propagate unexpected errors
  }
}

async function writePostsFile(posts) {
  const tempPath = DATA_PATH + '.tmp';
  await fs.writeFile(tempPath, JSON.stringify(posts, null, 2), 'utf8');
  await fs.rename(tempPath, DATA_PATH);
}

// GET /api/posts -> return all posts, newest first
router.get('/', async (req, res) => {
  try {
    const posts = await readPostsFile();
    posts.sort((a, b) => b.createdAt - a.createdAt);
    res.json(posts);
  } catch (err) {
    console.error('Error reading posts:', err);
    res.status(500).json({ error: 'Failed to read posts' });
  }
});

// POST /api/posts -> create new post
router.post('/', async (req, res) => {
  try {
    const { content, author, tags } = req.body;

    // Validation
    if (typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ error: 'content is required and must be 1-280 characters' });
    }
    const trimmed = content.trim();
    if (trimmed.length < 1 || trimmed.length > 280) {
      return res.status(400).json({ error: 'content must be between 1 and 280 characters' });
    }

    if (typeof author !== 'string' || author.trim().length === 0) {
      return res.status(400).json({ error: 'author is required' });
    }

    let finalTags = [];
    if (typeof tags !== 'undefined') {
      if (!Array.isArray(tags)) {
        return res.status(400).json({ error: 'tags must be an array of strings (max 5 tags)' });
      }
      if (tags.length > 5) {
        return res.status(400).json({ error: 'max 5 tags allowed' });
      }
      for (const t of tags) {
        if (typeof t !== 'string') {
          return res.status(400).json({ error: 'each tag must be a string' });
        }
        const tt = t.trim();
        if (tt.length === 0) {
          return res.status(400).json({ error: 'tags cannot be empty strings' });
        }
        finalTags.push(tt);
      }
    }

    // Build new post
    const now = Date.now();
    const newPost = {
      postId: String(now) + '-' + Math.floor(Math.random() * 10000), // unique-ish ID
      content: trimmed,
      author: author.trim(),
      tags: finalTags,
      createdAt: now,
      likes: 0,
      status: 'published'
    };

    const posts = await readPostsFile();
    posts.push(newPost);

    await writePostsFile(posts);

    // Return the created post (and status 201)
    res.status(201).json(newPost);
  } catch (err) {
    console.error('Error creating post:', err);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

module.exports = router;
