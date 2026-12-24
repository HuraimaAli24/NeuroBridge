# Demonstration and viva

## Recommended 5–8 minute demonstration
1. Open the landing page: show the seven support modules and the original branding.
2. Register using a test account. Explain bcrypt + JWT cookie + Session model.
3. Answer the optional questionnaire with focus, forgetting, gardening and visual checklist. Review suggestions, save a plan, show time blocks and edit a step.
4. Add a task with two smaller steps, deadline and priority; complete one step. Open Focus Studio and start/pause a two-minute focus session. Show optional silent mode and brain dump.
5. Create a routine with two times and enable in-app reminders; tick a step.
6. Use a communication template, customize and save it, then present/copy a card.
7. Paste a short paragraph into Reading & Learning, transform it into sentence sections and try Read aloud / Stop reading (if device voices available).
8. Save a journal note. Then choose a gentle activity, pop a bubble or use the garden; play optional synthesized sound and stop it immediately.
9. Change theme, text size and module order in Sensory Support. Show that they persist after reloading.
10. Show MongoDB Atlas Data Explorer collections and Postman requests without revealing any credentials. Demonstrate invalid input and unauthorized request. 

## Short viva explanations
- React: component-based frontend, state for UI, Context for authentication and preferences, React Router for client navigation.
- Express: mounted routes handle HTTP requests; middleware validates, authorizes and handles errors.
- Mongoose: schema definitions validate and represent MongoDB documents; subdocuments represent task/routine/plan steps.
- REST: GET reads, POST creates, PATCH updates part, PUT updates named fields on CRUD routers, DELETE removes.
- JWT: signed token identifies a server-side session; HttpOnly cookie prevents direct JavaScript access. Logout revokes session.
- bcrypt: password is stored as a salted one-way hash, never as plaintext.
- Authorization: every user-owned query includes authenticated userId. Another user cannot access private records by guessing an ID.
- Personalization: optional self-reported preferences map to suggestions and time blocks; user can change everything. It is not a diagnosis.
- Accessibility: keyboard-visible focus, labels, non-color status text, theme/contrast, adjustable typography, reduced motion, no autoplay, optional audio.
- Error middleware: consistent response format and appropriate HTTP status codes.
- Browser APIs: Web Audio produces synthetic loops, Speech Synthesis reads text, Canvas draws. No external paid service.

## Local verification checklist
- [ ] Backend connects to existing Atlas cluster.
- [ ] Frontend starts at localhost:5173.
- [ ] Complete registration and onboarding; check data in Atlas.
- [ ] Reload, edit plan/task/routine, delete record.
- [ ] Check cross-account privacy via live test.
- [ ] Test navigation with Tab and zoom, text resizing, contrast.
- [ ] Check all five relaxation activities and audio stop; try browser TTS.
- [ ] Run npm test in backend and npm run build in frontend.
- [ ] Import Postman collection; run requests using the cookie jar.
- [ ] Replace real private data with demo data before presentation.
