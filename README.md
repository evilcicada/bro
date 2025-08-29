# Laushs (bsx)

A full-stack Node.js health platform in a single folder where users can sign up as patients (default) or as a professional by using a special username: `nurse`, `doctor`, `surgeon`, or `counsellor`. Collects biodata on signup and supports real-time chat with professionals and a simple AI fallback.

## Tech
- Node.js, Express, EJS
- MongoDB with Mongoose
- express-session with connect-mongo
- Socket.IO (real-time chat)
- Single-folder deployable structure under `bsx`

## Setup
1. Install dependencies:
```bash
cd ~/bsx
npm install
```
2. Configure environment variables (already provided defaults):
```bash
cp .env .env.local # optional edit
```
3. Start MongoDB locally and run the server:
```bash
npm run dev
# or
npm start
```
4. Open `http://localhost:3000`.

## Roles
- nurse, doctor, surgeon, counsellor: set by using that exact word as the username at signup
- everyone else: patient

## Notes
- This is a demo app; not intended for real medical advice.
- Improve auth/session security and validation before production.
- The AI endpoint is a placeholder.
