# Kalvium SocialConnect API

## Overview
Simple Express backend that supports:
- `POST /api/posts` to create a post
- `GET  /api/posts` to fetch all posts (newest first)

Posts stored in `data/posts.json`.

## Validation rules
- `content` (string): required, 1-280 chars
- `author` (string): required
- `tags` (optional): array of strings, max 5 tags

## Start locally
1. `npm install`
2. `node server.js` or `npm start`
3. Visit `http://localhost:3000/` to see health check.

## Deploy to Render
1. Push repo to GitHub.
2. On render.com -> New -> Web Service.
3. Connect repo, set:
   - Name: `social-api-[yourname]`
   - Environment: Node
   - Build command: `npm install`
   - Start command: `npm start`
4. Deploy. Service URL will be `https://<your-service>.onrender.com`.

## Testing endpoints (curl)

- Create a post:
## Notes
- The server listens on `process.env.PORT || 3000`.
- File operations include error handling and will backup corrupted files.