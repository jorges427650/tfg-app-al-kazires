# Notifications Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build durable in-app notifications plus browser push notifications for actionable event, merch, and admin lifecycle activity.

**Architecture:** Add a notifications domain on the Express side with persistence, recipient selection, Web Push dispatch, and an SSE stream for live invalidation. The frontend replaces the local bell state with React Query-backed notifications and adds push subscription opt-in from the shell/profile surface. A lightweight scheduler creates deduplicated 24-hour event reminders.

**Tech Stack:** Express 5, MySQL/dbmate migrations, React 19, TanStack Query, Vite PWA, Service Worker Web Push API, `web-push`.

---

### Task 1: Schema And Runtime Validation

**Files:**
- Create: `db/migrations/20260427170000_notifications_schema.sql`
- Modify: `server/db/runtimeSchemaValidation.js`
- Modify: `package.json`

- [ ] Add `web-push` as a dependency.
- [ ] Create `notifications`, `push_subscriptions`, and `notification_runtime_state` tables.
- [ ] Add runtime schema validation entries for the new tables.
- [ ] Run `npm install web-push` and `npm.cmd run test:server`.

### Task 2: Notification Repository And Push Service

**Files:**
- Create: `server/notifications/notificationRepository.js`
- Create: `server/notifications/notificationRoutes.js`
- Create: `server/notifications/notificationRealtimeService.js`
- Create: `server/notifications/notificationPushService.js`
- Create: `server/notifications/notificationSchedulerService.js`
- Create: `server/notifications/notificationRepository.test.js`
- Modify: `server/http/registerDomainRoutes.js`
- Modify: `server/config/env.js`
- Modify: `server.js`

- [ ] Implement notification mapping, unread counts, read/read-all, deduplicated creation, and push subscription upsert/revoke.
- [ ] Implement recipient selection for event scope, merch/admin staff, order owner, and admin lifecycle notices.
- [ ] Implement a dedicated `/api/notifications/stream` SSE endpoint.
- [ ] Implement VAPID-based Web Push delivery; revoke expired subscriptions on `410` or `404`.
- [ ] Start a scheduler in `server.js` that emits `EVENT_REMINDER_24H` once per recipient/event.
- [ ] Run focused server tests.

### Task 3: Domain Integrations

**Files:**
- Modify: `server/events/eventAttendanceRepository.js`
- Modify: `server/merch/merchOrderRepository.js`
- Modify: `server/auth/signup/emailVerificationRepository.js`
- Modify: `server/auth/signup/registrationRequestRepository.js`
- Modify: `server/auth/session/repository.js`

- [ ] Notify eligible users when an attendance PIN opens.
- [ ] Notify the order owner and merch/admin staff when a merch order is created.
- [ ] Notify the order owner when a merch order status changes.
- [ ] Notify merch/admin staff when a dispute or return is opened.
- [ ] Notify admins when a registration request is created, a user is approved, or a user is deleted/deactivated.
- [ ] Keep notification failures from breaking the primary action except for DB writes inside already-open transactions.

### Task 4: Frontend Notifications And Push Opt-In

**Files:**
- Create: `src/notifications/api/notifications.js`
- Create: `src/notifications/hooks/useNotificationsQuery.js`
- Create: `src/notifications/hooks/useNotificationMutations.js`
- Create: `src/notifications/hooks/useNotificationsRealtimeBridge.js`
- Create: `src/notifications/hooks/usePushSubscription.js`
- Create: `public/sw-custom.js`
- Modify: `vite.config.js`
- Modify: `src/app/shell/AppShell.jsx`
- Modify: `src/shared/styles/base.css`

- [ ] Replace local bell notification state with server-backed notifications.
- [ ] Add mark-one-read and mark-all-read controls.
- [ ] Add a push opt-in button that requests browser permission and stores the subscription.
- [ ] Wire a custom service worker handler for `push` and `notificationclick`.
- [ ] Build to verify the PWA service worker compiles.

### Task 5: Verification

**Files:**
- Modify tests as needed in `server/notifications/*.test.js`

- [ ] Run `npm.cmd run test:server`.
- [ ] Run `npm.cmd run build`.
- [ ] Run `git diff --check`.
- [ ] Review `git status --short` and keep `tmp/` unstaged.
