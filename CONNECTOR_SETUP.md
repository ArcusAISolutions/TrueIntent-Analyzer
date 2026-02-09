# Connector Backend Setup

This app uses a local connector backend to run OAuth flows and pull data from social platforms.

## 1) Backend env
Copy `connector-backend/.env.example` to `connector-backend/.env` and fill in:
- `CONNECTOR_BASE_URL`
- `CONNECTOR_API_KEY` (optional)
- Platform client IDs/secrets

## 2) Start the connector backend
```bash
cd connector-backend
node server.js
```

## 3) Frontend env
Set these in your root `.env`:
```
VITE_CONNECTOR_BASE_URL=https://arcusaisolutions.com
VITE_CONNECTOR_API_KEY=optional_shared_secret
```

## 4) OAuth redirect URL (all platforms)
Register this redirect URL with every platform:
```
https://arcusaisolutions.com/oauth/callback
```

## Notes
- Some platforms restrict or do not allow message history retrieval via API.
- You must complete OAuth in the popup window before sync can proceed.
