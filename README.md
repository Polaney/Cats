<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Animals/Cat%20Face.png" alt="CatCloud Logo" width="120" />
  <h1>✨ CatCloud (WhiskerSync) ✨</h1>
  <p><em>The Ultimate Premium Cat Photo Sharing Platform with a Stunning Glassmorphic Aesthetic</em></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/Node.js-v18+-339933?style=for-the-badge&logo=nodedotjs" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express.js-Framework-000000?style=for-the-badge&logo=express" alt="Express.js" />
    <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma" alt="Prisma" />
    <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=for-the-badge&logo=postgresql" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/Socket.io-WebSockets-white?style=for-the-badge&logo=socketdotio" alt="Socket.io" />
    <img src="https://img.shields.io/badge/Security-Helmet_&_Rate_Limit-red?style=for-the-badge&logo=security" alt="Security" />
    <img src="https://img.shields.io/badge/TailwindCSS-Glassmorphism-06B6D4?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Framer_Motion-Animations-e6198f?style=for-the-badge&logo=framer" alt="Framer Motion" />
    <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License" />
  </p>
</div>

---

## 📑 Table of Contents

1. [Executive Summary & Philosophy](#1-executive-summary--philosophy)
2. [Core Features Deep Dive](#2-core-features-deep-dive)
3. [Technology Stack Detailed](#3-technology-stack-detailed)
4. [Architecture & Project Structure](#4-architecture--project-structure)
5. [Database Schema Design](#5-database-schema-design)
6. [Comprehensive REST API Documentation](#6-comprehensive-rest-api-documentation)
7. [WebSocket (Real-Time) Architecture](#7-websocket-real-time-architecture)
8. [Setup & Installation Instructions](#8-setup--installation-instructions)
9. [Environment Variables Dictionary](#9-environment-variables-dictionary)
10. [Localization (i18n) Framework](#10-localization-i18n-framework)
11. [Security, Authentication & RBAC](#11-security-authentication--rbac)
12. [Deployment Guidelines](#12-deployment-guidelines)
13. [Troubleshooting & FAQ](#13-troubleshooting--faq)
14. [Contributing Guidelines](#14-contributing-guidelines)
15. [License](#15-license)

---

## 1. Executive Summary & Philosophy

**CatCloud** is a production-ready, full-stack community platform built from the ground up tailored exclusively for cat lovers worldwide. Moving far beyond the concept of a simple image-sharing feed, CatCloud integrates a visually arresting **glassmorphism** User Interface, dynamic micro-interactions, robust real-time communication, and a comprehensive localization system.

### The Design Philosophy (Glassmorphism first)
Traditional flat designs and Material UI have saturated the web. CatCloud opts for a modern, OS-like premium feel.
- **Translucency & Blurs:** Backgrounds are deep and complex mesh gradients. UI Cards use CSS `backdrop-filter: blur(40px)`, providing a frosted-glass appearance that adapts perfectly to dark and light environments.
- **Micro-Animations:** Powered by `framer-motion`, every user interaction (buttons, heart icons, hovers, dialogue openings) is accompanied by spring-physics based animations. This makes the platform feel responsive, tactile, and highly physical.
- **Typography:** Utilizing crisp, sans-serif fonts (`Outfit` for headings and `Inter` for bodies) to maintain maximum readability against vibrant and busy image backgrounds.
- **Dynamic Lighting:** Borders are not solid colors; they are semi-transparent whites (`rgba(255,255,255,0.1)`), creating natural rim-lighting effects that change depending on what scrolls underneath them.

Our primary goal with CatCloud was to prove that a modern tech stack (Next.js 14 + Node/Express + Prisma) can seamlessly integrate with highly demanding aesthetic requirements and real-time Socket constraints without sacrificing Core Web Vitals or perceived performance.

---

## 2. Core Features Deep Dive

### 🎨 State-of-the-Art UI/UX
- **Infinite Scrolling Feed:** Dynamic masonry grid layout that calculates photo dimensions intelligently, rendering an endless river of cat photos securely via custom Hooks and `IntersectionObserver`. No "Next Page" buttons required.
- **Theme Engine:** Fully integrated CSS variables providing robust handling of primary, accent, and muted tokens.
- **Progressive Image Loading:** Utilizing Next.js `<Image />` component with custom loaders to provide blurred placeholders until the full resolution (or thumbnail) is loaded into the user's cache.

### 👥 Real-Time Global Chat (Drawer Implementation)
- **Always Accessible:** A floating `GlobalChat` component accessible from the main navigation via a slide-out drawer mechanics.
- **Media Attachments:** Users can drop image files directly into the chat stream via custom `multer` endpoints.
- **Live Broadcasting:** Socket.IO pushes incoming chat messages instantly. Moderators can instantly **delete chat messages globally** natively via Socket triggers.
- **Scroll Tracking:** Automatic scroll-to-bottom algorithms combined with read-status indicators.

### 🖼️ Advanced Media Management
- **Optimized Uploads:** `multer` integration safely validates MIME types, checks file size limitations (10MB default), and processes files efficiently to the local `/uploads` directory (ready to be swapped to AWS S3).
- **Intelligent Tracking:** Image metadata (width, height, file size) is extracted using `sharp` and tracked in the DB to prevent Client-Side Layout Shifts (CLS) when rendering the masonry grid.
- **Real-Time Feed Updates:** When a new photo is uploaded, `socket.emit` bypasses the user's refresh cycle and dynamically prepends the incredibly aesthetic glass card into everyone's active feed globally.

### 🛡️ Authentication, Authorization & Security
- **Role-Based Access Control (RBAC):** Differentiated layers for `USER`, `MODERATOR`, and `ADMIN`. Moderators can delete explicit content without having full DB access.
- **DDOS & Brute-Force Protection:** Armed with `express-rate-limit` to prevent bot-net attacks.
- **HTTP Header Security:** `Helmet.js` masks the technological stack architecture preventing XSS, Clickjacking, and sniffing loops.
- **JWT Protection:** Secure generation, refresh cycles, and `HttpOnly` cookie emulation techniques via local storage contexts.
- **Password Hashing:** `bcryptjs` utilizing high salting rounds to prevent rainbow-table attacks on leaked databases.

### 📊 Comprehensive Administrator Dashboard (CatCloud OS)
- **Glassmorphism Sidebar Navigation:** A fully customized professional admin panel utilizing dynamic background mesh gradients.
- **Global Content Moderation:** Admin galleries visualize all newly uploaded photos giving owners explicit control to "NUKE IMAGE" (perma-delete content cascading instantly).
- User management tables allowing roles to be elevated or users to be banned (soft or hard deletion via cascading).
- Direct database statistics retrieval for insights into total uploads, total platform likes, and comment velocity across given date ranges.

### 🌍 Instant Internationalization (i18n)
- Switch instantly via the navbar between **English, Русский, 中文, and Deutsch**.
- Context-driven reloads that change format strings, dates, and noun-pluralizations without mutating routing history using a custom generic context wrapper `LanguageContext.jsx`.
- Time localization using `Intl.RelativeTimeFormat` mapped to the user's selected language outputting strings like "5 минут назад" or "5 minutes ago".

---

## 3. Technology Stack Detailed

### Frontend Client Subsystem
- **Framework:** [Next.js 14](https://nextjs.org/) (App Router enabled, but heavily leveraging Client Components for interactivity)
- **Language:** JavaScript (ES6+ / React 18)
- **Styling Methodology:** Tailwind CSS classes intersected with standard Vanilla CSS Modules mapping root tokens to Glass UI primitives.
- **Animation Engine:** Framer Motion (orchestrating `AnimatePresence` for unmount transitions).
- **HTTP Client:** Native browser `fetch` API wrapped into an Object-Oriented singleton `api.js` class for centralized error trapping and auth-header injection.
- **Toast Notifications:** `react-hot-toast` heavily styled to look like native macOS notification drops.

### Backend Server Subsystem
- **Runtime Environment:** [Node.js](https://nodejs.org/en/) v18.17+
- **HTTP Framework:** [Express.js](https://expressjs.com/) v4.x
- **ORM / Database Adapter:** [Prisma](https://www.prisma.io/) v5.x
- **Primary Database Engine:** PostgreSQL 15+
- **Real-Time Event Engine:** Socket.IO v4.x (WebSockets with HTTP Long-Polling fallback)
- **Authentication Handlers:** jsonwebtoken (JWT) + bcryptjs
- **Network Middleware:** `cors`, `cookie-parser`, `express.json`
- **File Parsing & Storage:** `multer` (multipart/form-data processor) + `path` normative logic.

---

## 4. Architecture & Project Structure

The project utilizes a monorepo-style splitting methodology. We intentionally separate the frontend Client from the backend Server to allow independent horizontal scaling and distinct containerization (e.g. Dockerizing Node separately from Next.js).

```text
catcloud/
├── backend/                       # REST API & Socket Server (Port: 4000)
│   ├── prisma/
│   │   ├── schema.prisma          # Prisma Data modeling & relations mapping
│   │   └── migrations/            # Auto-generated SQL DB schema states
│   ├── src/
│   │   ├── config/                # Environment (.env) extraction and defaults
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT verification & 'optionalAuth' strategy pipelines
│   │   │   └── upload.js          # Multer storage definitions & UUID v4 renaming hooks
│   │   ├── routes/
│   │   │   ├── admin.js           # Admin Dashboard specific metrics and mutation rights
│   │   │   ├── auth.js            # Login, Register, Profile fetching loops
│   │   │   ├── chat.js            # Global chat history loading and pagination
│   │   │   ├── collections.js     # User specific photo albums (CRUD)
│   │   │   ├── comments.js        # Post interaction threads (CRUD)
│   │   │   ├── likes.js           # Toggle APIs for photo likes (idempotent setup)
│   │   │   ├── photos.js          # Main upload handling, highly complex multi-table joins
│   │   │   └── users.js           # Profile resolution, follow dynamics
│   │   ├── services/
│   │   │   └── socket.service.js  # Dedicated Websocket events registry singleton
│   │   └── index.js               # Express application instantiation, route mounting, Boot
│   ├── uploads/                   # Statically served user files (Not synced to git)
│   └── package.json
│
└── frontend/                      # Next.js Application (Port: 3000)
    ├── src/
    │   ├── app/                   # Next.js App Router Core (Folders = Routes)
    │   │   ├── admin/             # Admin protected dashboard layout
    │   │   ├── collections/       # Album grid layouts
    │   │   ├── explore/           # Discover tab / Trending tags visualizer
    │   │   ├── login/             # Auth Pages
    │   │   ├── notifications/     # User Activity log feed
    │   │   ├── photo/[id]/        # Deep linking photo detail dynamic view
    │   │   ├── profile/[user]/    # Public profile statistics and user galleries
    │   │   ├── guidelines/        # Static UI Marketing Page
    │   │   ├── support/           # Static UI Marketing Page
    │   │   ├── privacy/           # Static UI Marketing Page
    │   │   ├── terms/             # Static UI Marketing Page
    │   │   └── settings/          # User mutation preferences (Bio, Avatar setup)
    │   ├── components/            # Isolated UI Component Library
    │   │   ├── layout/            # Navbar, Footer, LanguageSwitcher
    │   │   ├── photos/            # PhotoCard, MasonryGrid, UploadModal (Complex Forms)
    │   │   ├── social/            # Comments, GlobalChat (Drawer), LikeButton, Share
    │   │   └── ui/                # Skeletons, Custom Toasts, EmptyStates
    │   ├── context/
    │   │   ├── AuthContext.jsx      # Global user state provider (Logs in, Logs out)
    │   │   └── LanguageContext.jsx  # i18n Dictionary resolving logic and caching
    │   ├── hooks/
    │   │   ├── useInfiniteScroll.js # Pagination Intersection Observer custom hook
    │   │   └── useSocket.js         # Singleton Websocket client connection lifecycle
    │   ├── lib/
    │   │   ├── api.js             # Singleton Class mapping all API endpoints
    │   │   └── i18n/              # Language dictionaries (ru.js, en.js, zh.js, de.js)
    │   └── styles/
    │       └── globals.css        # Tailwind directives + heavily custom CSS variables
    ├── public/
    │   └── images/                # Static local mascots and icons
    ├── next.config.js             # Webpack / Next Image remote domain configuration
    ├── tailwind.config.js         # CSS Theming variables
    └── package.json
```

---

## 5. Database Schema Design

CatCloud relies on a strictly relational PostgreSQL database managed entirely via Prisma. The schema ensures data integrity using cascading deletes to prevent orphan records. This structural design guarantees that wiping one user removes all their photos, and in sequence, removes all comments and likes attached to those photos without SQL constraint errors.

### Principal Models In Detail

#### 1. **User Model** (`models.User`)
Handles authorization and social profiles.
- **Fields:** `id` (UUID), `email` (Unique), `username` (Unique), `password` (Hashed), `displayName`, `avatar`, `bio`, `role` (Enum: USER/MODERATOR/ADMIN).
- **Relations:** 1-to-Many with `Photo`, `Like`, `Comment`, `Collection`, `Message`.

#### 2. **Photo Model** (`models.Photo`)
Represents an individual media upload payload.
- **Fields:** `title`, `description`, `url` (path reference), `thumbnail` (compressed path), `width` & `height` (Extracted metadata), `fileSize`, `mimeType`.
- **Indexing:** Densely indexed on `createdAt` (Descending) because 99% of user feed queries filter by `ORDER BY createdAt DESC LIMIT 20`.
- **Relations:** Belongs to `User`. Has many `Tags`, `Likes`, `Comments`.

#### 3. **Like & Comment Models**
Resolves social engagements attached to specific media objects.
- **Like Model:** Very simple structure combining `userId` and `photoId`. Critical constraint: `@@unique([userId, photoId])`. This replaces "find first" checks and allows Prisma to throw/catch unique constraint violations effortlessly if a user attempts to like twice.
- **Comment Model:** Maintains `content` String and chronological relations via `createdAt`.

#### 4. **Tag & PhotoTag Models (Many-to-Many Implementation)**
To optimize search functionality (`/explore?search=blackcat`), tags are not saved as plain text arrays on the photo object.
Instead, they are isolated in a dictionary table `Tag` where `name` is unique. 
`PhotoTag` serves as the explicit junction table connecting `Photo.id` to `Tag.id`.

#### 5. **Collection & CollectionPhoto Models**
Allows users to create named albums containing photos from various uploaders (like Pinterest boards).
A `Collection` has a `isPublic` boolean, permitting private stash creation.
`CollectionPhoto` is the junction architecture allowing a photo to exist in endless collections concurrently.

#### 6. **Message Model**
Dedicated exclusively to the Global Chat mechanics. Stores chat strings linked directly to User IDs. Includes `createdAt` timestamps utilized heavily by the front-end chat panel to render timelines.

---

## 6. Comprehensive REST API Documentation

The CatCloud backend serves a robust, structured REST API running natively on HTTP/1.1 (or HTTP/2 if proxied via Nginx). Responses are strictly formatted as `Content-Type: application/json`.

### Global Response Conventions
- **Success:** HTTP `200 OK` or `201 Created`. Payload contains the requested Object or Array.
- **Validation Failure:** HTTP `400 Bad Request`. Payload: `{ error: "String explaining what you missed" }`.
- **Authentication Failure:** HTTP `401 Unauthorized` (Token missing) or `403 Forbidden` (Token invalid or lacking Role).
- **Not Found:** HTTP `404 Not Found`. Payload: `{ error: "Resource not found" }`.
- **Server Crash:** HTTP `500 Internal Server Error`.

### 🔐 Authentication (`/api/auth`)

#### `POST /register`
- **Body:** `{ email: "cat@example.com", username: "catter", password: "secure123" }`
- **Response `201`:** `{ token: "jwt_string", user: { id, email, username, role } }`

#### `POST /login`
- **Body:** `{ email: "cat@example.com", password: "secure123" }`
- **Response `200`:** `{ token: "jwt_string", user: { id, email, username, role } }`

#### `GET /me`
- **Headers:** `Authorization: Bearer <token>`
- **Response `200`:** `{ id, email, username, role, displayName, avatar }`

### 📷 Photos & Feed (`/api/photos`)

#### `GET /`
Retrieves a paginated list of the current photo feed.
- **Headers:** (Optional) `Authorization: Bearer <token>` -> If provided, includes an `isLiked` boolean property evaluating if the requesting user has liked the post.
- **Query Params:** `page` (Int), `limit` (Int, Default: 20), `search` (String, filters by Title or Tags).
- **Response:**
```json
{
  "data": [
    {
      "id": "uuid-here",
      "url": "http://localhost:4000/uploads/user/image.jpg",
      "title": "Sleepy Cat",
      "likesCount": 42,
      "commentsCount": 5,
      "isLiked": false,
      "user": { "username": "catter", "avatar": null }
    }
  ],
  "pagination": { "total": 1500, "pages": 75, "page": 1, "hasMore": true }
}
```

#### `GET /:id`
Fetches extremely detailed metrics structure for a unique photo, including the last 50 comments embedded.

#### `POST /`
Uploads a new media entity constraint by multipart routing.
- **Headers:** `Authorization: Bearer <token>`
- **Body (FormData):** 
  - `photo` (File: png, jpg, webp)
  - `title` (String, required)
  - `description` (String, optional)
  - `tags[]` (Array of Strings)
- **Response `201`:** Returns the fully hydrated Photo Object matching the `GET /:id` signature.

#### `DELETE /:id`
Removes photo object entirely and triggers cascading DB purges to its likes and comments. Can only be successfully executed if `req.user.id === photo.userId` OR `req.user.role === 'ADMIN'`.

### 💬 Social Interactions (`/api/likes`, `/api/comments`)

#### `POST /likes/:photoId`
Like endpoints are toggle switches. Calling it once creates the like. Calling it again deletes the like.
- **Headers:** `Authorization: Bearer <token>`
- **Response `200`:** `{ success: true, action: "liked|unliked" }`

#### `POST /comments/:photoId`
Appends a string block into the photo comment stream.
- **Headers:** `Authorization: Bearer <token>`
- **Body:** `{ content: "Oh my gosh so fluffy!" }`
- **Response `201`:** Returns the newly minted Comment Object.

### 🌐 Global Chat (`/api/chat`)

#### `GET /`
Requests historical message snapshots prior to Socket connection rendering.
- **Query Params:** `limit` (Int, Default: 50, Maximum: 100).
- **Response `200`:** Array of `Message` objects correctly sorted temporally to easily map into the Chat Drawer.

---

## 7. WebSocket (Real-Time) Architecture

CatCloud aggressively utilizes WebSockets via **Socket.IO (v4)** to dramatically reduce API polling overhead and deliver a live experience.

### Connection Handshake
On initial frontend mounting (within `context/AuthContext` or `app/page.js`), the `useSocket` singleton is evaluated.
```javascript
const socket = io(NEXT_PUBLIC_SOCKET_URL, {
  auth: { token: "user_jwt_here" } // Passed for user isolation
});
```

### The Rooms System Approach
Instead of broadcasting every event to every user globally (which breaks server performance instantly), we utilize namespaced Rooms.
- **Room `feed`:** Every connected client automatically joins this room. Used solely for global UI broadcast announcements like `new_photo_uploaded`.
- **Room `photo:{id}`:** If a user clicks into a photo detail, they join this namespace. Only clients looking at photo X receive `new_comment` events for photo X.
- **Room `global_chat`:** Users explicitly join this room upon sliding open the Chat Drawer, keeping chat streaming data off the network for users simply browsing the site quietly.

### Payload Blueprints

*Client -> Server:*
`socket.emit('send_chat_message', "Hello World")`

*Server -> Client:*
```javascript
io.to('global_chat').emit('chat_message', {
  id: "msg-uuid",
  content: "Hello World",
  userId: "user-uuid",
  createdAt: "2026-04-05T04:22:45Z",
  user: {
    id: "user-uuid",
    username: "catter",
    avatar: null
  }
});
```

---

## 8. Setup & Installation Instructions

This guide walks you deeply through bringing CatCloud to life locally. Ensure you are running a bash-compliant terminal or PowerShell.

### Step 8.1 - Prerequisite Systems Check
1. Verify Node.js is installed (`node -v` should yield `v18.+`).
2. Verify PostgreSQL is successfully running on port 5432.
   - For Windows users, utilize *pgAdmin* or install Postgres directly to ensure the background service is running.
   - You must have an initialized empty database. Default example: `CREATE DATABASE catcloud;`.

### Step 8.2 - Clone & Backend Initialization Requirements
```bash
git clone https://github.com/YourName/CatCloud.git
cd CatCloud/backend

# 1. Install all dependencies recursively
npm install

# 2. Build the exact .env structure in the backend folder
# (See Section 9 for contents)

# 3. Prime the Prisma Engine to read your current machine OS architectures
npx prisma generate

# 4. Push the Prisma Schema blueprint directly into the blank PostgreSQL
npx prisma db push
```
> **CRITICAL SETUP WARNING:** If `npx prisma db push` fails due to locked `.dll` or `.node` extensions on Windows machines, ensure that NO other Node process (like an existing `nodemon`) is running. Terminate Node instances thoroughly, reboot terminal, and re-run.

### Step 8.3 - Frontend Initialization Requirements
```bash
# Open a completely fresh terminal window (Leave backend ready)
cd CatCloud/frontend

# 1. Install deeply nested React/Next dependencies
npm install

# 2. Build the frontend .env.local framework
# (See Section 9.2 for exact keys)
```

### Step 8.4 - Boot Sequence Sync

In the **Backend Terminal**, start the watch compiler:
```bash
npm run dev
# Expected output:
# [nodemon] starting `node src/index.js`
# 🔌 Socket.io Listening 
# 🐱 CatCloud API Server Running on Port: 4000
```

In the **Frontend Terminal**, start the Next.js runtime:
```bash
npm run dev
# Expected output:
# ready - started server on http://localhost:3000
```
Navigate your browser strictly to `http://localhost:3000`.

---

## 9. Environment Variables Dictionary

Failure to set these keys accurately prevents connection negotiation. DO NOT check these strings into version control.

### 9.1 Backend (`/backend/.env`)
Create this file physically next to the `package.json` housed in the backend folder.

| Key | Example Value | Mission Critical Description |
|-----|---------------|-------------|
| `PORT` | `4000` | Defines what interface layer Express binds to. |
| `DATABASE_URL` | `postgresql://posgres:mypassword@localhost:5432/catcloud` | Connection URI. **Format:** `protocol://user:pass@host:port/dbname` |
| `JWT_SECRET` | `5c84a75e3be373b9e4a3b8...` | Long cryptographic SHA-256 equivalent salt string for Token signing. |
| `FRONTEND_URL` | `http://localhost:3000` | Essential CORS boundary rule. Set this directly to your Vercel URL in production. |

### 9.2 Frontend (`/frontend/.env.local`)
Create this file directly next to the Next.js `package.json`. Next.js ONLY binds variables prefixed with `NEXT_PUBLIC_` to the browser memory!

| Key | Example Value | Mission Critical Description |
|-----|---------------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | The base URI string prepended to all programmatic `api.js` fetch calls. |
| `NEXT_PUBLIC_SOCKET_URL` | `http://localhost:4000` | Connects the Socket client. Notice there is NO trailing `/api` mapping. |

---

## 10. Localization (i18n) Framework Depth

CatCloud purposefully circumvents notoriously heavy libraries (like `next-i18next` that require massive Next.js SSR compromises) in favor of a lightweight, tightly bound React Context Architecture resolving dictionaries entirely on the client slice (`src/context/LanguageContext.jsx`).

### How Translation is Executed In UI Components
Strings are fetched via the `t()` generic helper provided by the context hook.
```jsx
// React Component Scope
const { t } = useTranslation();
return <button>{t('nav.upload')}</button> // Evaluates to 'Upload' or 'Загрузить' cleanly
```

### Expanding the System (How to add Spanish support)
1. Navigate to `/frontend/src/lib/i18n`.
2. Duplicate `en.js` physically onto the disk and rename it `es.js`.
3. Locate `SUPPORTED_LOCALES` within `LanguageContext.jsx` and append `'es'`.
4. Define the dictionary.
   ```javascript
   // es.js
   export default {
     nav: {
       explore: 'Explorar',
       upload: 'Subir Foto',
       // ... translates 300+ keys
     }
   }
   ```
5. Modify `src/lib/i18n/index.js` to import and export your new file.
6. The Global Header's `LanguageSwitcher` Component maps dynamically over exports and auto-generates the selection interfaces. It will simply work immediately.

---

## 11. Security, Authentication & RBAC

CatCloud takes community safety and data sanitizability seriously via baked-in architecture choices prioritizing zero-trust data.

### 11.1 File Storage Exploitation Safety
- **Renaming Vectors:** Photographs are NEVER saved utilizing their original generic names (e.g., `image.png`). They are intercepted by `multer`, and run through a `UUID(v4)` random namespace rename map to prevent Directory Traversal Exploits.
- **Mimetypes Sanitization:** Explicitly filtered within system parsing definitions, immediately bouncing any `.exe`, `.bash`, or corrupted byte headers that do not rigorously conform to `image/png`, `image/jpeg`, or `image/webp`.

### 11.2 The Optional Auth Strategy (`optionalAuth`)
Social networking platforms suffer primarily if their main feeds demand hard logins before engagement. Many endpoints within CatCloud (specifically feed scrolling and user profile lookups) must remain accessible to anonymous browsers, yet simultaneously must dynamically inject user-specific relational properties if a valid authenticated session exists.
- We utilize the `optionalAuth` Express middleware strategy.
- It attempts decryption. Discovers valid token -> injects `req.user`.
- Decryption crashes -> silent standard skip `catch { next() }`.
- Prisma conditionals handle payload shaping based on `if (req.user)` existence.

### 11.3 Password Theory
Utilizes `bcryptjs` hashing mapped at a computational height of 10 salt rounds. This provides defense mechanisms ensuring brute-force rainbow table methodologies would require excessive resources attempting decryption of theoretical database breach leaks.

---

## 12. Deployment Guidelines (Moving to Production)

Deploying complex monolithic dependencies requiring Websockets demands strict pipeline checks when moving away from `localhost`.

> 🚀 **WANT TO DEPLOY TO A VPS?**
> We have written a comprehensive, step-by-step guide on how to launch CatCloud onto a Linux VPS (Ubuntu/Debian) via PM2 & Nginx Reverse Proxy. 
> 👉 **[Please read the `VPS_DEPLOYMENT_GUIDE.md` located in the root repository.](./VPS_DEPLOYMENT_GUIDE.md)**

### Phase A: Architecture Upgrades (Required Before Prod)
The current setup saves images to `/backend/uploads`. **This strictly fails if your backend horizontally scales to two load-balanced servers**. Why? Server 1 creates the image, and Server 2 responds with "404 Not Found" to the browser.
- **Solution:** Migrate the `upload.js` logic to pipe `multerS3` to Amazon S3 Buckets or Cloudflare R2 immediately. 

### Phase B: Database Management
- **Rule of Thumb:** DO NOT execute `npx prisma db push` targeting Production. You risk dropping production rows unrecoverably.
- Execute `npx prisma migrate dev` locally. Commit the SQL files created. Run `npx prisma migrate deploy` targeting Production.

### Phase C: API Server & Sockets Deployment Lines
- Websockets mandate sticky sessions. Host locations like Railway, Render, or Fly.io are strongly recommended as they naturally interface with standard Node Websockets excellently.
- Alter the `FRONTEND_URL` environment variable definitively tightening the CORS policy entirely locking out alien browser interceptors attempting to scrape internal feeds via Javascript headers natively.

### Phase D: Client Next.js Edge Deployment
- Next.js is proprietary to [Vercel](https://vercel.com) infrastructures for max optimization. Deploy directly importing the github repository pipeline tracking your `main` branch.
- Within the Vercel Settings, configure the Build Command precisely to `npm run build`. Vercel automatically assumes the output stream maps to `.next`. Ensure `NEXT_PUBLIC_API_URL` reflects your live Backend Application.

---

## 13. Troubleshooting & FAQ

**Q: My website says "Failed to fetch" aggressively and toasts keep triggering.**
**A:** Your frontend is unable to ping the backend on `localhost:4000`. This usually means `nodemon` unexpectedly crashed or you forgot to boot the second terminal entirely. Review the terminal outputs extensively for errors.

**Q: I get "PrismaClientInitializationError" / Missing Modules.**
**A:** Windows restricts write-access arbitrarily locking executing engine binaries tightly. If `npx prisma db push` threw an `EPERM` error, stop the server fully, execute `npx prisma generate` forcing the binary to recreate outside lock mechanisms, and boot `npm run dev` again cautiously.

**Q: Images show up as broken thumbnail links.**
**A:** Ensure your `package.json` scripts accurately ignore the internal `uploads/` dir context mappings. If you upload a file and the server attempts restart natively, the image fetching promise will resolve faster than Express boots, yielding a true `404 Photo Not Found` rendering breaking visual elements indefinitely until manually refreshed manually.

**Q: How do I make someone an ADMIN?**
**A:** Boot Prisma Studio natively: `npx prisma studio`. Connect natively to visually traverse your DB schema arrays. Navigate directly to the User Model instance matching the email and manipulate the `role` enum context safely from `USER` changing value logically assigning `ADMIN`. Refresh the browser.

---

## 14. Contributing Guidelines

We actively encourage community growth assisting to solidify CatCloud as the leading open source animal picture network infrastructure.
1. **Fork the Project:** Copy to local namespace context securely.
2. **Setup Workstation Feature Branch:** `$ git checkout -b feature/AmazingCatFeature`
3. **Execute Logic Code Commitments:** Write detailed message headers `$ git commit -m 'Implement AmazingCatFeature handling'`
4. **Push Upstream Protocol:** Push up code `$ git push origin feature/AmazingCatFeature`
5. **Open Pull Request Thread:** Provide robust documentation of test pipelines verifying your changes execute without breaking Next Routing.

---

## 15. License (MIT)

This project is open-source and officially distributed under the **MIT License**.

```text
Copyright (c) 2026 CatCloud Platform Framework Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software Contexts.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

---
<div align="center">
  <sub>Built with ❤️ and numerous cups of coffee. Keep uploading cats.</sub>
</div>
