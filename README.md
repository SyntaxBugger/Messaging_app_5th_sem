  # PingSpace | Full-Stack Random Chat Web Application

**PingSpace** is a modern, responsive, and privacy-conscious random chat web application featuring a **React (Vite)** frontend, a **Node.js + Express + Socket.IO + MongoDB** backend with **real-time live user matchmaking**, and isolated **localStorage** client-side chat persistence.

---

## 1. Architecture Overview

```
c:\Project_5th_sem\
├── server/                    # Node.js + Express + Socket.IO + MongoDB
│   ├── models/
│   │   └── User.js            # Mongoose user schema with bcrypt hashing
│   ├── middleware/
│   │   └── auth.js            # JWT Bearer token authentication middleware
│   ├── routes/
│   │   └── auth.js            # /api/auth routes (register, login, me)
│   ├── socket.js              # Real-time Socket.IO matchmaking & chat relay
│   ├── .env.example           # Example environment variables
│   ├── .env                   # Active environment configuration
│   ├── server.js              # HTTP + Socket.IO server, DB connection
│   └── package.json           # Backend dependencies and scripts
│
├── client/                    # React (Vite) Single Page Application
│   ├── public/
│   │   └── assets/images/     # Static assets (hero.jpg)
│   ├── src/
│   │   ├── assets/images/     # Hero image & graphic assets
│   │   ├── css/               # Preserved styling (style.css, auth.css, chat.css)
│   │   ├── context/
│   │   │   └── AuthContext.jsx # JWT session management & auto /me fetch
│   │   ├── services/
│   │   │   └── socket.js      # Socket.IO client connection service
│   │   ├── hooks/
│   │   │   └── useLocalChats.js # Namespaced localStorage chat persistence
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx # Route guard redirecting to /auth
│   │   │   └── chat/
│   │   │       ├── Sidebar.jsx       # Interests selection & controls
│   │   │       ├── MessageList.jsx   # 3 view states (welcome, radar, chat)
│   │   │       ├── MessageInput.jsx  # Live typing, starters, emoji drawer
│   │   │       └── ReportModal.jsx   # Report & skip dialog
│   │   ├── pages/
│   │   │   ├── Landing.jsx    # Hero, interactive preview, topic cloud
│   │   │   ├── Auth.jsx       # Login/Register tabs & guest session
│   │   │   └── Chat.jsx       # Real-time Socket.IO chat + companion fallback
│   │   ├── App.jsx            # React Router route declarations
│   │   └── main.jsx           # React DOM root with AuthProvider & Router
│   ├── index.html             # Google Fonts (Inter, JetBrains Mono)
│   ├── vite.config.js         # Vite dev server & /api proxy configuration
│   └── package.json           # Frontend dependencies & build scripts
│
├── .gitignore                 # Configured to ignore node_modules, dist, and .env
└── README.md                  # Project documentation and setup guide
```

---

## 2. Real-Time Socket.IO Matchmaking & Chat Architecture

### How Real-Time Pairing Works:
1. **Matchmaking Queue**:
   When a user clicks **"Find Someone"** or **"Next Match"**, the client emits `find_match` with their selected interest topics and user profile.
2. **Mutual Interest Optimization**:
   The backend scans the waiting queue for an active peer, prioritizing users with the highest number of overlapping interest tags.
3. **Private Ephemeral Rooms**:
   Once matched, the server joins both sockets into a dedicated room (`room_<timestamp>_<hash>`) and emits `match_found` to both parties.
4. **Live Messaging & Typing Events**:
   - `send_message` transmits live bubbles directly to the partner's room with timestamps.
   - `typing_start` and `typing_stop` trigger instant live typing indicators across the wire.
   - `partner_disconnected` automatically alerts the remaining user when a partner exits or closes their tab.
5. **Smart Companion Fallback**:
   If no other live user is online in the queue after 6.5 seconds, PingSpace seamlessly connects with an instant companion persona (e.g. Sarah, Kai, Maya) so solo testers and evaluators are never stranded waiting!

---

## 3. Technology Stack

### Backend (`server/`)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Real-Time Engine**: `socket.io`
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (`jsonwebtoken`) & password hashing with `bcryptjs`
- **Security & Config**: `cors`, `dotenv`

### Frontend (`client/`)
- **Library/Bundler**: React 18 with Vite
- **WebSockets Client**: `socket.io-client`
- **Routing**: `react-router-dom` v6
- **HTTP Client**: `axios` with automatic JWT Bearer interceptor
- **Icons**: `lucide-react`
- **Styling**: Pure CSS3 with CSS Custom Properties (Design System tokens)
- **Audio Feedback**: Web Audio API oscillator synthesis (zero external audio files)

### Chat Storage & Persistence
- **Client-Side Isolated LocalStorage**: Chats are **NOT** stored in MongoDB to ensure privacy.
- **Account Isolation**: Handled via `src/hooks/useLocalChats.js`, which dynamically namespaces keys with the logged-in user's ID:
  - `pingspace_chats_${user.id}`
  - `pingspace_interests_${user.id}`

---

## 4. API Endpoints Reference

All authentication & profile endpoints are mounted under `/api/auth`:

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Registers a new user account with hashed password (`bcryptjs`), returns JWT + user profile. |
| `POST` | `/api/auth/login` | Public | Verifies credentials, returns JWT + user profile. |
| `GET` | `/api/auth/me` | Protected | Reads `Authorization: Bearer <token>`, returns current authenticated user profile. |
| `PUT` | `/api/auth/profile` | Protected | Updates user's `displayName` and `avatarColor` in MongoDB (completes full CRUD). |
| `GET` | `/` | Public | Health check endpoint returning API, Socket.IO, and MongoDB status. |

---

## 5. Getting Started & Setup

### Prerequisites
- **Node.js** (v18.0.0 or later recommended)
- **MongoDB** (Local instance running at `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI)

---

### Step 1: Backend Setup (`server/`)

1. Open a terminal in the `server` directory:
   ```bash
   cd server
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables (`.env`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/pingspace
   JWT_SECRET=your_jwt_secret
   ```

4. Start the backend server:
   ```bash
   npm run dev
   # or
   npm start
   ```
   The backend API & Socket.IO server will run on **`http://localhost:5000`**.

---

### Step 2: Frontend Setup (`client/`)

1. Open a new terminal in the `client` directory:
   ```bash
   cd client
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The client will run on **`http://localhost:5173`**.

---

## 5. Testing Real-Time Live Matchmaking (2-Window Test)

To experience real-time two-way chatting:
1. Open **`http://localhost:5173/chat`** in a regular Chrome window (Log in as **Alex** or click **Continue as Guest**).
2. Open **`http://localhost:5173/chat`** in an **Incognito** or second browser window (Log in as **Sarah** or click **Continue as Guest**).
3. In both windows, click **"Find Someone"**.
4. Both windows will instantly match with each other as **Live Peers 🟢** in real time!
5. Typing in Window 1 will display real-time live typing dots in Window 2, and messages send instantaneously.
