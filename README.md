# Rate Limit Demo

An interactive web application for testing and demonstrating Cloudflare's rate limiting capabilities across different user tiers. Built with SvelteKit and deployed on Cloudflare Workers.

## Overview

This project provides a user-friendly interface to test rate limiting behavior with different subscription plans (Free, Pro, Enterprise) and custom predefined limits. It communicates with a backend rate limiter service (`ratelimit-workers`) to enforce rate limits using JWT-based authentication.

## Features

- **Multiple User Tiers**: Test rate limiting across three subscription plans
  - Free User: 100 requests/minute
  - Pro User: 200 requests/minute
  - Enterprise User: 300 requests/minute

- **Custom Rate Limits**: Override plan limits with predefined limits (10, 20, or 30 requests/minute) stored in Cloudflare KV

- **Interactive Testing**:
  - Send 10 sequential requests with 50ms delays
  - Rapid fire mode: Send 110% of plan limit to trigger rate limiting
  - Real-time request counter and status tracking
  - Visual feedback with color-coded responses (green: success, orange: rate limited, red: error)

- **KV Storage Integration**: Query and save custom rate limit overrides to Cloudflare KV with 1-hour TTL

## Tech Stack

- **Framework**: SvelteKit 2.50.2
- **Styling**: TailwindCSS 4.1.18
- **Runtime**: Cloudflare Workers
- **Authentication**: JWT (jose 6.1.3)
- **Language**: TypeScript 5.9.3

## Project Structure

```
src/
├── routes/
│   ├── +page.svelte          # Main UI component with interactive demo
│   ├── +layout.svelte        # Layout wrapper
│   ├── layout.css            # Layout styles
│   ├── types.d.ts            # TypeScript type definitions
│   └── api/
│       ├── request/
│       │   └── +server.ts    # POST endpoint for rate limit verification
│       └── kv/
│           └── +server.ts    # GET/POST endpoints for KV operations
├── lib/
│   └── index.ts              # Library exports
├── app.html                  # HTML template
├── app.d.ts                  # App type definitions
└── worker-configuration.d.ts # Cloudflare Worker types
```

## Setup & Installation

### Prerequisites

- Node.js 18+
- pnpm (or npm/yarn)
- Cloudflare account with Workers enabled
- Access to the `ratelimit-workers` service

### Installation

1. Clone the repository:

```bash
git clone <repo-url>
cd ratelimit-demo
```

2. Install dependencies:

```bash
pnpm install
```

3. Configure environment variables in `.env`:

```env
SECRET_KEY=your_secret_key_here
```

4. Update `wrangler.jsonc` with your Cloudflare credentials:
   - Set the KV namespace ID
   - Ensure the `ratelimit-workers` service binding is configured

## Development

### Local Development

Run the development server:

```bash
pnpm run dev
```

The app will be available at `http://localhost:5173`

### Preview with Wrangler

Test with Cloudflare Workers locally:

```bash
pnpm run preview
```

### Type Checking

Check TypeScript types:

```bash
pnpm run check
```

Watch mode:

```bash
pnpm run check:watch
```

## Deployment

### Deploy to Cloudflare Workers

```bash
pnpm run deploy
```

This will:

1. Build the SvelteKit app
2. Deploy to Cloudflare Workers using Wrangler

### Configuration

Update `wrangler.jsonc` before deployment:

- **SECRET_KEY**: JWT signing key (use Cloudflare Secrets store in production)
- **KV Namespace**: Cloudflare KV storage for custom rate limits
- **RATELIMITER Service**: Binding to the `ratelimit-workers` service

## API Endpoints

### POST /api/request

Sends a rate limit verification request.

**Request Body:**

```json
{
  "userId": "user123",
  "userPlan": "free_user"
}
```

**Response:**

```json
{
  "id": "user123",
  "plan": "free_user",
  "success": true,
  "limit_remaining": 99,
  "limit_reset": 1676000000
}
```

**Status Codes:**

- `200`: Request allowed
- `429`: Rate limit exceeded
- `400`: Invalid request
- `500`: Server error

### GET /api/kv?userId=user123

Retrieves custom rate limit override from KV storage.

**Response:**

```json
{
  "value": "predefined10"
}
```

### POST /api/kv

Saves or deletes custom rate limit override in KV storage.

**Request Body:**

```json
{
  "userId": "user123",
  "predefinedLimit": "predefined20"
}
```

**Response:**

```json
{
  "success": true
}
```

## How It Works

1. **User Input**: Select a user ID, plan, and optional custom limit
2. **JWT Generation**: The `/api/request` endpoint creates a JWT token with user plan and ID
3. **Rate Limit Check**: The token is sent to the `ratelimit-workers` service for verification
4. **Response**: Returns success or 429 (Too Many Requests) based on rate limit status
5. **KV Override**: Custom limits stored in KV take precedence over plan limits

## Testing

### Manual Testing

1. Enter a user ID (e.g., "user123")
2. Select a plan (Free, Pro, or Enterprise)
3. Click "Send 10 Requests" to test normal operation
4. Click "Rapid Fire" to trigger rate limiting
5. Monitor the request counter and status indicators

### Predefined Limits

1. Click "Query KV" to check if a custom limit exists for the user
2. Select a predefined limit (10, 20, or 30 req/min)
3. Click "Save to KV" to store the override
4. Send requests to verify the new limit is applied

## Environment Variables

- `SECRET_KEY`: JWT signing secret (required)

## Troubleshooting

### Rate Limiter Not Available

Ensure the `ratelimit-workers` service is deployed and the binding is correctly configured in `wrangler.jsonc`.

### KV Not Available

Verify the KV namespace ID is correct in `wrangler.jsonc` and the namespace exists in your Cloudflare account.

### JWT Secret Mismatch

Ensure the `SECRET_KEY` in this project matches the one in `ratelimit-workers`.

## Related Projects

- **ratelimit-workers**: Backend service that handles rate limit verification and JWT validation

## License

MIT
