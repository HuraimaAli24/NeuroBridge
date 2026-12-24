# NeuroBridge — architecture and REST API

## Project scope and group information

NeuroBridge supports individual daily preferences, focus, organization, routine, communication, reading, journaling and optional relaxation. It is a university Web Technologies project; no diagnosis, condition classification or treatment claims. Enter the real group members, registration numbers and instructor name in the final report (not invented here).

## System design

```mermaid
flowchart LR
  U[User] --> R[React pages and components]
  R --> C[React Context and hooks]
  C --> A[Axios REST client]
  A --> X[Express middleware]
  X --> Y[Mounted routes]
  Y --> Z[Controllers and services]
  Z --> M[Mongoose models]
  M --> D[(MongoDB Atlas)]
  Z --> Q[Rule-based plan and reading]
  R --> W[Web Audio and browser TTS]
```

The frontend reacts to HTTP responses rather than directly accessing MongoDB. Each backend router uses its own resource fields; shared CRUD controllers perform owner-filtered queries. The recommendation service generates preview data, which the user accepts into a persisted plan. The app is a modular monolith: one backend service, separated by concerns, appropriate to this project size.

## Data model

Every collection below has a MongoDB ObjectId primary key and timestamps. User-owned models include indexed userId: ObjectId referencing User. Arrays of steps use embedded subdocuments with their own ObjectIds. All fields here correspond to `backend/models/definitions.js` (User and Session have separate implementations).

| Collection/model | Fields (besides ID, timestamps, userId) | Relationship |
|---|---|---|
| User | name String, email unique String, passwordHash String, onboardingStatus enum | Root account |
| Session | expiresAt Date (TTL) | User 1:N session |
| UserProfile | goals, challenges, interests, workStyle, comfort String arrays; focusMinutes, breakMinutes, availableMinutes Number; startTime String; status enum | User 1:0..1 |
| AccessibilityPreference | theme/fontFamily enum; fontSize Number; reducedMotion, lowStimulation, readingSpacing, saveActivityHistory, saveFocusHistory, reminders Boolean; preferredAudio/enabledModules String arrays | User 1:0..1 |
| PersonalizedPlan | title/date/startTime String; source enum; steps [{title,details,activityKey String; duration Number; type enum; done Boolean}] | User 1:N |
| Task | title, description, dueDate String; priority/status enum; subtasks [{title String, done Boolean}] | User 1:N |
| Routine | title String; days String enum array; steps [{title,time String,done Boolean}]; enabled/reminders Boolean; completionDate String | User 1:N |
| CommunicationCard | title/message String; category enum; favorite Boolean | User 1:N |
| Document | title/content String | User 1:N |
| Transformation | documentId ObjectId; type enum; result String | Document 1:N; User 1:N |
| ClarificationQuery | originalText/message String; status enum | User 1:N |
| JournalEntry | title/content String; tags String array | User 1:N |
| BrainDumpEntry | content String; done Boolean | User 1:N |
| FocusSession | taskTitle String; durationSeconds Number; kind enum; completed Boolean | User 1:N |
| CalmActivity | key unique String; title/description/sourceUrl/license/attribution String; category/kind enum | Global catalog |
| ActivitySession | activityId ObjectId; durationSeconds Number | User 1:N; CalmActivity 1:N |
| Feedback | category enum; message String | User 1:N |

```mermaid
erDiagram
 USER ||--o{ SESSION : authenticates
 USER ||--o| USER_PROFILE : personalizes
 USER ||--o| ACCESSIBILITY_PREFERENCE : configures
 USER ||--o{ PERSONALIZED_PLAN : plans
 USER ||--o{ TASK : manages
 USER ||--o{ ROUTINE : schedules
 USER ||--o{ COMMUNICATION_CARD : saves
 USER ||--o{ DOCUMENT : owns
 DOCUMENT ||--o{ TRANSFORMATION : transforms
 USER ||--o{ TRANSFORMATION : owns
 USER ||--o{ CLARIFICATION_QUERY : drafts
 USER ||--o{ JOURNAL_ENTRY : writes
 USER ||--o{ BRAIN_DUMP_ENTRY : saves
 USER ||--o{ FOCUS_SESSION : records
 USER ||--o{ ACTIVITY_SESSION : records
 CALM_ACTIVITY ||--o{ ACTIVITY_SESSION : references
 USER ||--o{ FEEDBACK : submits
```

## REST endpoints

Base URL: `http://localhost:5000/api/v1`. A nonversioned `/api` alias is also supported. JSON responses: `{success:true,data:...}`; errors `{success:false,message:...,errors?:...}`; deletion 204 no body. Browser cookies authenticate requests. All mutation requests require header `X-NeuroBridge: 1`. Public routes are only health, register and login (and root status).

| Router mount | Method and route (relative to mount) | Behavior |
|---|---|---|
| /health | GET / | Connection status; 200 or 503 |
| /auth | POST /register, POST /login, GET /me, POST /logout | Create/authenticate session, current user, sign out |
| /users | GET /profile, PATCH /profile, DELETE /account | View/update name, remove account with password |
| /onboarding | GET /, PUT /, GET /recommendations | Options/profile, save answers, generate preferences-based suggestions |
| /preferences | GET /, PATCH / | Read/write accessibility and history settings |
| /planner | GET /, POST /, GET /:id, PATCH /:id, PUT /:id, DELETE /:id | Plans and embedded steps |
| /tasks | GET /, POST /, GET /:id, PATCH /:id, PUT /:id, DELETE /:id | Tasks including status and subtasks |
| /routines | Same CRUD routes | Routines including timed steps |
| /communication-cards | Same CRUD routes | Custom cards, favorites |
| /documents | Same CRUD routes | Texts; deletion removes associated transformations |
| /transformations | GET /, POST /, GET /:id, DELETE /:id | Create reading result from owned document |
| /clarifications | Same CRUD routes | Clarification questions, status |
| /journal | Same CRUD routes | Private journal |
| /focus/brain-dump | Same CRUD routes | Brain dump notes |
| /focus/sessions | GET /, POST /, DELETE /:id, DELETE / | Opt-in focus history |
| /relax/activities | GET /, GET /:id | Global catalog |
| /relax/sessions | GET /, POST /, DELETE /:id, DELETE / | Opt-in activity history |
| /feedback | Same CRUD routes | User feedback |

The generic update endpoint accepts only resource-specific fields. The originally proposed status endpoints are implemented using PATCH /resource/:id and spiritual listening is grouped under /relax, with actual routes above. No server file-upload middleware is required: local audio remains on-device and text file content is read client-side, then sent as bounded JSON.

### Scenarios and middleware

| Scenario | Expected result |
|---|---|
| Register valid unique email | 201, sanitized user + HttpOnly cookie |
| Duplicate email | 409 |
| Invalid email/password | 400 |
| Wrong account password | 401 |
| Create owned task | 201 |
| Get or update owned record | 200 |
| Access another user's record | 404, preventing disclosure |
| Invalid ID, enum or required field | 400 |
| History disabled, attempted save | 403 |
| Missing login / expired session | 401 |
| Missing security header / disallowed Origin | 403 |
| Delete existing record | 204 |
| Unknown route | 404 |
| Repeated requests beyond limit | 429 |
| Database error | 500 without stack/credential details |

Middleware order: Helmet security headers → CORS → JSON parser (256 KB) → cookie parser → API write header/origin check → global rate limiter → route-specific auth/validation/rate limits → 404 → centralized error handler. JWT signature/expiry/audience/issuer and active server-side session are checked before loading the user. Mongoose constraints and key whitelists enforce data validation. Bcrypt hashes passwords. Unique indexes protect emails and one-per-user records. The user id is taken from the authenticated session, never trusted from input.

## Limitations

Local-development scope; external spiritual audio sites manage their own playback. No paid AI, file upload server, medical classification, background push notification service, production hosting or clinical claims. Actual Atlas account connectivity and formal accessibility conformance require local verification.
