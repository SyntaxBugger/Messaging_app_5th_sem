# PingSpace | Random Chat Web Application

**A 5th Semester Web Technology Academic Project**  
*Built exclusively with HTML5, CSS3, and Vanilla JavaScript.*

---

## 1. Project Overview

**PingSpace** is a modern, responsive, and privacy-conscious random chat web application. It connects people based on shared interests (such as Gaming, Technology, Music, Anime, Movies, and Books) through an intuitive, distraction-free messaging interface.

This project was built to demonstrate core frontend development fundamentals:
- Semantic **HTML5** structure and accessible markup
- Modern **CSS3** design system with CSS Variables, Flexbox, CSS Grid, and responsive queries
- Pure **Vanilla JavaScript** without external frameworks, bundlers, or libraries
- Safe **DOM manipulation** and event-driven architecture
- Client-side persistence using the browser's **LocalStorage API**
- State management and simulated asynchronous workflows using `setTimeout` and `clearTimeout`

---

## 2. Design System & Palette

PingSpace follows a consistent, modern visual language adhering to the following color palette:

| Element | Hex Code | Visual Preview / Purpose |
|---|---|---|
| **Primary Purple** | `#7566F5` | Brand identity, primary CTAs, outgoing chat bubbles, highlights |
| **Dark Navy** | `#111827` | Chat dashboard background, terminal headers, high-contrast surfaces |
| **Light Background** | `#F8FAFC` | Landing and authentication page canvas |
| **Pure White** | `#FFFFFF` | Cards, input surfaces, high-contrast text |
| **Muted Text** | `#64748B` | Secondary descriptions, timestamps, help labels |
| **Border Light** | `#E2E8F0` | Dividers, card boundaries, input outlines |
| **Success Green** | `#DCFCE7` | Online status indicators, successful actions |

- **Typography**: Clean sans-serif typography via Google Fonts **Inter** with monospace accents via **JetBrains Mono**.
- **Iconography**: Clean Lucide icons with embedded SVG fallbacks.
- **Micro-Animations**: Pulsing radar sonar waves during matching, bouncing 3-dot typing indicators, and smooth chat bubble entrances.

---

## 3. Project Structure

```
pingspace/
├── index.html          # Page 1: Landing page with interactive hero mockup & topic cloud
├── auth.html           # Page 2: Combined login & registration with inline validation
├── chat.html           # Page 3: Dark navy chat room, interest selector & matching
├── css/
│   ├── style.css       # Shared design system tokens, typography, utilities & landing styles
│   ├── auth.css        # Authentication cards, tabs, and form validation styles
│   └── chat.css        # Chat dashboard, sidebar drawer, radar animation & bubbles
├── js/
│   ├── storage.js      # Reusable LocalStorage helper & seed demo accounts
│   ├── main.js         # Landing page interactivity (mockup chat & topic cloud)
│   ├── auth.js         # Form validation, session persistence & guest generator
│   └── chat.js         # Matching engine, simulated typing & conversation logic
├── assets/
│   └── images/
│       └── hero.jpg    # 3D abstract digital connection hero graphic
└── README.md           # Project documentation and viva presentation guide
```

---

## 4. Key Pages & Features

### Page 1: Landing Page (`index.html`)
- **Responsive Navigation**: Sticky glassmorphic header with brand logo, smooth-scroll links, login button, and mobile hamburger drawer.
- **Hero Section**:
  - Headline: *"Meet Someone New. Start Something Interesting."*
  - Supporting copy, CTA buttons (*"Start Chatting"* & *"Discover How It Works"*), and live active user counter.
  - **Interactive Hero Chat Mockup**: An interactive dark navy preview built with pure HTML & CSS where visitors can click quick conversation chips to send messages and receive simulated replies right on the landing page!
- **Core Feature Cards**:
  1. *Instant Connections* (sub-3s matching)
  2. *Interest-Based Matching* (filtered by mutual tags)
  3. *Simple Messaging* (typing indicators, timestamps, read receipts)
  4. *Privacy-Focused Experience* (anonymous guest mode, client-only storage)
- **How It Works**: 3-step guide explaining passion selection, instant matching, and free-flowing chats.
- **Interactive Topic Cloud**: Visitors can click topic chips to pre-select their favorites before entering the chat room.
- **Campus Testimonials**: Student reviews highlighting speed and clean design.
- **Footer**: Academic project credits, navigation links, and back-to-top button.

### Page 2: Authentication & Access (`auth.html`)
- **Seamless Tab Switching**: Switch between *Sign In* and *Create Account* without reloading the page.
- **Login Form**:
  - Email & password validation.
  - Show/hide password toggle.
  - *One-Click Test Accounts* chips (`alex@example.com` / `password123` and `sarah@example.com` / `pingspace2026`) for quick grading.
  - *Continue as Guest* button (generates a fun random nickname e.g., `Guest_CosmicFalcon24` with avatar initials).
- **Registration Form**:
  - Display name, username (alphanumeric + underscore check), and valid email regex check.
  - Live password strength meter (evaluates length, uppercase, numbers, and symbols).
  - Password confirmation match check.
  - Terms of use checkbox validation.
- **Inline Feedback**: Clean field error messages and global alert banners without annoying browser `alert()` popups.
- **Duplicate Prevention**: Rejects duplicate emails and usernames against registered accounts.

### Page 3: Chat Room & Matching Dashboard (`chat.html`)
- **Dark Navy Dashboard**: Immersive dark navy theme (`#111827`, `#0F172A`, `#1E293B`) designed for focused messaging.
- **Interests Sidebar**:
  - Multi-select chips for 12 categories: *Gaming, Music, Anime, Movies, Technology, Sports, Books, Coding, Travel, Art, Fitness, Photography*.
  - *Select All* and *Clear* convenience buttons.
  - Selected interests are persisted in `localStorage`.
- **Four Distinct UI States**:
  1. **Idle / Welcome State**: Explains matching flow and provides a large *"Start Matching Now"* CTA.
  2. **Searching State**: Animated radar sonar rings with scanning wave animations and dynamic search status updates.
  3. **Connected State**: Active room displaying partner avatar, nickname, shared interest badges, match duration timer (`00:45`), message history, typing indicator, quick prompt pills, and emoji drawer.
  4. **Disconnected State**: In-room banner with options to find a new match or return to lobby.
- **Smart Matching Engine**:
  - Evaluates candidate profiles and prioritizes matches with the highest number of shared interests.
  - Guarantees a different partner when clicking *"Next Match"*.
- **Realistic Simulated Messaging**:
  - Contextual keyword recognition (responds to "game", "music", "code", "movies", "where", "hi").
  - Realistic typing delay (1.2s – 2.2s) with animated 3-dot indicator.
  - Automatic scroll to latest message.
  - Web Audio API synthesizer for message chimes (zero external MP3 files needed).
- **Controls & Safety**:
  - *"Next Match"* instantly cancels pending timers and launches a new search.
  - *"Disconnect"* ends the current conversation.
  - *"Report User"* opens a confirmation modal and skips the profile.
  - User profile dropdown with sound toggle, clear chat, and *Sign Out* (`handleLogout()`).

---

## 5. JavaScript Implementation Guide (For Viva / Evaluation)

The codebase explicitly demonstrates the key curriculum requirements:

| Required Concept | Implementation Location | Description |
|---|---|---|
| `document.querySelector` & `getElementById` | `js/main.js`, `js/auth.js`, `js/chat.js` | Direct and performant DOM element selection |
| `addEventListener` | All JS files | Handles `click`, `submit`, `input`, `keydown`, and `change` events |
| Safe DOM Manipulation | `chat.js` (`renderMessage`) | Creates elements with `createElement()` and assigns `textContent` to prevent XSS |
| Array Methods (`filter`, `find`, `map`, `forEach`) | `storage.js`, `chat.js` (`selectMatch`) | Searches demo users, sorts candidates by shared topics, and renders badges |
| `localStorage` Persistence | `storage.js` | Safe getters/setters with `try/catch`, `JSON.stringify()`, and `JSON.parse()` |
| `setTimeout` & `clearTimeout` | `chat.js` (`findSomeone`, `simulateReply`) | Controls matching delay, typing delay, and cancels pending replies on disconnect |
| Event Delegation | `main.js`, `chat.js` | Listens to parent containers (`#sidebar-interests-container`, `#topics`) for chip clicks |

### Required Functions Mapping:

- `handleLogin()`: [auth.js](file:///c:/Project_5th_sem/js/auth.js#L262) - Validates login credentials against stored demo accounts and creates session.
- `handleRegistration()`: [auth.js](file:///c:/Project_5th_sem/js/auth.js#L309) - Validates form inputs, checks uniqueness, and saves new account.
- `validateForm()`: [auth.js](file:///c:/Project_5th_sem/js/auth.js#L198) - Validates email format, required fields, and password matching.
- `renderInterests()`: [chat.js](file:///c:/Project_5th_sem/js/chat.js#L248) - Dynamically renders interest chips with active/selected classes.
- `findSomeone()`: [chat.js](file:///c:/Project_5th_sem/js/chat.js#L293) - Initiates searching state and radar matching animation.
- `selectMatch()`: [chat.js](file:///c:/Project_5th_sem/js/chat.js#L339) - Selects a candidate profile based on shared interests.
- `startChat()`: [chat.js](file:///c:/Project_5th_sem/js/chat.js#L380) - Connects user to match, starts timer, and schedules first message.
- `sendMessage()`: [chat.js](file:///c:/Project_5th_sem/js/chat.js#L476) - Sanitizes user text, appends outgoing bubble, and triggers reply.
- `renderMessage()`: [chat.js](file:///c:/Project_5th_sem/js/chat.js#L508) - Creates message bubble elements and appends to chat.
- `simulateReply()`: [chat.js](file:///c:/Project_5th_sem/js/chat.js#L579) - Displays typing indicator and appends partner's contextual response.
- `nextMatch()`: [chat.js](file:///c:/Project_5th_sem/js/chat.js#L663) - Cancels pending timers and matches with another user.
- `disconnectChat()`: [chat.js](file:///c:/Project_5th_sem/js/chat.js#L676) - Terminates active room and shows disconnected banner.
- `handleLogout()`: [chat.js](file:///c:/Project_5th_sem/js/chat.js#L693) - Clears current session from `localStorage` and redirects to login.

---

## 6. Setup & How to Run

Because this project uses vanilla web technologies, no build tools, npm packages, or compilers are needed.

### Option A: VS Code Live Server (Recommended)
1. Open the project folder in **Visual Studio Code**.
2. Right-click on `index.html` and select **"Open with Live Server"**.
3. The application will open automatically at `http://127.0.0.1:5500/index.html`.

### Option B: Python Simple HTTP Server
Open your terminal in the project directory and run:
```bash
python -m http.server 5500
```
Then visit `http://localhost:5500` in any web browser.

### Option C: Direct File Access
Double-click `index.html` directly in your file manager to open it in Chrome, Edge, Firefox, or Safari.

---

## 7. Pre-Configured Demo Accounts

For fast viva testing and evaluation, the following accounts are pre-seeded in `storage.js`:

| Display Name | Email Address | Password | Topics |
|---|---|---|---|
| **Alex Rivers** | `alex@example.com` | `password123` | Gaming, Technology, Music, Anime |
| **Sarah Miller** | `sarah@example.com` | `pingspace2026` | Movies, Books, Music, Art |

*You can also click the quick-fill chips on `auth.html` or click **"Continue as Guest"** for instant 1-click access!*

---

## 8. Frontend Simulation Notice

This web application operates 100% on the client side. There is no active server or remote database:
- Matching is simulated using a database of realistic profiles and JavaScript timers.
- Incoming replies are generated client-side with typing simulation and keyword matching.
- User accounts and sessions are saved locally using the browser's `localStorage` API.
- All network states, timer durations, and sound effects are self-contained.
