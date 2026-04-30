# Notifications Design

## Goal

Implement a durable notification system for Al-Kazires App that supports in-app notifications and browser push notifications without flooding users. The first version focuses on actionable operational alerts: event reminders, attendance PINs, merch orders, order status changes, disputes, and admin-only user lifecycle notices.

## Scope

The notification center must persist notifications per recipient, show unread state in the existing bell panel, and deliver browser push notifications when the user has granted permission and has an active push subscription. If push delivery is unavailable, the in-app notification remains the source of truth.

This version deliberately excludes automatic notifications for every event created or edited, because bulk event setup could create too much noise. It also excludes email delivery and noisy wallet notifications for every coin movement.

## Notification Types

- `EVENT_REMINDER_24H`: sent once per eligible user and event when the event starts between 23 and 25 hours from the scheduler run.
- `EVENT_ATTENDANCE_PIN_OPENED`: sent when a manager opens an attendance PIN for an event.
- `MERCH_ORDER_CREATED_USER`: sent to the user who placed a merch order.
- `MERCH_ORDER_CREATED_STAFF`: sent to users with `MERCH` or `ADMIN` roles when a merch order is placed.
- `MERCH_ORDER_STATUS_CHANGED`: sent to the order owner when the status changes to `recibido`, `preparado`, or `entregado`.
- `MERCH_ORDER_DISPUTE_OPENED`: sent to users with `MERCH` or `ADMIN` roles when a user opens a dispute or return request.
- `ADMIN_REGISTRATION_REQUEST_CREATED`: sent to `ADMIN` users when a new registration request is created.
- `ADMIN_USER_APPROVED`: sent to `ADMIN` users when a new user is approved.
- `ADMIN_USER_DELETED`: sent to `ADMIN` users when a user is deleted or deactivated by admin action.

## Recipients

Event notifications must respect the same readable event scope as the event list. A section-scoped event notifies active users in that section and active users with `COORD_GRUPO`, `ADMIN`, or event-manager visibility. A group-wide event notifies all active users that have event notifications enabled.

Merch order notifications must go to the order owner and to active `MERCH`/`ADMIN` users for staff-facing events.

Admin user lifecycle notifications must go to active `ADMIN` users. When an actor is known, the actor is excluded from that specific notification to avoid self-noise.

## Data Model

Add a `notifications` table with:

- `notification_id`
- `recipient_user_id`
- `type`
- `title`
- `body`
- `target_path`
- `metadata_json`
- `dedupe_key`
- `read_at`
- `created_at`

Add a unique key on `(recipient_user_id, dedupe_key)` so scheduled reminders and repeated status changes cannot generate duplicates accidentally.

Add a `push_subscriptions` table with:

- `subscription_id`
- `user_id`
- `endpoint`
- `p256dh_key`
- `auth_key`
- `user_agent`
- `created_at`
- `last_seen_at`
- `revoked_at`

Endpoints must be unique so the same browser subscription is updated rather than duplicated.

## Backend API

Add authenticated routes under `/api/notifications`:

- `GET /notifications`: return recent notifications, unread count, and pagination limit.
- `PATCH /notifications/:notificationId/read`: mark one notification as read.
- `POST /notifications/read-all`: mark all current user's notifications as read.
- `POST /notifications/push-subscriptions`: store or refresh a push subscription.
- `DELETE /notifications/push-subscriptions`: revoke the current browser subscription by endpoint.
- `GET /notifications/push-public-key`: expose the configured VAPID public key, or return disabled state when not configured.

All write routes keep the trusted-origin and authenticated-session protections already used by `/api`.

## Realtime And Push

Create a dedicated `/api/notifications/stream` SSE endpoint. The stream sends a small event when unread count or recent notifications change. The frontend then invalidates the notifications query.

For push, use Web Push with VAPID keys. The service worker handles `push` and `notificationclick`; clicking a notification opens `target_path` inside the app. Failed or expired push subscriptions are marked revoked.

## Scheduled Reminders

Add a lightweight server process similar to the media retention service. It runs every few minutes and creates `EVENT_REMINDER_24H` rows for events starting in the next reminder window. The dedupe key prevents duplicate reminders after restarts.

## Frontend

Replace the local-only notification array in `AppShell` with a notifications query and SSE bridge. The bell shows unread count/dot from server state. The panel lists persisted notifications and provides actions to mark one or all as read.

Add a push opt-in control in profile/settings, using the existing notification preferences as the user-facing place to request permission and save the browser subscription.

## Error Handling

Notification creation should not break the primary action. For example, a merch order must still be created even if push delivery fails. Database notification writes that are part of the same transactional user action should happen before commit where possible, but push delivery can happen after commit and should log failures without rolling back the user action.

If VAPID keys are not configured, in-app notifications continue working and the push opt-in UI shows push as unavailable.

## Testing

Add server tests for:

- Mapping notification rows and unread counts.
- Deduplication keys.
- Recipient selection for merch/admin/user notifications.
- Reminder window logic.
- Push subscription upsert/revocation normalization.

Add a build verification to ensure the service worker and frontend push code compile with the existing PWA setup.
