# Framora — full-stack portfolio starter

A React + Vite public portfolio and single-admin dashboard backed by Express, Firebase Authentication/Firestore, and Cloudinary.

## Included
- Cinematic dark/gold public portfolio with a modern animated card grid for the nine categories
- Click a category to open its published projects; click a project to play its video
- Contact form (name, category, contact number) saved to Firestore; admin gets an Enquiries tab with call, mark-as-called and delete
- Public category browsing and published project gallery
- Firebase email/password admin sign-in (one allowed UID)
- Admin dashboard: create, edit, publish/unpublish, delete projects
- Cloudinary signed upload endpoint for video and image files
- Express API verifies Firebase ID tokens and checks the one configured admin UID
- Hero video URL setting stored in Firestore

## Requirements
- Node.js 20+
- Firebase project with Firestore and Email/Password Authentication enabled
- Cloudinary account
- Firebase Admin service account JSON

## 1. Configure Firebase
1. Create a Firebase project.
2. Enable Firestore Database.
3. Enable Authentication → Email/Password.
4. Create your admin user in Authentication → Users.
5. Copy that user's UID into `server/.env` as `ADMIN_UID`.
6. Download a Firebase Admin SDK service-account JSON and save it as `server/config/serviceAccountKey.json`.
7. In Firebase Authentication settings, add your deployed frontend domain to authorized domains.

Deploy `firestore.rules` from the Firebase Console → Firestore → Rules.

## 2. Configure Cloudinary
Create an unsigned upload preset is NOT required. This project uses a server-generated signature.
Set Cloudinary cloud name, API key and API secret in `server/.env`.

## 3. Configure the server
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Fill all values in `.env`. Never commit `.env` or `serviceAccountKey.json`.

## 4. Configure the client
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Set the Firebase web app values in `client/.env`, and set `VITE_API_URL=http://localhost:5000`.

## 5. Run
Run the server and client in separate terminals:
- API: http://localhost:5000/api/health
- Website: http://localhost:5173
- Admin: http://localhost:5173/admin

## Firestore collections
- `projects`: title, description, category, videoUrl, thumbnailUrl, published, createdAt, updatedAt
- `settings/site`: heroVideoUrl, contactEmail, instagramUrl
- `enquiries`: name, category, phone, called, createdAt

## 6. Deploy (go live)

**Backend (Render, Railway or any Node host)**
1. Push this repo to GitHub.
2. Create a Web Service with root directory `server`, build command `npm install`, start command `npm start`.
3. Add environment variables from `server/.env.example`. Paste the whole service-account JSON (one line) into `FIREBASE_SERVICE_ACCOUNT`. Set `CLIENT_URL` to your website address, e.g. `https://framora.in` (comma-separate several).
4. Open `https://YOUR-API/api/health` to confirm it is running.

**Frontend (Vercel or Netlify)**
1. Create a project with root directory `client`, build command `npm run build`, output directory `dist`.
2. Add the variables from `client/.env.example`. Set `VITE_API_URL` to your backend address (no trailing slash).
3. `vercel.json` and `public/_redirects` are included so `/admin` works when the page is refreshed.
4. In Firebase → Authentication → Settings → Authorized domains, add your website domain.

**After deploying:** sign in at `/admin`, add the hero video link under Site settings, then add and publish projects. Enquiries from the contact form appear under the Enquiries tab.

## Security notes
- The backend only accepts the configured `ADMIN_UID`; there is no signup route.
- Never expose the Firebase Admin service account or Cloudinary API secret in the client.
- Firestore rules deny direct client access. All project reads/writes go through the Express API.
- For production, use HTTPS, restrict CORS to your real domain, configure Firebase App Check/rate limiting, and consider upload size/type limits and Cloudinary cleanup when deleting a project.
- This is a deployable source project, not an already-hosted website. You must add your private credentials and deploy it to make it live.
- Contact form: rate-limited to 8 submissions per hour per visitor, with a hidden bot trap field and server-side validation.
