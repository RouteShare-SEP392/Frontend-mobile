# ================================================================================

- Mobile trip scheduling shares one 24-hour picker with one-minute precision. The publication sharing-rate controls step by 500 VND/km within server limits and preserve existing rates.

- Either mode supports automatic or manual approval. Both roles use the passenger-confirmed on-route meeting points; requested address labels are separate. Legacy trips retain along-route matching and existing bookings retain saved endpoints. For published stops, scheduled pickup departure is the appointment and booking/approval deadline; scheduled dropoff arrival is the estimated dropoff.

- Assistant account reads reuse existing owner authorization. Return ordinary data in chat and sensitive summaries with links to protected screens.
- In-chat driver publication is limited to single trips. Confirm a complete route preview explicitly and reconcile retries to the same persisted trip. See the [assistant account data design](../docs/superpowers/specs/2026-11-28-assistant-owner-data-design.md).

- Recurring template editing retains the saved vehicle when eligible. If it is unavailable, require an explicit selection from approved active vehicles before continuing.

- Assistant history and upcoming reads require explicit consent and default to both owned driver trips and passenger bookings. A requested role limits the query and cards to that role.

Commit convention (confirmed 29/10/2026): use natural English Conventional Commit messages and separate verifiable features with their focused tests. Fare finalization, receipt collection, voluntary early dropoff and breakdown should not be bundled into a single feature commit.

Session isolation: logout, rejected credentials and account replacement cancel in-flight Apollo operations and clear the shared store without refetching old observers. Block network operations during credential changes, persist the new credential before exposing the new account, and reject late authentication results from superseded sessions. Preserve valid stored credentials on transient bootstrap network failures.

Home visual direction (confirmed 23/11/2026): preserve existing section order, actions and data. Use original static city relief artwork with subdued shadows fading into the canvas, not a live map. Apply one inset glass-style pill bar to all primary tabs, retaining existing destinations, driver eligibility and unread badges. Indicate selection with the green icon and bold label; do not show the default gray Android press ripple on the pill. Keep the bar in layout flow and above the system safe area so it does not cover list content or sticky actions. Standalone detail screens do not gain tabs. Do not introduce the reference app's services, advertisements or assets.

AI assistant: Home header and Account open the same NestJS-backed chat. Show starter suggestions only in empty chat and contextual controls during active turns. Render editable search criteria, consented upcoming and history cards, and explicit confirmation with navigation by persisted booking ID. See the [workspace assistant design](../docs/superpowers/specs/2026-11-25-ai-assistant-local-design.md).
# ROUTESHARE — MASTER ARCHITECTURE & DOMAIN SPECIFICATION (LIVING DOCUMENT)

Trip-search results sort the same eligible list: “Phù hợp nhất” ranks the backend badge tier first, “Gần điểm đón” ranks pickup distance first, and “Giờ gần nhất” ranks absolute pickup-time offset from the selected time first. Ties use absolute pickup offset, earlier pickup, then trip ID. Describe the backend-filtered time window without a hardcoded client threshold; empty results still show the requested date/time.
# ================================================================================
# Primary Source of Truth for RouteShare Architecture, Business Logic, and Schema.
# Academic Capstone Project (2026 - 2027) | Vietnam Market | 4-5 SE Students.
# ================================================================================

## 1. PROJECT IDENTITY & CORE BUSINESS PRINCIPLES

### 1.1 Non-Negotiable Core Identity
- **NOT A RIDE-HAILING / TAXI CLONE**: RouteShare is NOT Grab, Uber, or Xanh SM. It is a cost-sharing carpooling platform for private vehicle owners traveling on planned trips with empty seats.
- **Stop-Based Overlap**: Matching is strictly based on overlapping route segments and stops (PostGIS LineString and Point buffer).
- **Proportional Segment Cost Allocation**: Passengers only pay their proportional share for the exact route segments they travel.
- **Driver Settlement & Platform Fee**: The platform fee is added to the booking base before applying the driver-funded discount.
- **Dynamic Actual Occupancy Sharing**: Cost sharing is calculated per trip leg using actual \`BOARD\` / \`ALIGHT\` events recorded during the ride. Final fare is locked after actual occupancy is known.

---

## 2. SYSTEM ARCHITECTURE & TECH STACK

- Runtime UI and services must not fabricate trips, bookings, messages, personal places/contacts, balances, fares, upload URLs or successful provider actions. Use real API/user-entered data or explicit unavailable/empty states. Retain local frequent-route presets as explicit choices. A fresh passenger search starts with blank pickup and destination and requires two distinct selected locations. Choosing a saved place, recent search, fixed schedule, or rebooking explicitly fills the corresponding endpoints. Unit-test doubles belong only to tests. SOS currently offers dialer assistance only; no simulated SMS, recording or admin alert. Unconfigured storage rejects upload/read requests instead of returning mock URLs.

- Recurring batches select exactly one nearest occurrence per chosen weekday in Vietnam time: include today only if its departure meets the configured minimum lead; otherwise use the same weekday next week. Never include both dates for one weekday or roll schedule conflicts forward. Server previews and transactional publication revalidate selected dates; expired previews require review, not silent substitution.

### Publication entry and mode selection

- Shared mobile itinerary timelines retain full endpoint addresses, shorten repeated locality details only at intermediate stops, and align times to the right. Show departure and wait only for positive waits.
- Journey endpoint/rest markers reuse the shared mobile RouteMarker in maps, endpoint fields, summary cards and saved timelines. Origin dots use the shared dark-green center and pale-green ring; passenger pickup pins remain green; dropoffs/destinations use red pins; timelines use numbered amber circles for stops with known sequence. Driver maps use a small green pin with a white center for pickup, a small red-headed pushpin with a dark gray needle for passenger dropoff, and a standard solid red pin for the trip destination. Numbered amber circles identify scheduled rests. Keep GPS/navigation distinct and anchor circles at center, pins at tip. Passenger live-trip map (17/11/2026): always shows a car icon for the vehicle (`vehicle` marker, rotated to heading — not the navigation arrow), their pickup as a green pin ("Điểm đón của bạn") for the whole ride including after BOARD, and their dropoff/destination as a red pin ("Điểm đến của bạn"); the passenger's own GPS dot disappears after BOARD. The driver's map shows the navigation marker and removes each resolved pickup.


- Publishing step 5 embeds the authoritative recurring batch preview, per-date eligibility/reasons and date deselection, then explicitly publishes the selected batch in place. Do not navigate to a separate recurring-check screen from the publishing wizard. Recheck in the server transaction, retain idempotent retries and invalidate the preview when the draft changes.

- Driver publishing uses shared route markers across endpoint fields, confirmation and itinerary, with driver-specific origin labels. Recurring schedule controls share one card; date-preview chips do not repeat the common departure time. Keep selected weekdays outlined green and today outlined amber without colored fills.

- Recurring weekdays and the shared departure time are edited at publishing step 2, without a separate date picker. Step 5 reviews the schedule with an explicit return-to-step-2 action and embeds server date checks and final batch confirmation.

- Recurring confirmation shows Vietnam today separately from selection, the actual first/last occurrence dates, and concrete provisional departures. Only the server preview confirms eligibility/conflicts. Template validation uses the first selected future occurrence and preserves rest offsets; it must not reject a reusable local time merely because that time has passed today.

- The final publishing step uses a compact route/time/seat summary, an authoritative recurring date review, collapsible notes/itinerary and a persistent footer above the tab bar. Recurring continuation previews concrete dates before publication; hide the separate mode banner. Preserve weekday numeric values (Sunday 0) and all existing validation/approval/edit restrictions.


- Publishing exposes single/recurring mode at the first wizard step, preserves the shared draft on mode changes and hides mode switching for published-trip editing. Driver Home labels the existing recurring entry "Chuyến định kỳ"; recurring publication still requires explicit seven-day batch confirmation.
- Mode selection uses the existing publish route parameters without pushing a new history entry. Keep vehicle, route, rest stops and schedule drafts when switching. Disable switching during submission; published-trip edit mode remains fixed. The schedule step shows the selected mode and retains the existing recurring weekday selection and preview/confirmation API flow.

### Notification inbox presentation

- Mobile date labels use “07 Th11 2026” and date-time labels use “23:58, 07 Th11 2026”. The mobile notification inbox groups cursor-paginated items by Vietnam calendar day. Use gray dividers, event icons on the left, and title and time above the message preview. Use a light green row background for unread items. Opening persisted notification content must not depend on mark-read or subject-detail network requests; navigation to the subject remains explicit and authorized by its destination API.
- Keep 20-item cursor pages and merge identical day sections across page boundaries. Use Today/Yesterday/date headings in Vietnamese, distinguish receipt time from scheduled trip time, and preserve unread state. Display persisted notification details immediately; mark-read failures are retryable without blocking reading. Separate initial loading, refresh and load-more indicators; retain loaded items on page failures.


### 2.1 Backend Architecture
- **Modular Monolith + Event-Driven**: Single deployable NestJS backend with internal domain event dispatching.
- **NO Microservices**: Do NOT split the backend into independent microservices.
- **Framework**: NestJS (TypeScript).
- **API Style**: GraphQL Code-First (Resolvers only translate requests, business logic lives in Services/Domain Engines).
- **Database**: TypeORM with Azure Database for PostgreSQL Flexible Server + PostGIS (Geometry & Spatial indexing).
- **File & Media Storage**: Azure Blob Storage with SAS URL upload for KYC documents, vehicle photos, and user avatars.
- **Caching & Queues**: Redis for Phone OTP storage (5-minute TTL), BullMQ / Cron job queue for recurring trips, and search caching.
- **Map & Routing Subsystem**: 100% Goong Maps integration (Goong Places Autocomplete, Place Detail, Reverse Geocoding, and Direction API). Zero dependency on Mapbox/Google/OSRM to adhere strictly to KISS & YAGNI.
- **Event Bus Subsystem (\`src/core/events/\`)**:
  - Interface: \`IEventBus\` (publish, publishAll).
  - Default Active Adapter: \`InMemoryEventBusAdapter\` powered by \`@nestjs/event-emitter\`.
  - Base Event: \`DomainEvent\` (auto UUID v4 \`eventId\`, \`occurredAt\` timestamp).
  - Scope Rule: Domain events MUST ONLY be emitted for meaningful business milestones and asynchronous side-effects (notifications, audit, settlements, SOS). Never emit events for pure synchronous CRUD operations or queries.

### 2.2 Mobile & Web
- **Mobile**: React Native (Expo) + NativeWind v4 (TailwindCSS) + Apollo Client.
- **Web**: Next.js / React (Admin Management Portal).
- **UI Localization**: 100% Vietnamese strings, labels, and polite error messages.

---

## 3. AUTHENTICATION & SECURITY ARCHITECTURE (JWT + REDIS)

### 3.1 Native Phone, Email & Password Auth (Redis + Nodemailer)
- **Independent Auth**: RouteShare uses a native NestJS + Passport JWT authentication system (NO Clerk dependency).
- **Primary Identifier**: Email (`email varchar [unique, nullable]`) or Phone (`phone varchar [unique, nullable]`). Phone verification is deferred to later milestones when SMS gateway is integrated.
- **Direct App Access**: Both Google OAuth and Form Registration/Login navigate directly into the app upon completion without blocking onboarding modals.
- **Signed-out Entry**: Unauthenticated users (cold start, guard redirect, sign-out) land on `app/(auth)/welcome.tsx` — a full-bleed hero using the team-owned road photo `assets/images/welcome.jpg` (cover crop + dark scrim) with the RouteShare logo, tagline and two actions ("Đăng ký" → sign-up, "Đăng nhập" → sign-in). Third-party brand photos or logos must not be used.
- **Flexible Sign-in**: Users can sign in using either `Email OR Phone` + `Password`.
- **Password Security**: Bcrypt hashed password (`password_hash varchar [not null]`). Minimum 8 characters (`minLength >= 8`), no restrictive complexity rules needed.
- **Google OAuth 2.0 Integration**:
  - Sign in with Google verifies Google ID token via `google-auth-library` against backend Google Client Key.
  - Automatically syncs Google metadata: Full Name, Email, Avatar URL.
  - Automatically creates account for new Google users and logs them into the app directly without intermediary phone prompts.
- **Sign-Up Flow (2-Step Email Verification)**:
  - Step 1: User inputs Full Name, Email, Password, Confirm Password (NO phone number input on the sign-up form). Client calls `requestRegisterOtp(email)`. Backend verifies email uniqueness and sends a 6-digit numeric OTP via Nodemailer HTML template to the user's email, cached in Redis (`register:<email>`) with 5-minute TTL and 60-second cooldown.
  - Step 2: Screen displays dedicated 6-digit OTP input box (`maxLength={6}`). User enters OTP. Client calls `signUp({ fullName, email, password, otp })`. Backend strictly verifies OTP against Redis and creates user account with JWT `accessToken`.
- **Forgot Password Flow (3-Step State Machine)**:
  - Step 1 (Request OTP): User inputs Email. Client calls `requestForgotPasswordOtp(email)`. Backend generates 6-digit OTP, stores in Redis (`forgot_password:<email>`) with 5-minute TTL, sends via email.
  - Step 2 (Verify OTP): Screen displays ONLY the 6-digit numeric OTP input (`maxLength={6}`). User enters 6-digit OTP and confirms. Client calls `verifyForgotPasswordOtp(email, otp)`. Backend verifies OTP, deletes from Redis, and issues a 15-minute `resetToken` with `{ purpose: 'RESET_PASSWORD', email }`. Only upon successful verification does the UI navigate to Step 3.
  - Step 3 (Set New Password): Screen displays New Password & Confirm New Password inputs (min 8 chars). Client calls `resetPassword({ resetToken, newPassword })`. Backend validates `resetToken`, hashes new password via bcrypt, updates database, and confirms success.
- **OTP Verification & Redis Security**:
  - 6-digit numeric OTP stored in Redis with 5-minute TTL (`register:<email>`, `forgot_password:<email>`).
  - Strict daily limit: Maximum 5 OTP emails per day (24 hours / 86,400s) per email tracked in Redis (`daily_otp_count:${email}`).
  - Cooldown: 60-second cooldown between consecutive requests (`otp_cooldown:${email}`).
  - Frontend UI displays Resend button with a live 60s countdown timer on the OTP verification step.
  - Redis Service includes in-memory fallback for local dev when Redis container is not running.
- **Email Service**: Dedicated `MailService` using Nodemailer SMTP with branded, responsive Vietnamese HTML email template for OTP delivery.
- **Current User Context**: Always derive user from `@CurrentUser()` via verified JWT Bearer token context. Never trust client-supplied `userId`.
- **Guards Pipeline**: `GqlJwtGuard` (Authentication) must precede `RolesGuard` (Authorization: `ADMIN`, `USER`).

---

## 4. DATABASE DESIGN (DBML; not an initialization script)

This diagram includes implemented structures and future product design (for example payments, settlements and recurring templates). It is not an executable PostgreSQL bootstrap or a replacement for migration history. Runtime columns, SQL types, composite constraints, partial indexes and triggers are defined by Backend migrations and entities.

For an existing/restored database, back up first, inspect the recorded TypeORM migrations, and apply only pending migrations from the Backend repository. Do not copy this diagram over existing tables, enable synchronization, or mark migrations as applied to bypass a mismatch. A database created manually from DBML must be reconciled before running upgrades; the current migration chain assumes its original base schema (including users), not a completely empty database.

See `Backend/docs/database-schema-and-upgrade.md` in the workspace (`docs/database-schema-and-upgrade.md` inside Backend) for commands and read-only verification. The latest migration covered here is `1792886400000-AddBookingRejectionDetails`.

Active notifications use `notifications` plus BullMQ/Redis. `notification_outbox` is retired; older RabbitMQ audit tables may remain only when preserved by the retirement migration. They are not active queues and must not be recreated from an old diagram.

```dbml
// =====================================================
// 1. ENUMS
// =====================================================

enum user_role {
  ADMIN
  USER
}

enum user_status {
  ACTIVE
  SUSPENDED
  DEACTIVATED
}

enum gender {
  MALE
  FEMALE
  OTHER
}

enum chattiness_level {
  QUIET
  TALKATIVE
  VERY_CHATTY
}

enum luggage_capacity {
  NO_LUGGAGE
  SMALL
  MEDIUM
  LARGE
}

enum vehicle_type {
  CAR_4_SEATS
  CAR_7_SEATS
  MOTORBIKE
}

enum verification_status {
  NOT_SUBMITTED
  PENDING
  APPROVED
  REJECTED
}

enum driver_verification_type {
  IDENTITY_CARD
  DRIVER_LICENSE
}

enum license_class {
  A1
  A2
  A
  B1
  B2
  B
  C
  D
  E
}

enum vehicle_verification_type {
  VEHICLE_REGISTRATION
}

enum trip_status {
  DRAFT
  PUBLISHED
  IN_PROGRESS
  COMPLETED
  CANCELLED
  EXPIRED
}

enum stop_type {
  ORIGIN
  INTERMEDIATE_STOP
  DESTINATION
}

enum recurring_trip_status {
  ACTIVE
  PAUSED
  CANCELLED
  COMPLETED
}

enum booking_status {
  PENDING
  CONFIRMED
  REJECTED
  CANCELLED
  COMPLETED
  EXPIRED
}

enum booking_fare_status {
  ESTIMATED
  FINALIZED
}

enum discount_source {
  NONE
  WISHLIST
}

enum booking_stop_event_type {
  BOARD
  ALIGHT
}

enum payment_status {
  PENDING
  PAID
  PARTIALLY_REFUNDED
  REFUNDED
  FAILED
  CANCELLED
}

enum payment_method {
  MOMO
  VNPAY
  VIETQR
  CASH
}

enum payment_provider {
  MOMO
  VNPAY
  VIETQR
  NONE
}

enum payment_transaction_type {
  PAYMENT_REQUEST
  PAYMENT_CALLBACK
  REFUND_REQUEST
  REFUND_CALLBACK
  CANCEL_REQUEST
  CANCEL_CALLBACK
  OTHER
}

enum payment_transaction_status {
  PENDING
  SUCCESS
  FAILED
  CANCELLED
}

enum settlement_status {
  PENDING
  PROCESSING
  SETTLED
  FAILED
  CANCELLED
}

enum review_role {
  AS_DRIVER
  AS_PASSENGER
}

enum report_status {
  OPEN
  UNDER_REVIEW
  RESOLVED
  REJECTED
}

enum violation_type {
  NO_SHOW_WITH_PASSENGERS
  EXPIRED_WITHOUT_PASSENGERS
  LATE_CANCELLATION
  PASSENGER_REPORT
}

enum penalty_action {
  NONE
  WARNING_SENT
  SUSPENDED_24H
  SUSPENDED_72H
  REVOKED_DRIVER_LICENSE
}

// =====================================================
// 2. USER & PREFERENCES
// =====================================================

Table users {
  id uuid [pk]
  phone varchar [unique, not null]
  email varchar [unique]
  password_hash varchar [not null]
  full_name varchar [not null]
  avatar_url varchar
  bio text
  date_of_birth date
  gender gender
  role user_role [not null, default: 'USER']
  status user_status [not null, default: 'ACTIVE']
  rating_as_driver decimal(3,2) [default: 5.00]
  rating_as_passenger decimal(3,2) [default: 5.00]
  total_rides_as_driver int [default: 0]
  total_rides_as_passenger int [default: 0]
  is_phone_verified boolean [default: false]
  is_identity_verified boolean [default: false]
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]
}

Table user_preferences {
  id uuid [pk]
  user_id uuid [unique, not null]
  chattiness chattiness_level [default: 'TALKATIVE']
  music_preference text
  smoking_allowed boolean [default: false]
  pets_allowed boolean [default: false]
  updated_at timestamp [default: `now()`]
}

// =====================================================
// 3. DRIVER PROFILE & VERIFICATION
// =====================================================

Table driver_profiles {
  id uuid [pk]
  user_id uuid [unique, not null]
  no_show_strike_count int [not null, default: 0]
  suspended_until timestamp
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]
}

Table driver_verifications {
  id uuid [pk]
  driver_profile_id uuid [not null]
  type driver_verification_type [not null]
  license_class license_class // required if type == DRIVER_LICENSE (A1, A2, A, B1, B2, B, C, D, E)
  document_number varchar [not null]
  front_photo_url varchar [not null]
  back_photo_url varchar
  expiry_date date
  status verification_status [not null, default: 'PENDING']
  reject_reason text
  reviewed_by uuid
  reviewed_at timestamp
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]

  indexes {
    driver_profile_id
    type
    status
  }
}

// =====================================================
// 4. VEHICLES & VEHICLE VERIFICATION
// =====================================================

Table vehicles {
  id uuid [pk]
  owner_id uuid [not null]
  make varchar [not null]
  model varchar [not null]
  color varchar [not null]
  plate_number varchar [unique, not null]
  vehicle_type vehicle_type [not null, default: 'CAR_4_SEATS']
  seat_capacity int [not null]
  photo_url varchar
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]

  indexes {
    owner_id
  }
}

Table vehicle_verifications {
  id uuid [pk]
  vehicle_id uuid [not null]
  type vehicle_verification_type [not null, default: 'VEHICLE_REGISTRATION']
  document_number varchar [not null]
  front_photo_url varchar [not null]
  back_photo_url varchar
  expiry_date date
  status verification_status [not null, default: 'PENDING']
  reject_reason text
  reviewed_by uuid
  reviewed_at timestamp
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]

  indexes {
    vehicle_id
    type
    status
  }
}

// =====================================================
// 5. DRIVER -> PASSENGER WISHLIST DISCOUNT
// =====================================================

Table driver_passenger_preferences {
  id uuid [pk]
  driver_id uuid [not null]
  passenger_id uuid [not null]
  discount_percent decimal(5,2) [not null, default: 0.00]
  is_active boolean [not null, default: true]
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]

  indexes {
    (driver_id, passenger_id) [unique]
    driver_id
    passenger_id
  }
}

// =====================================================
// 6. WEEKLY RECURRING TRIPS TEMPLATES
// =====================================================

Table recurring_trip_series {
  id uuid [pk]
  driver_id uuid [not null]
  default_vehicle_id uuid
  default_cost_per_km decimal(10,2) [not null]
  total_seats_offered int [not null]
  available_seats int [not null] // Legacy compatibility; interval reservations are authoritative
  luggage_allowed luggage_capacity [not null, default: 'MEDIUM']
  is_instant_booking boolean [not null, default: false]
  departure_time time [not null]
  timezone varchar(50) [not null, default: 'Asia/Ho_Chi_Minh']
  start_date date [not null]
  end_date date
  status recurring_trip_status [not null, default: 'ACTIVE']
  driver_notes text
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]

  indexes {
    driver_id
    status
  }
}

Table recurring_trip_weekdays {
  recurring_series_id uuid [not null]
  weekday int [not null] // 1 = Monday ... 7 = Sunday

  indexes {
    (recurring_series_id, weekday) [pk]
  }
}

Table recurring_trip_stops {
  id uuid [pk]
  recurring_series_id uuid [not null]
  sequence_order int [not null]
  stop_name varchar [not null]
  stop_address text [not null]
  stop_type stop_type [not null]
  location "geometry(Point, 4326)" [not null]
  arrival_offset_minutes int [not null]
  departure_offset_minutes int [not null]

  indexes {
    (recurring_series_id, sequence_order) [unique]
  }
}

// =====================================================
// 7. CONCRETE TRIPS, STOPS & ROUTE
// =====================================================

Table trips {
  id uuid [pk]
  driver_id uuid [not null]
  vehicle_id uuid [not null]
  recurring_series_id uuid // NULL = one-off, NOT NULL = from recurring template
  departure_time timestamp [not null]
  estimated_arrival_time timestamp [not null]
  total_seats_offered int [not null]
  luggage_allowed luggage_capacity [not null, default: 'MEDIUM']
  is_instant_booking boolean [not null, default: false]
  route_polyline text
  route_geometry "geometry(LineString, 4326)"
  total_distance_km decimal(6,2) [not null]
  total_duration_minutes int [not null] // Includes rest time
  max_stop_wait_minutes_snapshot int // NULL for older trips; limit in effect at publication
  status trip_status [not null, default: 'PUBLISHED']
  driver_notes text
  cancellation_reason text
  cancelled_by uuid
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]

  indexes {
    driver_id
    vehicle_id
    recurring_series_id
    departure_time
    status
  }
}

Table trip_route_legs {
  id uuid [pk]
  trip_id uuid [not null]
  sequence_order int [not null]
  distance_meters int [not null]
  duration_seconds int [not null]
  geometry "geometry(LineString, 4326)" [not null]
  indexes { (trip_id, sequence_order) [unique] }
}

Table trip_stops {
  id uuid [pk]
  trip_id uuid [not null]
  sequence_order int [not null]
  stop_name varchar [not null]
  stop_address text [not null]
  stop_type stop_type [not null]
  latitude decimal(10,7) [not null]
  longitude decimal(10,7) [not null]
  location "geometry(Point, 4326)" [not null]
  planned_arrival_time timestamp [not null]
  planned_departure_time timestamp [not null]

  indexes {
    (trip_id, sequence_order) [unique]
  }
}

Table trip_legs {
  id uuid [pk]
  trip_id uuid [not null]
  route_leg_id uuid [unique, not null]
  from_stop_id uuid [not null]
  to_stop_id uuid [not null]
  sequence_order int [not null]
  distance_meters int [not null]
  cost_per_km decimal(10,2) [not null]
  segment_cost decimal(12,2) [not null]

  indexes {
    (trip_id, sequence_order) [unique]
    (trip_id, id) [unique]
  }
}

Table trip_pricing {
  id uuid [pk]
  trip_id uuid [unique, not null]
  base_cost_per_km decimal(10,2) [not null]
  total_estimated_fare decimal(12,2) [not null]
}

// =====================================================
// 8. BOOKINGS & DYNAMIC COST SHARING
// =====================================================

Table bookings {
  id uuid [pk]
  client_request_id uuid [not null]
  request_fingerprint varchar(64) [not null]
  transition_version int [not null, default: 1]
  booking_code varchar [unique, not null]
  trip_id uuid [not null]
  passenger_id uuid [not null]
  pickup_trip_leg_id uuid [not null]
  pickup_fraction decimal(12,9) [not null]
  pickup_location "geometry(Point, 4326)" [not null]
  pickup_label text [not null]
  planned_pickup_time timestamp [not null]
  dropoff_trip_leg_id uuid [not null]
  dropoff_fraction decimal(12,9) [not null]
  dropoff_location "geometry(Point, 4326)" [not null]
  dropoff_label text [not null]
  planned_dropoff_time timestamp [not null]
  seats_booked int [not null, default: 1]
  fare_status booking_fare_status [not null, default: 'ESTIMATED']
  estimated_total_amount decimal(12,2)
  base_amount decimal(12,2)
  discount_source discount_source [not null, default: 'NONE']
  discount_percent decimal(5,2) [not null, default: 0.00]
  discount_amount decimal(12,2) [not null, default: 0.00]
  platform_fee decimal(12,2)
  total_amount decimal(12,2)
  driver_earnings decimal(12,2)
  status booking_status [not null, default: 'PENDING']
  rejection_reason_code varchar(32) // NULL, DRIVER_DECLINED or SEATS_UNAVAILABLE
  driver_rejection_explanation varchar(200)
  cancellation_reason text
  cancelled_by uuid
  requested_at timestamp [default: `now()`]
  confirmed_at timestamp
  cancelled_at timestamp
  completed_at timestamp
  expires_at timestamp

  indexes {
    (passenger_id, client_request_id) [unique]
    trip_id
    passenger_id
    status
    fare_status
  }
}

Table booking_segments {
  id uuid [pk]
  booking_id uuid [not null]
  trip_id uuid [not null] // composite FK keeps booking and trip leg on the same trip
  trip_leg_id uuid [not null]
  start_fraction decimal(12,9) [not null]
  end_fraction decimal(12,9) [not null]
  seats_booked int [not null]
  segment_amount decimal(12,2) [not null, default: 0.00]
  finalized_at timestamp

  indexes {
    (booking_id, trip_leg_id) [unique]
    trip_leg_id
  }
}

Table booking_stop_events {
  id uuid [pk]
  booking_id uuid [not null]
  trip_leg_id uuid [not null]
  route_fraction decimal(12,9) [not null]
  location "geometry(Point, 4326)" [not null]
  event_type booking_stop_event_type [not null] // BOARD, ALIGHT
  occurred_at timestamp [not null, default: `now()`]
  created_at timestamp [not null, default: `now()`]
  created_by uuid [not null]
  notes text

  indexes {
    booking_id
    trip_leg_id
    event_type
    occurred_at
  }
}

// =====================================================
// 9. PAYMENT & SETTLEMENTS
// =====================================================

Table payments {
  id uuid [pk]
  booking_id uuid [unique, not null]
  payer_id uuid [not null]
  payee_id uuid [not null]
  amount decimal(12,2) [not null]
  platform_fee decimal(12,2) [not null, default: 0.00]
  net_amount decimal(12,2) [not null]
  method payment_method [not null, default: 'MOMO']
  provider payment_provider [not null, default: 'MOMO']
  status payment_status [not null, default: 'PENDING']
  transaction_reference varchar
  paid_at timestamp
  failed_at timestamp
  refunded_at timestamp
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]

  indexes {
    payer_id
    payee_id
    status
    transaction_reference
  }
}

Table payment_transactions {
  id uuid [pk]
  payment_id uuid [not null]
  provider payment_provider [not null, default: 'MOMO']
  type payment_transaction_type [not null]
  status payment_transaction_status [not null]
  amount decimal(12,2) [not null]
  partner_code varchar
  order_id varchar
  request_id varchar
  transaction_id varchar
  result_code int
  response_message text
  signature_verified boolean [not null, default: false]
  idempotency_key varchar
  created_at timestamp [default: `now()`]
  completed_at timestamp

  indexes {
    payment_id
    provider
    type
    status
    order_id
    request_id
    transaction_id
    (provider, idempotency_key) [unique]
  }
}

Table settlements {
  id uuid [pk]
  payment_id uuid [not null]
  driver_id uuid [not null]
  gross_amount decimal(12,2) [not null]
  platform_fee decimal(12,2) [not null]
  net_amount decimal(12,2) [not null]
  status settlement_status [not null, default: 'PENDING']
  provider_transaction_id varchar
  settled_at timestamp
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]

  indexes {
    payment_id
    driver_id
    status
    provider_transaction_id
  }
}

// =====================================================
// 10. REVIEWS, CHAT, SAFETY & REPORTS
// =====================================================

Table reviews {
  id uuid [pk]
  trip_id uuid [not null]
  booking_id uuid [not null]
  reviewer_id uuid [not null]
  reviewee_id uuid [not null]
  role review_role [not null]
  rating int [not null]
  comment text
  feedback_codes jsonb [not null, default: '[]']
  driving_safety_score int
  created_at timestamp [default: `now()`]

  indexes {
    (booking_id, reviewer_id) [unique]
    (reviewer_id, created_at, id)
    reviewee_id
  }
}

Table booking_chat_conversations {
  id uuid [pk]
  booking_id uuid [unique]
  enrollment_id uuid [unique]
  send_cutoff_at timestamptz
  created_at timestamptz [not null]
  Note: 'Exactly one booking or enrollment subject. Ownership derives from the subject.'
}

Table booking_chat_messages {
  position bigint [pk, increment]
  id uuid [not null, unique]
  conversation_id uuid [not null]
  sender_id uuid
  client_request_id uuid
  body text
  milestone varchar(32)
  created_at timestamptz [not null]
  expires_at timestamptz [not null]
  indexes {
    (conversation_id, sender_id, client_request_id) [unique]
    (conversation_id, milestone) [unique]
    (conversation_id, position)
    (expires_at, position)
    (sender_id, created_at)
  }
  Note: 'Participant messages require sender/request/body. System milestones require milestone only. Sender-time index is partial for participant messages.'
}

Table booking_chat_read_positions {
  conversation_id uuid [not null]
  account_id uuid [not null]
  through_position bigint [not null]
  indexes {
    (conversation_id, account_id) [pk]
  }
}

Table chat_push_deliveries {
  id uuid [pk]
  message_id uuid [not null]
  recipient_id uuid [not null]
  token_id uuid [not null]
  token_fingerprint text [not null]
  state text [not null, default: 'PENDING']
  attempts integer [not null, default: 0]
  available_at timestamptz [not null]
  expires_at timestamptz [not null]
  lease_until timestamptz
  fence uuid
  indexes {
    (message_id, token_id) [unique]
    (available_at, id)
  }
  Note: 'Transient per-device chat push delivery. Due index is partial for pending/leased rows. Token ID and fingerprint remain immutable delivery evidence.'
}

Table booking_incident_reports {
  id uuid [pk]
  booking_id uuid
  enrollment_id uuid
  reporter_id uuid [not null]
  client_request_id uuid [not null]
  description text [not null]
  created_at timestamptz [not null]
  indexes {
    (reporter_id, client_request_id) [unique]
    (created_at, id)
  }
  Note: 'Exactly one booking or enrollment subject.'
}

Table booking_incident_evidence {
  report_id uuid [not null]
  message_id uuid [not null]
  position bigint [not null]
  sender_id uuid [not null]
  body text [not null]
  sent_at timestamptz [not null]
  expires_at timestamptz [not null]
  indexes {
    (report_id, message_id) [pk]
    (expires_at, report_id, message_id)
  }
  Note: 'Evidence copies expire 30 days after capture independently of original message deletion.'
}

Table emergency_contacts {
  id uuid [pk]
  user_id uuid [not null]
  name varchar [not null]
  phone varchar [not null]
  relationship varchar
  is_active boolean [not null, default: true]
  created_at timestamp [default: `now()`]
  updated_at timestamp [default: `now()`]
}

Table sos_events {
  id uuid [pk]
  trip_id uuid [not null]
  user_id uuid [not null]
  current_location "geometry(Point, 4326)" [not null]
  triggered_at timestamp [not null, default: `now()`]
  resolved_at timestamp
  notes text

  indexes {
    trip_id
    user_id
    triggered_at
  }
}

Table reports {
  id uuid [pk]
  reporter_id uuid [not null]
  reported_user_id uuid
  trip_id uuid
  booking_id uuid
  type varchar [not null]
  description text [not null]
  status report_status [not null, default: 'OPEN']
  resolved_by uuid
  resolved_at timestamp
  created_at timestamp [not null, default: `now()`]
  updated_at timestamp [not null, default: `now()`]

  indexes {
    reporter_id
    reported_user_id
    trip_id
    booking_id
    status
  }
}

Table driver_violations {
  id uuid [pk]
  driver_id uuid [not null]
  trip_id uuid [not null]
  violation_type violation_type [not null]
  penalty_action penalty_action [not null, default: 'NONE']
  affected_passengers_count int [not null, default: 0]
  penalty_until timestamp
  is_forgiven boolean [not null, default: false]
  forgiven_by uuid
  forgiven_reason text
  created_at timestamp [not null, default: `now()`]

  indexes {
    driver_id
    trip_id
    violation_type
    created_at
  }
}

Table system_settings {
  id uuid [pk]
  setting_key varchar [unique, not null]
  setting_value text [not null]
  description text
  updated_by uuid
  created_at timestamp [not null, default: `now()`]
  updated_at timestamp [not null, default: `now()`]
}

// =====================================================
// 11. RELATIONSHIPS & FOREIGN KEYS
// =====================================================

// Users & Verifications
Ref: user_preferences.user_id - users.id
Ref: driver_profiles.user_id - users.id
Ref: vehicles.owner_id > users.id
Ref: vehicle_verifications.vehicle_id > vehicles.id
Ref: driver_verifications.driver_profile_id > driver_profiles.id
Ref: driver_verifications.reviewed_by > users.id
Ref: vehicle_verifications.reviewed_by > users.id
Ref: driver_passenger_preferences.driver_id > users.id
Ref: driver_passenger_preferences.passenger_id > users.id

// Weekly recurring trip templates
Ref: recurring_trip_series.driver_id > users.id
Ref: recurring_trip_series.default_vehicle_id > vehicles.id
Ref: recurring_trip_weekdays.recurring_series_id > recurring_trip_series.id
Ref: recurring_trip_stops.recurring_series_id > recurring_trip_series.id

// Concrete trips
Ref: trips.driver_id > users.id
Ref: trips.vehicle_id > vehicles.id
Ref: trips.cancelled_by > users.id
Ref: trips.recurring_series_id > recurring_trip_series.id
Ref: trip_stops.trip_id > trips.id
Ref: trip_route_legs.trip_id > trips.id
Ref: trip_legs.trip_id > trips.id
Ref: trip_legs.route_leg_id - trip_route_legs.id
Ref: trip_legs.from_stop_id > trip_stops.id
Ref: trip_legs.to_stop_id > trip_stops.id
Ref: trip_pricing.trip_id - trips.id

// Bookings & Segments
Ref: bookings.trip_id > trips.id
Ref: bookings.passenger_id > users.id
Ref: bookings.pickup_trip_leg_id > trip_legs.id
Ref: bookings.dropoff_trip_leg_id > trip_legs.id
Ref: bookings.cancelled_by > users.id
Ref: booking_segments.booking_id > bookings.id
Ref: booking_segments.trip_id > trips.id
Ref: booking_segments.trip_leg_id > trip_legs.id
Ref: booking_stop_events.booking_id > bookings.id
Ref: booking_stop_events.trip_leg_id > trip_legs.id
Ref: booking_stop_events.created_by > users.id

// Payment & Settlement
Ref: payments.booking_id - bookings.id
Ref: payments.payer_id > users.id
Ref: payments.payee_id > users.id
Ref: payment_transactions.payment_id > payments.id
Ref: settlements.payment_id > payments.id
Ref: settlements.driver_id > users.id

// Reviews & Chat
Ref: reviews.trip_id > trips.id
Ref: reviews.booking_id > bookings.id
Ref: reviews.reviewer_id > users.id
Ref: reviews.reviewee_id > users.id

// Emergency & Reports
Ref: booking_chat_conversations.booking_id > bookings.id
Ref: booking_chat_conversations.enrollment_id > recurring_trip_enrollments.id
Ref: booking_chat_messages.conversation_id > booking_chat_conversations.id
Ref: booking_chat_messages.sender_id > users.id
Ref: chat_push_deliveries.message_id > booking_chat_messages.id
Ref: chat_push_deliveries.recipient_id > users.id
Ref: booking_chat_read_positions.conversation_id > booking_chat_conversations.id
Ref: booking_chat_read_positions.account_id > users.id
Ref: booking_incident_reports.booking_id > bookings.id
Ref: booking_incident_reports.enrollment_id > recurring_trip_enrollments.id
Ref: booking_incident_reports.reporter_id > users.id
Ref: booking_incident_evidence.report_id > booking_incident_reports.id
Ref: emergency_contacts.user_id > users.id
Ref: sos_events.trip_id > trips.id
Ref: sos_events.user_id > users.id
Ref: reports.reporter_id > users.id
Ref: reports.reported_user_id > users.id
// Active durable inbox; exactly one of booking_id and trip_id is set (SQL CHECK).
// Other inbox ownership/subject relationships are logical; migrations define physical FKs.
Table notifications {
  id uuid [pk]
  event_id uuid [not null]
  recipient_id uuid [not null]
  notification_type text [not null]
  booking_id uuid
  trip_id uuid
  aggregate_version int [not null]
  title text [not null]
  body text [not null]
  created_at timestamptz [not null, default: `clock_timestamp()`]
  read_at timestamptz

  indexes {
    (event_id, recipient_id, notification_type) [unique]
    (recipient_id, created_at, id)
  }
}

Table user_push_tokens {
  id uuid [pk]
  user_id uuid [not null]
  token text [unique, not null]
  device_type varchar(50)
  created_at timestamp [not null, default: `now()`]
  updated_at timestamp [not null, default: `now()`]

  indexes {
    user_id
    token [unique]
  }
}

Ref: reports.trip_id > trips.id
Ref: reports.booking_id > bookings.id
Ref: reports.resolved_by > users.id
Ref: driver_violations.driver_id > users.id
Ref: driver_violations.trip_id > trips.id
Ref: driver_violations.forgiven_by > users.id
Ref: user_push_tokens.user_id > users.id
Ref: notifications.trip_id > trips.id
Ref: system_settings.updated_by > users.id
```

---

## 5. CORE BUSINESS LOGIC & ENGINES

### 5.1 Route Matching Engine (Spatial PostGIS)
1. **Trip Route Creation**:
   - External Routing API generates polyline $\\to$ PostGIS \`geometry(LineString, 4326)\`.
   - Stops stored as \`geometry(Point, 4326)\` with \`sequence_order\`.
   - Legs (\`trip_legs\`) created for every consecutive stop pair with \`distance_km\`, \`cost_per_km\`, and \`segment_cost\`.
2. **Passenger Search & Overlapping Buffer**:
   - Spatial buffer matching:
     \`\`\`sql
     WHERE ST_DWithin(ts_pickup.location, ST_SetSRID(ST_Point(lng1, lat1), 4326), radius)
       AND ST_DWithin(ts_dropoff.location, ST_SetSRID(ST_Point(lng2, lat2), 4326), radius)
       AND ts_pickup.sequence_order < ts_dropoff.sequence_order
     \`\`\`

### 5.2 Dynamic Seat Reservation & Overselling Prevention Invariant
- \`trip_legs\` does not store static \`available_seats\`.
- To prevent overselling, booking operations run inside a database transaction with a **Pessimistic Lock** on the trip record:
  \`\`\`sql
  SELECT * FROM trips WHERE id = $tripId FOR UPDATE;
  \`\`\`
- Enforce seat capacity on every overlapping leg between pickup and dropoff:
  $$\\sum_{\\text{CONFIRMED bookings}} \\text{seats\\_booked} + \\text{requested\\_seats} \\le \\text{trips.total\\_seats\\_offered}$$
  Manual \`PENDING\` requests do not reserve seats. Recheck capacity when the driver confirms.
- A manual \`PENDING\` request expires at its planned passenger pickup time if it has not been confirmed. The backend checks this deadline under the trip lock before confirmation and periodically transitions overdue requests to \`EXPIRED\`; frontend timers only display the deadline and must refresh the server status.
- After a booking becomes \`CONFIRMED\`, the backend atomically rejects any remaining \`PENDING\` request that cannot fit across its entire traveled interval, with reason \`SEATS_UNAVAILABLE\`. Requests on unaffected intervals stay pending. Both passenger and driver receive notifications after commit. A later cancellation does not restore rejected requests; the passenger may submit a new request.

- The driver reviews requests inside the detail of each PUBLISHED trip; the trip list shows a pending count. Rejecting a request opens one bottom sheet with exactly three short FE text suggestions, with the generic text selected by default. The driver may keep or edit the text. Backend stores DRIVER_DECLINED plus that explanation; SEATS_UNAVAILABLE and EXPIRED need no driver input. Booking or approval during IN_PROGRESS and live navigation belong to a later design.

### 5.3 Dynamic Cost Sharing & Operational Event Log
1. **Estimated Booking Fare**:
   - Initial booking shows \`estimated_total_amount\` based on current planned occupants.
2. **Operational Boarding Events**:
   - Driver taps "Xác nhận đón khách" $\\to$ records \`BOARD\` event in \`booking_stop_events\`.
   - Driver taps "Xác nhận trả khách" $\\to$ records \`ALIGHT\` event in \`booking_stop_events\`.
3. **Trip Finalization Formula**:
   - When trip finishes, calculate actual occupancy per leg:
     $$SegmentPrice = \\frac{LegDistance \\times CostPerKm}{1 + \\text{ActualBoardedPassengersOnLeg}}$$
   - \`base_amount\`: sum of passenger's share across their boarded legs.
   - **Booking settlement**. Let `B` be the assigned booking base, `f` the snapshotted platform fee percentage, and `d` the snapshotted booking discount percentage. Compute `platformFee = B * f / 100`, `grossFare = B + platformFee`, `discount = grossFare * d / 100`, `unroundedPayable = grossFare - discount`, and `driverNet = payable - platformFee`. For new bookings, snapshot whole-VND rounding. Compute the fee and discount at full precision first, round base, fee and discount separately with 0.5 VND rounded up, then add rounded base and fee and subtract the rounded discount capped at their sum. Use that exact total for collection and receipts. Set driver net to the rounded payable minus the full fee. Keep allocation, fee and discount precision. Existing bookings retain their saved settlement policy. A zero assigned base produces zero fee and zero payable.
   - Booking \`fare_status\` transitions from \`ESTIMATED\` $\\to$ \`FINALIZED\`.

### 5.4 Payment & Settlement Flow
- **Post-Trip Settlement**: After the trip finishes and the final fare is calculated, passengers pay via **VietQR, MoMo, or Cash**.
- Use separate labels and destinations for driver VietQR receipts and RouteShare fee top-ups. The app shows a receipt chart using server-provided hourly, daily, or monthly buckets in Vietnam time. Keep outstanding fares, fees and top-ups separate from confirmed receipts.
- Drivers have a separate platform fee balance, not a passenger wallet or escrow. Account shows balance, low-balance guidance, monthly top-up to VND 100,000, pending reconciliation, and ledger history. Reports by Vietnam day, week, month and quarter separate fares, outstanding amounts, fees and deposits. Mode 1 blocks new publication only at a depleted balance; existing trips remain usable.
- RouteShare does not implement a passenger wallet or escrow. \`payments.status\` records external provider state (\`PENDING\`, \`PAID\`, \`REFUNDED\`).

### 5.5 Recurring publication

- Runtime publication uses `recurring_trip_templates`, `recurring_trip_batches`, `recurring_trip_occurrences` and immutable `recurring_trip_attempts`; the older recurring-series DBML is a design diagram, not an executable runtime schema.
- Drivers preview and explicitly confirm selected weekdays/dates using one nearest eligible occurrence per chosen weekday in Asia/Ho_Chi_Minh. A single synchronous transaction writes the whole batch, using saved route metadata and shared driver/vehicle schedule locks. No per-date generator, nightly publication or automatic extension is used.
- Owner-scoped request fingerprints and unique template/date occurrences prevent duplicate publication. Template schedule edits affect unpublished dates only. An omitted date is not a cancellation; a canceled occurrence remains associated with its date and is not regenerated.
- Lifecycle and notification recovery remain asynchronous. Apply additive migrations before upgraded writers; database concurrency and native acceptance are release gates.

### 5.6 Phone Verification & Soft Gate Architecture (SpeedSMS.vn)
- **SpeedSMS.vn Gateway**: Send real SMS OTP messages through SpeedSMS (`sms_type: 2` - OTP using a fixed customer-service sender).
- **Redis Security & Rate Limiting**:
  - Store the 6-digit OTP in Redis with a TTL of 300 seconds (5 minutes).
  - Enforce a 60-second resend cooldown (`phone_cooldown:<phone>`).
  - Limit SMS OTP requests to 5 per day per phone number (`phone_otp:<phone>`) to prevent spam and control SMS costs.
  - Dev Fallback: Print the OTP to the server terminal in local/dev when SMS credit or the token is unavailable.
- **Soft Gate**:
  - Email/Google users without a verified phone (`isPhoneVerified = false`) may still sign in/register and browse trips.
  - Show an amber reminder banner on Home with the Vietnamese action label "Xác thực ngay".
  - Block and redirect to `app/verify-phone.tsx` when the user taps "Đặt chuyến" or "Tạo chuyến xe".

### 5.7 Publish Trip & 100% Goong Maps Architecture
- **100% Goong Maps Subsystem**:
- **Shared Goong maps for Android dev client and web (10/10/2026)**:
  - **Map rendering**: `GoongInteractiveMap` uses MapLibre + Goong on Android and Goong JS on web; picker/preview must not silently switch providers. Keep the map instance when routes or panels change; iOS retains its existing implementation in this phase.
  - **Routing**: BE calls Goong Direction with `GOONG_API_KEY`; failures return Vietnamese retry messages rather than Mapbox or straight-line estimates. Cache namespace `route:goong:v2` separates older fallback data. FE uses only `EXPO_PUBLIC_GOONG_MAPTILES_KEY` and never receives the BE key.
  - **Vietnamese maritime territories**: Include markers for the Hoang Sa and Truong Sa archipelagos and Vietnamese waters (`vietnam-territories.ts`).
- **PostGIS Concrete Trip Entities**:
  - `trips`: Store `route_geometry` (LineString SRID 4326), `route_polyline`, distance, duration, shared seats, and status.
  - `trip_stops`: Store pickup/dropoff stops with `location` as `geometry(Point, 4326)` and a spatial `GIST(location)` index.
  - `trip_pricing`: Store `base_cost_per_km` and the total estimated shared fare.
- **Driver Soft-Gate & Business Invariants**:
  - Only KYC-approved drivers (`isDriverApproved === true`) may call `createTrip`, enforced by `RequireApprovedDriverGuard`.
  - The vehicle must belong to the driver and have approved registration (`verificationStatus === APPROVED`).
  - Maximum shared seats: $\text{seatCapacity} - 1$ (reserve one seat for the driver).
  - Departure must be at least 15 minutes after creation.
  - Shared pricing must comply with the non-commercial range: 800 - 2,500 VND / km / seat.
- **Cross-Platform Mobile Wizard**:
  - Four-step wizard in `app/(tabs)/publish.tsx`: 1. Vehicle/seats $\rightarrow$ 2. Route $\rightarrow$ 3. Shared fare preview (interactive `RouteMap`) $\rightarrow$ 4. Time/publication.

---

## 6. THREE SEPARATE STATE MACHINES

1. **Trip Lifecycle**:
   $$\\text{DRAFT} \\longrightarrow \\text{PUBLISHED} \\longrightarrow \\text{IN\\_PROGRESS} \\longrightarrow \\text{COMPLETED}$$
   $$\\text{PUBLISHED} \\longrightarrow \\text{CANCELLED}$$
2. **Booking Lifecycle**:
   $$\\text{PENDING} \\longrightarrow \\text{CONFIRMED} \\longrightarrow \\text{COMPLETED}$$
   $$\\text{PENDING} \\longrightarrow \\text{REJECTED} \\mid \\text{EXPIRED}$$
   $$\\text{CONFIRMED} \\longrightarrow \\text{CANCELLED}$$
3. **Payment Lifecycle**:
   $$\\text{PENDING} \\longrightarrow \\text{PAID} \\longrightarrow \\text{PARTIALLY\\_REFUNDED} \\mid \\text{REFUNDED}$$
   $$\\text{PENDING} \\longrightarrow \\text{FAILED} \\mid \\text{CANCELLED}$$

---

## 7. HIGH-VELOCITY PAIR-PROGRAMMING RULES

1. **Superpowers workflow**. Follow the [working agreement](./AGENTS.md#working-agreement). New features and business rule, database, API or architecture changes require user approval of the spec and then the plan before coding. Execute inline and verify results. Diagnose complex bugs before fixing them. Minor UI, wording and simple fixes may proceed directly.
2. **Lean Testing**: Only run heavy test suites for major workflow completions or core engine refactors; do not spam test suites against remote RDS for simple tweaks.
3. **Zero-Trust Security**: No unwhitelisted inputs (\`ValidationPipe\`), zero credential leaks in logs or git, 100% Vietnamese UI and error messages.

================================================================================
100. MOBILE APP NAVIGATION & HOME (Frontend-mobile)
================================================================================

One account, one navigation tree. Driver capability (isDriverApproved) only
adds content; it never switches to a separate "driver mode" UI.

Both roles use four bottom tabs:

    "Trang chủ" | "Chuyến đi" | "Tin nhắn" | "Tài khoản"

The Home service grid opens "Đăng chuyến" at `/publish` in the root stack. Keep publishing outside the tab navigator: hidden Expo Router tabs redirect to the first visible tab. The publish screen checks driver eligibility and shows the appropriate onboarding, review, or publishing view.
Passengers become drivers through Account → "Trở thành tài xế". After approval, the entry is "Hồ sơ tài xế".

Driver onboarding (merge of feature/fit-icons-cas into feature/icons-car, 18/11/2026): the
linear wizard below is the current flow. The checklist/requirements-check variant from
feature/icons-car was not kept (it remains in that branch's history); its experience picker
(quick picks + stepper) is used for "Số năm kinh nghiệm" in the profile step.

Current flow, app/driver-onboarding.tsx, one wizard (back/Android back walk to the previous step):

    [Intro] -> 1 "Thông tin" -> 2 CCCD -> 3 GPLX -> 4 "Phương tiện" -> ["Đã gửi"]

- Phone must be verified first (drivers must be reachable); the wizard shows
  a "Xác thực ngay" (Verify now) gate that opens /verify-phone.
- Each step calls its mutation immediately (registerDriverProfile,
  submitDriverVerification ×2, createVehicle + submitVehicleVerification), so
  progress lives on the backend. Opening the wizard resumes at the first step
  with nothing submitted (src/lib/driver-kyc.ts → getDriverKycSummary).
- CCCD = exactly 12 digits; CCCD and GPLX both need front AND back photos.
- Step ④ only offers vehicle types matching the GPLX class (A/A1/A2 →
  motorbike, B/B1/B2/C/D/E → car), mirroring backend checkLicenseCompatibility.
  Seat count is the registration total including the driver. Vehicle registration is required.
- Step 4 may be skipped ("Để sau"): the driver profile is APPROVED once CCCD
  and GPLX are approved, but publishing still needs an approved vehicle.
- Layout (17/11/2026, Grab Driver-style): intro is a numbered list where each
  step states what to prepare (STEP_INFO in components/driver-kyc/step-heading.tsx);
  every step opens with a large title + that same line, fields are single-column
  with labels above; CCCD/GPLX/cà-vẹt photos use full-width ID-card-ratio frames
  with corner guides and the tip "Chụp rõ nét, đủ 4 góc thẻ và không bị lóa sáng.";
  the status screen opens with an account status card (title + badge + one line +
  horizontal 3-stage progress Nộp giấy tờ → Duyệt hồ sơ → Kích hoạt tài khoản),
  mapped from profile verificationStatus; a future suspendedUntil shows "Tạm ngưng".
  No review-time promise is shown.
- Status screen sections (18/11/2026): "Thông tin tài xế" (driver avatar from the profile
  photo, experience, bio, driver rating only when reviewCountAsDriver > 0), "Giấy tờ tài xế"
  (masked number; a badge only when it needs attention — not submitted, pending, rejected,
  expiring/expired — none for approved; expiry only when the API sends expiresAt; rejection
  reason inline), "Phương tiện". Vehicle cards label only what needs attention (pending /
  rejected / "Ngừng sử dụng" / submit cà-vẹt); approved + in use shows no label. There is no
  switch on the card. Tapping a vehicle opens a sheet with details, cà-vẹt submit/update and, for
  approved vehicles only, "Ngừng sử dụng / Sử dụng lại" via toggleVehicleActive; the label
  changes only after the API confirms and API errors are shown as returned.
- Rejected documents are never re-opened automatically. /driver-profile is the
  status screen: one card per item (information, CCCD, GPLX, each vehicle) with
  "Nộp ngay" / "Nộp lại", which open the wizard in single-step mode
  (?step=identity|license|profile|vehicle[&vehicleId=…]) and return when done.
- Resubmitting creates a new verification row; the app always shows the newest
  one (by createdAt).
- Driver hub list (15/11/2026): banner "Tài khoản tài xế đang hoạt động · Bạn có thể
  đăng và nhận chuyến" when approved. Groups: "Giới thiệu" (Kinh nghiệm N năm + bio →
  profile step), "Giấy tờ tài xế", "Phương tiện". Each document row shows one secondary
  line (CCCD → "•••• 1234"; GPLX · <hạng> → "Hết hạn MM/YYYY" when expiry is known,
  else the masked number) and only a chevron. A pill appears only when attention is
  needed: "Chưa nộp" (grey), "Chờ duyệt" (yellow), "Bị từ chối" (red), "Sắp hết hạn"
  (orange, ≤60 days), "Đã hết hạn" (red); approved documents show nothing. No "Sửa" /
  "Cập nhật" in the list.
- Tapping a submitted document opens /driver-document (photos, full number, submitted
  date; GPLX also shows class, issue date and expiry — CCCD shows no dates). Its footer is "Nộp lại" when rejected, otherwise
  "Cập nhật CCCD/GPLX" → confirm → wizard single step with `mode=update` (number
  pre-filled, both photos retaken, "Gửi cập nhật" calls the existing
  submitDriverVerification as a new review row). A not-yet-submitted document opens
  the submit step directly. Documents cannot be deleted.
- Issue/expiry dates: the backend does not return them yet (`issuedAt`/`expiresAt`
  are optional, not queried). Until then the detail page shows "Chưa cập nhật" and the
  expiry pill never appears. Whether the backend accepts an update while a document is
  PENDING/APPROVED, and whether an approved driver keeps publishing rights during
  re-review, is not confirmed; a failed update shows a Vietnamese error.
- /add-vehicle reuses the same vehicle step.

Home (app/(tabs)/index.tsx) is intentionally light — no map, no address
input, no network images. Sections, top to bottom:

    1. Header (greeting, avatar)
    2. Search prompt "Bạn muốn đi đâu?" and saved-place chips ("Nhà", "Công ty")
    3. Service grid (one row of 4): "Ô tô", "Xe máy", "Định kỳ", "An toàn".
       "Ô tô" / "Xe máy" open /search (destination focused) with that vehicle type
       preselected; every other Home entry into search resets it to "Tất cả".
       "Lịch sử" lives in Tài khoản, "Lịch cố định" inside "Định kỳ".
    4. Upcoming trip card (only when one exists)
    5. Pending actions (e.g. phone verification)
    6. Recent searches ("Đi gần đây")

Search flow (full-screen stack, no tab bar):

    Home → /search → /trip-search-results → /trip-detail → /booking-status

All of these are root-stack screens (not inside the tab navigator) so back
navigation walks the flow one screen at a time and no tab bar is shown.
The results screen shows a read-only search summary; editing goes back to
/search. Each result carries only the driver's stop nearest to the passenger
(label, time, distance) — no full stop list and no price.
- Search groups seat-qualified options by trip across candidate pages. Keep alternative pairs eligible until capacity is checked.
- Expected sign-in rejections are shown in Vietnamese on the form without console.error. Network and system failures remain centrally logged; raw technical errors are masked on the form.
- Published trips, passenger bookings, pending booking counts and chat inbox reads retry a transient HTTP 502/503/504 once within the same login session. If recovery fails, keep a non-blocking status diagnostic and use the screen's Vietnamese retry UI. Never automatically retry mutations under this policy.
- Native maps load the cached Goong style only after removing invalid constant line-dasharray values with fewer than two entries. Preserve valid dash arrays and zoom functions; invalid values use the default solid line. Preview and full maps share the normalized style, and loading failures expose retry.
Every result shows its full departure (time + day, e.g. "07:30 · T7, 26/09"),
never time alone; a day different from the searched day is highlighted. If no
departure is within 60 minutes of the requested time, the list says so
explicitly ("Không có chuyến lúc 15:15 · T6, 25/09. Đây là các chuyến gần nhất.").

Booked trips: "Chuyến đi" cards and the Home upcoming-trip card open
/booking/[id] (pickup note, driver, chat, cancel for PENDING/CONFIRMED,
rating for COMPLETED). Chat header opens the same booking screen.

Chat UI follows prototype #30 / B20: list rows (avatar, name, time, last message, unread
badge) under "Chỉ nhắn được với người cùng chuyến, đến 24 giờ sau khi chuyến kết thúc.";
chat header shows avatar, name, vehicle label (fallback trip code · route) and a call button
only when a phone is known; day pills separate messages; the bottom sheet holds a
collapsible "Gợi ý trả lời" list (tapping fills the input, never auto-sends) and a
rounded input + send. No attachment button until attachments exist. Conversations
still come from an empty local store — no chat API is wired yet.

Passenger search uses server-owned endpoint radius and pickup-time window defaults. Search excludes self-owned trips and trips with an active booking for the current passenger, not the entire recurring template. Within each server best-match tier, mobile prioritizes pickup closest to the requested time.

Fixed schedules ("Lịch cố định") store the route as well as time/days, so
choosing one fills the whole search form. Home shows them as "Tuyến bạn hay đi".
Home renders compact place names on one line with independent endpoint truncation; opening the route and its accessibility label retain both full addresses.

Origin/destination are edited inline on /search (Grab-style): tapping a field
turns it into an input and swaps the rest of the form for suggestions (saved
places, recent places, "Chọn trên bản đồ"). Picking the origin moves focus to
the destination; picking the destination returns to the full form.

Search fields: "Điểm đón", "Điểm đến", "Ngày đi" / "Giờ", and the "Định kỳ" switch
(when enabled: weekdays, default Monday-Friday, and end date, default 4 weeks), passenger count
(max 4), and a "Loại xe" segmented control ("Tất cả" / "Ô tô" / "Xe máy"; Ô tô covers
4- and 7-seat cars). Choosing "Xe máy" caps passengers at 1. The vehicle type is
sent to the backend and applied before limiting candidates. It is appended to the
results summary (e.g. "07:30 · T7, 26/09 · 1 người · Xe máy"); the empty state names
the chosen type. No route map preview on the form. Recurring search no longer auto-creates a fixed
schedule; the star header button saves the route to "Lịch cố định" with an
auto-generated title.

Two-tier fare display (to keep search cheap):

    1. System estimate — results list only (not on the search form).
       Passenger's own pickup → drop-off (straight line × 1.3) × system
       cost rate, shown as a ±15% range. Computed once per search on-device,
       independent of any driver. Trip cards in the list carry NO price and
       there is no "cheapest" sort.
    2. Exact fare — trip detail only.
       Calculated for that single trip when its detail is opened, using the
       driver's actual pickup/drop-off stops and segment co-riders. The
       detail screen also shows the original estimate for comparison.

On trip detail the passenger chooses pickup and drop-off among the driver's
own stops (trip_stops). Each option shows its per-seat price, looked up from
the trip's precomputed from-stop → to-stop pricing (trip_pricing); defaults are
the stops nearest to the passenger's searched origin/destination. Choosing a
different stop changes the price instantly — no recalculation request.

The app-side rate lives only in src/lib/cost-estimate.ts (mock until it is
read from the cost-sharing policy config).

================================================================================
END OF ROUTESHARE MASTER PROJECT CONTEXT
================================================================================

Driver view: "Chuyến đi" also lists trips published by the user as a driver
("Chuyến bạn đăng", real data via myPublishedTrips) above passenger bookings.
Those cards open /published-trip-detail?id=<tripId>, a root-stack screen
separate from the passenger /trip-detail.

## Profile and KYC media security — 08/10/2026
- User-submitted media must resolve to this application's storage account/container, authenticated owner's uploads namespace, and exact purpose. Persist canonical blob keys; never persist newly submitted SAS URLs or sign arbitrary client URLs.
- KYC collections, document numbers, and read URLs are restricted to the document owner or verified ADMIN. Read SAS lifetime is 15 minutes; existing long-lived tokens require a separate Azure revocation operation and are not revoked by a code change.
- Profile updates whitelist fullName/avatarUrl/bio/dateOfBirth/gender. fullName cannot be null or blank; dateOfBirth is a real YYYY-MM-DD date no later than today in Vietnam. Omitted values are unchanged; null clears only nullable fields. Verified phone and Google avatar synchronization use dedicated internal methods.
- GraphQL does not default trip luggage globally: service defaults MOTORBIKE to SMALL and cars to MEDIUM; explicit MEDIUM/LARGE is rejected for MOTORBIKE.
- Driver reset is a dev/test-only, explicit-target maintenance operation: preview by default, one transaction for apply, rollback on any error, refuse accounts with trip/violation history rather than erase accountability.

## Home Publish navigation - 10/10/2026
- Home opens `/publish`; the publish screen checks driver eligibility and links to `/driver-onboarding` when needed. The backend still enforces publishing authorization.

## Shared Goong maps and location UX — 10/10/2026
- Android dev client and web use Goong for trip search and publishing, including route preview and map picker; no silent Mapbox/Google provider fallback in these flows.
- Publishing step 2 shares search's address editing/suggestions and confirmed map picking; publishing draft and search filters remain separate.
- Full-screen Goong preview/picker use draggable information panels at 14%/50%/90% (default 50%); camera padding follows settled panel height without remounting the map.
- Trip search results keep the same three panel heights and initially fit the route for 50%. Moving or snapping the results panel preserves the map camera. A user zoom gesture lowers the panel to 14%; ordinary panning and programmatic camera fits do not. The panel stays low until the user raises it.
- The search map keeps both selected pins if Goong Directions fails or returns insufficient geometry, shows a retry for the route, and never substitutes a straight line between the pins. The trip list is independent of route preview availability.
- On Android, use a 60 FPS cap for the interactive search results map without reducing map detail further; other maps retain their 30 FPS cap. An A22 native comparison on a warmed route measured 28.8 vs 56.6 presented FPS over eight drags per build (95th-percentile frame spacing: 44.5 vs 22.3 ms). This short test does not establish battery or thermal impact over longer sessions.
- The Android search-results trial uses the full Goong style, including POI labels and icons, while preserving the preview camera limits. On one warmed A22 route, eight drags per style measured 55.1 FPS (lite) vs 56.9 (full) at initial framing and 56.1 vs 56.7 after zooming; both styles had 22.3 ms 95th-percentile frame spacing. Cold tile loading and densely labeled routes beyond this sample remain unverified.
- Location-capable maps check foreground permission and GPS on entry and on return from settings. Show a contextual hint only when a prerequisite is unavailable. The location button opens the relevant permission dialog or settings. Denial permits manual picking. Saved-route history remains readable without location. Keep tracking foreground-only.
- Client map tiles key is EXPO_PUBLIC_GOONG_MAPTILES_KEY, server Places/Direction key is GOONG_API_KEY; never expose the server key. Missing map configuration/network failures show Vietnamese messages and retry.
- Reuse computed publishing route; panel/price changes do not request routing. Changing an endpoint invalidates preview and stale responses. Existing fares, authorization, trip creation and DB schema remain unchanged.
- Android Goong picker: use a hardware-accelerated native Modal without competing entry animations; mount the shared bottom sheet at its initial snap point without animation. At 90% expansion hide the floating header and reduce top camera padding to keep the remaining map strip clear. Verify repeated picker opening/cancellation and step 4/back on the emulator.
## Feature branch rollout — 11/10/2026
- Implement planned features on feat/* branches, split commits by verifiable changes, and document dependencies/merge order. Keep unrelated dirty-workspace edits separate; prepare Goong stages for incremental merging into main rather than automatically merging them.

## Android map location UX — 11/10/2026
- Android uses compact anchored green A pickup/origin and red B destination pins without visible captions; the user is a separate blue dot. Do not change web/iOS flows.
- Request GPS permission on search entry; denial permits manual selection. Update foreground location while the map is open and stop offscreen/background; no background tracking.
- The location button follows the user; manual panning stops following while GPS keeps updating. GPS must not replace endpoints or continuously call routing/reverse geocoding.

## Rest stops and scheduling requirements - 11/10/2026 (design phase)
- Approved booking modes: automatic approval covers every booking meeting route, time, seat, and other eligibility conditions, including passenger-selected pickup/dropoff along the route. Drivers are responsible for stopping feasibility; do not add separate location approval or restrict automatic approval to driver-published stops. Manual mode lets drivers preview and approve/reject.
- Scheduled driver rests are optional visit/rest milestones, not mandatory pickup/dropoff stops and not a determinant of booking approval mode. Waiting must affect downstream pass-by times and trip completion ETA.

- Driver rests do not restrict all passenger pickup/dropoff locations. Product intent permits safely stoppable locations along the route, without assuming every polyline coordinate is legal. Along-route matching, reservation, and cost-allocation design is unfinished; current matching still uses trip_stops.
- The system calculates arrival at each rest stop; drivers choose departure time, not wait duration. Departure must be no earlier than arrival and no later than arrival plus the configured wait limit, default 30 minutes per stop. This is distinct from the schedule-conflict buffer.
- Approved phase A: maximum 5 rests; maxStopWaitMinutes is an integer from 1 to 1440, default 30. Preserve selected departures while valid; route/ETA changes that invalidate them block publication and require reselection instead of silently shifting appointments. Admin changes do not rewrite published trips. Phase B along-route matching/booking needs separate design; phase A was implemented on feat/trip-waypoints-schedule and not yet merged at this point; phase B was not implemented.
- Agreed clarification: the system checks route/direction compatibility and calculates time, seats, and cost; it does not certify stopping legality. Drivers must confirm safe/legal pickup/dropoff and arrange alternatives when necessary. Departure limits apply to scheduled driver rests, not automatically to every pickup/dropoff. trip_route_legs stores travel metadata for routing/scheduling; it does not replace booking_segments or reservation state. trip_route_legs stores travel metadata for routing/scheduling; it does not replace booking_segments or reservation state.


## Route-bound rest-stop selection - 12/10/2026
- Confirm the original A-B route and departure time before adding up to 5 rests. Measure every point against that original route; default 1000 m, BE configuration 0 or 100–5,000 m. A value of 0 allows points outside the original route corridor and hides corridor feedback. Positive values show immediate color and distance feedback and are revalidated by the backend.
- Use the actual route through rests for ETA. Select departure during stop editing, with a default 30-minute wait limit. Preserve chosen times and flag invalid values. No itinerary additions after creation. Automatic/AI suggestions and booking are deferred.
- JWT-owned baseline, one active draft/user, TTL 24h. Endpoint changes/expiry require reconfirmation while retaining the draft. Do not call routing/SQL on pan, price edits, or time edits. Refresh policy when opening the picker and every 30s while foreground.
- At this point the phase was uncommitted; commit only after user review and explicit authorization. Do not automatically push/merge/migrate Azure. Stop agent-started servers/Metro after use and preserve user processes.


## Five-step publishing UI - approved 12/10/2026
- Step 1 uses white trip-type, vehicle and luggage options with a faint green surface and a green border when selected. Keep labels and artwork in their standard colors, and show a check mark on the selected vehicle.
- FE flow: 1 vehicle/seats/luggage; 2 A/B and departure date/time; 3 preview/confirm the original route, then optionally add rests with locations/departures; 4 review the actual route through rests, full schedule, and enter pricing within configured bounds; 5 booking-approval mode, notes, summary, and publication. Step 4 does not publish.
- Show five-step progress on every step. Use consistent green A/red B in fields/maps, icon controls near the map top below the header, one primary CTA per step, and a back arrow. Picker information, muted live pin coordinates, and confirmation must be visible; explain out-of-area rejection and block confirmation.
- Commit/push only after user review and explicit authorization.
- Step 1 layout (17/11/2026): trip-type cards ("Chuyến lẻ"/"Chuyến định kỳ") with radio; the recurring note and "Quản lý lịch định kỳ" link appear only when "Chuyến định kỳ" is selected. "1. Chọn phương tiện" cards show the vehicle-type 3D tile, name, "<plate> · N chỗ", type label and a check-circle when selected (whole card tappable). "2. Số ghế muốn chia sẻ" is a 44px −/+ stepper showing "N / max ghế tối đa" with "Không bao gồm ghế tài xế"; max = seatCapacity − 1 and buttons disable at 1/max. "3. Hành lý hành khách được mang theo" is a two-column chip grid of the existing enum values (motorbike: NO_LUGGAGE/SMALL only). The "Tiếp tục: Chọn lộ trình" CTA is a sticky 56px footer above the tab bar, outside the scroll view.

## Agent instruction maintenance
- Keep AGENTS.md and ROUTESHARE_MASTER_CONTEXT.md prose in English; keep agent instructions concise. Preserve exact Vietnamese UI strings and user-facing messages as quoted examples. Preserve durable security, architecture, workflow, and business constraints; keep detailed feature flows, examples, and implementation history in the master context or existing design documents.

## Passenger booking presentation
- Preserve the seat count chosen during search; booking review displays it without another seat selector. Changes return to search, and preview/creation still validate capacity server-side.
- Passenger booking detail uses a status badge and approval deadline, a chronological pickup/rest/dropoff timeline, a compact driver card, and a separate estimated-total card. Display Vietnam times without seconds, retain dates across midnight, and round currency for display only. Keep cancellation as a secondary action at the end of the content.
- My Trips driver and passenger cards share compact content-driven spacing, a role/status header, a balanced departure/summary row, a full-width route with up to two address lines, and an uncluttered vehicle/driver footer. Surface driver pending requests in the summary; keep passenger estimated fare and seat count together. Do not stretch a lone card to fill the screen.
- Emphasize the passenger's matched pickup-to-dropoff segment, with snapped endpoints and all scheduled rests within that interval. Show arrival, departure, wait duration, and estimated pickup/dropoff times from the saved schedule; never add waits twice. Exclude a rest ending exactly at pickup or beginning exactly at dropoff.
- When a selected pickup differs from the matched point, explain that the passenger must meet the driver at the green pickup pin on the published route. Pickup detours are deferred; any future detour must use the original published route for matching and preserve existing confirmed appointments.
- Show the full published planned route and the passenger segment together on one map: a thin grey context route behind the thicker green passenger segment. Omit driver origin/destination markers, letter labels, legends, and route-mode switching. Use plain colored location pins without glyphs or letters: green pickup, red dropoff, orange rests within the passenger segment and grey rests outside. Tapping a pin reveals its location and saved times. Initially fit the full saved driver route and all rests; an optional focus control may zoom to the passenger segment. Booking review is read-only: no point-editing block or picker; changes return to search. This supersedes a passenger-only route-access restriction. There is no live vehicle GPS in this release.
- Reuse saved geometry. Booking preview returns optional segmentPolyline cut by fixed leg IDs and fractions, preserving route-loop order; do not request Goong Directions for map mode switches. Missing segment geometry must not be replaced with a newly computed route.
- In booking review, show one distance line under “Lịch trình của bạn” using the server-measured pickup-to-dropoff polyline, with only the distance in bold. Do not show straight-line endpoint offsets. Connect shared route markers with a thin neutral line; emphasize the times and keep the Vietnam date secondary in the pickup row. Keep estimated duration in the itinerary info. Show known luggage allowance in the vehicle card and the published approval mode by the sticky booking button.


## Driver capacity and upcoming-trip presentation

- Driver seat views split each fixed route leg at confirmed passenger pickup/dropoff fractions. Show reserved/free seats on each subinterval; alighting releases a seat before boarding at the same boundary. Planned rests do not change occupancy by themselves. Keep published trip stops unchanged and use no new Directions calls.
- Driver summaries show offered seats with access to segment detail, never a fixed remaining-seat count for the entire trip. The owner-only summary query returns interval occupancy and full pending/confirmed totals independently of paginated passenger lists. Only CONFIRMED bookings reserve capacity.
- Mobile driver detail prioritizes pending requests, confirmed passengers, seat intervals, itinerary, then costs/vehicle. Empty pending groups show a non-expandable summary only. Confirmed passenger rows separate pickup/dropoff with individual times and a seat badge; interval rows emphasize free capacity beside route endpoints, omit row numbers and redundant zero-reservation labels, and mark full intervals in red. Sections show summaries while collapsed and allow multiple sections open. Initially expand pending requests only when present; preserve manual expansion on refresh and never auto-open on a new request. Confirmed summaries distinguish booking count from passenger journeys, not simultaneous occupancy.
- In completed driver seat history, use server intervals that group consecutive dropoffs within 100 m along the same route leg. Display the lowest available seat count across each grouped interval, and keep exact pickup and dropoff pins on the map.
- Home combines future PUBLISHED driver trips with the passenger's future eligible PENDING/CONFIRMED bookings, ordered by scheduled departure/pickup. Include later today, show at most two role-labelled cards, and link to all trips when more exist. Fetch nearest passenger bookings server-side across history rather than filtering the most recently created page. Refresh on Home focus/foreground, without driver-mode switching.


- Booking approval mode is selected when publishing. Do not expose a post-publication automatic-approval switch or mutation. Existing bookings are unchanged; a control for closing new requests is deferred.
- Pending-request counts use a red circular badge counting requests, not seats; confirmed passengers use blue accents and capacity retains green/red semantic colors. Passenger estimated party totals remain visible before review and after confirmation, labelled as estimates rather than driver net settlement.

- Driver trip maps include all CONFIRMED passenger pickup/dropoff points independently of paginated booking lists. The owner-only summary supplies names, seats, saved coordinates and planned times. Group coincident coordinates without displacement; use compact plain blue pickup and purple dropoff pins (indigo for mixed points), with passenger/time details on tap. Keep published route and rest markers; reuse saved geometry without Directions calls. Invalid coordinates show a visible notice rather than substituted locations. The compact driver summary separates departure time/date, two endpoint rows, status and an offered-seats/distance/duration footer.

- Passenger and driver map pickers use a lifted pin at the visible map center during gestures. Resolve the settled point once after motion stops. Keep route validation and explicit confirmation before changing the form. Size the sheet to its content.

- Successful passenger booking creation clears the search/review stack and opens booking detail above Home; booking detail also exposes a direct Home action. Booking review/detail display driver avatar and vehicle photo from existing signed trip media URLs, with compact fallbacks for missing/failed media. Refresh trip data when entering these screens to renew signed URLs; never expose private KYC documents. Phone push uses the same recipient-specific title/body persisted in the inbox, retaining the booking/trip routing IDs; system lock-screen privacy settings still apply.

### Concise notification content (confirmed 22/10/2026)
- Phone push and inbox share persisted Vietnamese titles/bodies. Titles describe the event and actor where useful; booking bodies identify the passenger pickup/dropoff segment, planned pickup date/time in Asia/Ho_Chi_Minh, and booked seat count. Never substitute driver departure time for passenger pickup time.
- Shorten place labels and omit administrative address tails, booking codes and estimated prices from routine alerts. Rejection, cancellation and expiry explain their cause; driver penalty notices state the actual restriction and expiry (or admin reapproval requirement). Tapping opens authorized detail. Existing delivered notifications are not rewritten.

### Active-trip flow decisions (confirmed 22/10/2026; design, not implemented)
These decisions supersede earlier published-only approval, pre-pickup cancellation, full-party boarding and static-ETA restrictions for the upcoming active-trip release.
- Owners may start PUBLISHED trips from departure minus 15 minutes inclusive until departure plus 15 minutes exclusive, even without confirmed passengers. Starting and no-show processing serialize on the trip lock. Repeated starts are idempotent; persist stakeholder notices before best-effort push. Confirmed passengers are notified; offline clients synchronize server state on reconnect.
- Start-window display (confirmed 26/10/2026): retain the minus-15-minute inclusive/plus-15-minute exclusive rule. Show the opening date/time in Vietnam when early, distinguish overdue from not-yet-open, and render authoritative EXPIRED/CANCELLED states explicitly. Recheck the time when accepting a start confirmation. Refresh overdue detail state only while visible, coalesced at 30 seconds with bounded automatic retries; never manufacture terminal status on the client.
- Stop accepting new bookings after starting. Existing PENDING requests may be approved before their original pickup deadline only with fresh, reliable route progress and capacity revalidation. Reliably passed pickup points terminate pending requests with an explicit reason, remove them from the pending list and retain history; stale GPS blocks approval without terminating requests. Late approval sends one combined confirmation/active-trip notice.
- Pickup appointment contract (confirmed 26/10/2026): search date/time is only a matching preference; the pickup time displayed in the accepted booking preview becomes the immutable booking appointment. Creation carries `acceptedPickupTime`, revalidates it against the saved route schedule under the trip lock (at most 1 ms projection/serialization rounding), and rejects stale previews before writes. Persist the accepted time in `planned_pickup_time` and use it for manual expiry, notifications, arrival/absence and lateness rules. A changed accepted appointment changes the idempotency payload/key. Live ETA stays separate and never rewrites this appointment; existing bookings are not automatically backfilled from search criteria or current GPS.
- Preserve the agreed pickup appointment and display live arrival ETA separately. ETA includes remaining travel, scheduled rests and necessary waits for earlier appointments exactly once. Early drivers wait until the appointment unless passengers voluntarily board early. Foreground GPS only; stale/off-route data must not masquerade as a current ETA or prove that a pickup has been passed.
- Passengers may cancel before verified boarding, with an optional reason. A delay reaching 15 minutes beyond the appointment grants fault-free cancellation until boarding, including when ETA later improves. Appointment plus 15 minutes without boarding grants the same right despite missing GPS. Other cancellations are logged without automatic penalties in the initial release.
- Boarding requires a booking-specific passenger-visible code verified online by the driver; downloaded codes remain viewable offline, failed guesses are limited and there is no driver bypass. Cancellation and boarding serialize; the first successful server transition wins and retries do not duplicate effects.
- Charge a boarded booking by its fixed booked seat count even if fewer people board; do not collect actual headcounts. Wholly absent bookings incur no journey charge. This supersedes the requirement that the full party must be present and the actual-headcount interpretation of cost sharing; the driver and non-boarded bookings remain excluded from the sharing denominator.
- After verified arrival near pickup and at/after the appointment, the driver may report not meeting the passenger without an extra five-minute wait. Close the unboarded booking, release its reserved interval and notify both parties, retaining appointment/arrival times, GPS freshness/evidence and optional explanations. This is a report, not an automatic passenger-fault finding: no automatic fines/strikes/locks; admins adjudicate reported disputes, including driver lateness.
- No mid-trip destination changes or early-alighting repricing in this release. Dropoff confirmation requires prior boarding and proximity to the booked dropoff. Completion requires proximity to the driver destination and resolution of all confirmed bookings, with none still onboard. Finalize interval costs for boarded bookings using booked seats; notify final amounts without claiming payment.
- Active recovery/completion hardening (26/10/2026): transient transport/service failures hide unreliable server views but retain only owner-scoped foreground tracking configuration. Retry at 2/5/10 seconds, at most three attempts per failure cycle; stop on blur/background or terminal access errors. Successful refresh resets the budget; after exhaustion require explicit retry or foreground re-entry. Cached passenger pickup codes remain viewable during transport loss but not after confirmed access revocation. Screen-owned completion survives next-stop component removal, reconciles uncertain mutation responses against authoritative trip status, and never infers completion locally.
- Review invitation synchronization (26/10/2026): use a focus/foreground-owned Apollo invitation query refreshed by related booking/trip push; never poll invitations or reactivate standby screens. Preserve an already open review draft while push/ack refreshes change the invitation list.
- Active-trip discovery (confirmed 26/10/2026): Home makes one no-cache query on focus/foreground and polls every 15 seconds only while its owner-matched active list is nonempty and the screen/app is visible. Empty lists have no periodic timer. Related foreground push refreshes only active booking/trip queries; offscreen/skipped queries remain stopped. After ALIGHT, cancellation, absence or termination, stop tracking the affected booking and discard its authorized view/GPS. Lost push is recovered on focus/foreground or explicit refresh, not empty-list polling. A successful start opens the active view; Home refreshes on return.
- Home prioritizes an active-trip card for each role. Driver view follows GPS over saved geometry and foreground route progress, showing the next ordered pickup/dropoff/rest in a compact bottom sheet; expand for itinerary and requests. New requests use a count badge without auto-expanding the sheet. Group coincident service points, process alighting before boarding and confirm bookings individually. Driver sees an input for the passenger code, never the code itself.
- Driver active panel UI (confirmed 26/10/2026): open near one-third height, increasing as needed for readable text/actions; map remains above, expand for itinerary and request review. Use a compact white next-stop summary, separate appointment/live ETA, a 32px passenger avatar (initials fallback), phone and icon-only call target (44px). Keep original small itinerary symbols. Pending requests remain visible above journey actions with count and a small indicator, hidden at zero; arrivals never auto-expand the sheet. Contact/avatar fields are returned only to the owner driver for CONFIRMED, not-yet-alighted bookings; reuse signed avatar URLs across polls. Other map screens keep existing sheet defaults.
- On the active screen, passengers see the driver's avatar and vehicle photo where available, with initials and a vehicle icon as fallbacks. Before verified boarding, show the passenger position, fresh vehicle position, pickup appointment, ETA, code and a “Hủy chuyến” button that confirms cancellation of their own booking. After boarding, show their segment, progress, remaining rests and dropoff. Passenger GPS permission is optional for viewing authorized vehicle progress. Do not disclose other passengers' identities or stops.
- Show the passenger's next stop once, in a compact card with a wrapping address, fresh remaining distance, and separate appointment and ETA columns. List only later stops below the card.
- Initial navigation is map-following plus saved route and next milestone, without turn-by-turn instructions or automatic rerouting. Manual panning pauses following until the user recenters. Off-route warnings preserve true GPS and saved geometry, suspend unreliable ETA/passed-point conclusions and do not automatically terminate requests.
- Detailed design thresholds (GPS age/accuracy, route/proximity tolerance), location authorization/retention, code lifetime and final operational states must be reviewed in the written implementation design before coding. Do not represent those parameters or this release as already implemented.

- Confirmed live-location privacy: only the owner driver and their CONFIRMED, not-yet-alighted passengers may access vehicle GPS while IN_PROGRESS. Revoke on cancellation, reported absence, alighting or trip termination; PENDING passengers cannot access it. Proposed technical thresholds and implementation architecture are in `Backend/docs/superpowers/specs/2026-10-22-active-trip-operations-design.md` (workspace-relative); they remain subject to design review.

- Boarding code policy (confirmed 22/10/2026): four digits including leading zeroes, stored in a booking-specific Redis namespace separate from sign-in OTP; limit five failed guesses per five minutes. PostgreSQL boarding/state remains authoritative. Invalidate on cancellation, absence, boarding or trip termination; late pickup is allowed. After Redis loss, reissue only to the authenticated eligible passenger, without driver bypass. See the active-trip design for transaction and recovery details.

### Active-trip slice 1 implementation boundary (23/10/2026)
- Working-tree implementation adds additive migration 1792972800000, typed active settings, owner-only start, atomic start inbox notifications, strict Redis foreground position/progress, role-authorized active queries, conservative saved-route ETA, active-request approval and passed-pickup rejection, Home entry and map/sheet UI. No routing-provider calls are introduced.
- The original slice restricted start to development. The start-trip hotfix enables the owner-driver start and resume controls in signed releases, in trip detail and below the driver's trip card in “Chuyến đi của tôi”. Both use the existing time window; automatic overdue recovery remains in trip detail to avoid repeated list refreshes for multiple cards. Native end-to-end verification is tracked separately from unit coverage.
- Actual app/cloud database has not been migrated. Local disposable PostgreSQL verified additive changes, legacy-row preservation, admin-value preservation, the PICKUP_PASSED constraint and non-lossy downgrade protection. Android/iOS two-device GPS/push acceptance remains unperformed.
- Runtime implemented settings and planned settings are tracked in Backend/docs/system-settings-catalog.md. The existing published-only upcoming list remains separate from owner-authorized myActiveTrips.

### Publishing eligibility feedback (confirmed 24/10/2026)

- Publishing suspension UX (updated 25/10/2026): show a blocking modal over the actual publishing page, with a dimmed/inaccessible background and a Vietnam deadline without seconds. "Đã hiểu" and Android back return to Home without requesting data. Backdrop taps cannot expose an editable form. Keep network failure/retry separate, coalesce in-flight checks, and enforce a 30-second cooldown on entry/foreground/retry; expiry and authoritative submission rejection revalidate immediately. Loading/failure never imply eligibility; retain backend enforcement and the draft.
- Keep the publishing draft mounted during eligibility checks. Show recognized Vietnamese business rejections on submission, mask unknown/internal errors, and preserve route/draft except when an invalid baseline specifically requires reconfirmation. Refresh eligibility after rejection. Backend guard and locked transaction checks remain authoritative and report suspension distinctly from missing approval.

### Passenger active-map semantics (confirmed 25/10/2026; code implemented, native visual acceptance pending)
- The live map selects the moving vehicle marker from the vehicle assigned to the trip: motorbike artwork for `MOTORBIKE` and the existing car artwork for cars on native. The motorbike marker (changed 18/12/2026) is a top-down ridden scooter in brand greens: dark wheels and handlebar, a light body and a rider with a green helmet, drawn from one shared shape for Android and web. The marker keeps its GPS position, heading and freshness rules.
- Current passenger GPS uses a blue dot with a white border, distinct from a fixed pointed green booked-pickup pin. Dropoff is red, scheduled rests orange, and the vehicle uses a white car icon with dark outline and usable heading. No purple passenger-position marker.
- Preserve coordinates at overlap: use explicit pin-tip/dot-center anchors and layering rather than geographic displacement. Missing/stale vehicle GPS never becomes a fabricated car at pickup/origin. Before verified boarding show vehicle and booked pickup together; after authoritative BOARD hide the redundant own dot but keep the passenger's pickup and destination pins (changed 17/11/2026: the passenger map always shows car, pickup and destination). Slice 1 lacks boarding state; do not infer it from GPS proximity.
- Design: Frontend-mobile/docs/superpowers/specs/2026-10-25-passenger-live-map-markers-design.md (workspace-relative). Semantic variants, native pin-tip/dot-center anchors, vehicle heading, metre-based accuracy overlay and passenger car/pickup framing are implemented. Preserve manual pan; stale car omission and overlap-role regressions are covered. BOARD-dependent presentation remains deferred.

- Driver-map clarification (confirmed 25/10/2026): render the driver's fresh local GPS dot and route/milestones only; never add a separate vehicle icon or duplicate server-position marker on the driver view. The car icon is for passengers tracking the approaching vehicle.

### Flow 6 — optional role-specific reviews and history (clarified 18/11/2026)

- Correction (19/11/2026): allow event-verified legacy CONFIRMED bookings without rewriting historical fares/status; v2 requires COMPLETED. Enable optional invitations on v2 booking detail independently of payment. Filter booking-specific invitations server-side before the limit. Persist displayed invitation IDs per user on device and retry acknowledgment on query/mount. Uninstall/storage failure while server acknowledgment failed remains a delivery limitation. Successful submission followed by refresh failure must remain explicitly reported as saved, with a refresh retry.

- Passenger review requires authoritative BOARD/ALIGHT and a COMPLETED booking for v2, or a legacy CONFIRMED booking pending historical fare finalization; the shared Trip may remain IN_PROGRESS. Driver review also requires Trip COMPLETED. Operational continuation and destination completion remain Flow 5 responsibilities.
- Reviews are optional and independent of payment/completion. "Để sau" retains manual entry. Require explicit 1–5 stars and a trimmed reason at 1–2 stars. Driver batches rate each booking holder separately and skip unrated rows; never apply one rating to all seats. Preserve drafts on submission failure and isolate account-specific review state.
- Show role-specific ratings/counts, not composite Trust Score or automatic rating-based restrictions. Conduct findings require separate ADMIN adjudication. Sent history is owner-only. Approval does not establish runtime/native acceptance.
- After server-verified ALIGHT, offer the passenger an optional driver-review popup: explicit 1–5 stars, selectable quick feedback and optional free text, with "Để sau" and later access from booking detail. No preselected rating or automatically submitted feedback; payment is not a prerequisite.
- After trip completion, the driver reviews passengers individually in one list, with per-booking stars, optional quick feedback/free text and one batch submit action. Skip unrated entries rather than applying a shared rating.
- Each review targets the booking holder account once per booking, regardless of booked party size; show booked seats for context. Only bookings actually boarded qualify; canceled/absent bookings use the reporting workflow rather than journey reviews. This eligibility is determined from authoritative operation events, never GPS proximity or local UI state.
- Suggested feedback is static Vietnamese selectable copy, not automatic praise: examples include "Tài xế nhiệt tình", "Xe sạch sẽ", "Ngồi thoải mái", "Lái xe an toàn", and driver-to-passenger "Đúng giờ", "Lịch sự", "Giữ vệ sinh". Persist real reviews server-side with ownership/eligibility and duplicate protection, reusing the booking/reviewer uniqueness contract.

- Low ratings (confirmed 04/11/2026; BR-58): at 2 stars or less the form hides and clears the praise tags and requires the free-text comment as the reason, using the existing comment field and no new feedback codes. A driver batch submit is blocked while any rated passenger lacks a required reason. The form states that a submitted review cannot be edited. The backend also requires a non-blank reason before writes.
- Unavailable reviews (confirmed 04/11/2026): when `canReview` is false and the review was not submitted, both roles see neutral copy covering "not yet open" and "window closed", because the app receives no reason. A driver row in this state shows no form.
- Rating display: expose reviewCountAsDriver and reviewCountAsPassenger from persisted reviews by reviewee/role (valid 1-5 ratings), batched per GraphQL request without persisted counters or a migration. Show scores only with a positive review count; zero shows "Chưa có đánh giá" and a missing count shows "Chưa tải được đánh giá". Ride totals remain separate. Review submission invalidates related rating views; profile refreshes on focus/foreground without polling. Deploy the additive backend fields before dependent mobile queries.
- Review reminders (confirmed 25/10/2026): if the passenger is offline at ALIGHT, show the optional invitation on a later app opening. Automatically prompt at most once per booking; after "Để sau", keep a manual booking-detail entry without repeatedly opening a popup. Use server-backed invitation/acknowledgment state so reinstall/account switching does not recreate duplicate invitations.


### Platform fee and driver-funded discount

The default platform fee is 10% per booking through the typed `platformFeePercent` setting (0–100%, up to two decimal places). Snapshot the rate when publishing. Let `B` be the assigned booking base, `f` the snapshotted platform fee percentage, and `d` the snapshotted booking discount percentage. Compute `platformFee = B * f / 100`, `grossFare = B + platformFee`, `discount = grossFare * d / 100`, `unroundedPayable = grossFare - discount`, and `driverNet = payable - platformFee`. For new bookings, snapshot whole-VND rounding. Compute the fee and discount at full precision first, round base, fee and discount separately with 0.5 VND rounded up, then add rounded base and fee and subtract the rounded discount capped at their sum. Use that exact total for collection and receipts. Set driver net to the rounded payable minus the full fee. Keep allocation, fee and discount precision. Existing bookings retain their saved settlement policy. A zero assigned base produces zero fee and zero payable. Finalized fares are immutable. Fare finalization and receipt confirmation are separate.


### Active journey runtime — development acceptance (2026-10-25)

Operational APIs and mobile controls now cover arrival, Redis-verified BOARD, reported absence without automatic fault, ALIGHT, scheduled rest operations and trip completion. The server orders unresolved service points and supplies allowed actions; PostgreSQL remains authoritative. Passenger tracking is revoked after ALIGHT. Saved route geometry supplies the remaining passenger segment without new Directions requests. Fares use boarded bookings' fixed seat counts and finalized partial intervals; completion does not assert payment.

Reviews/invitations are persistent: passengers may optionally review after ALIGHT, and drivers rate individual booking holders after completion. Explicit stars are required; feedback/comments are optional, except that a rating of 2 stars or less requires a written reason. Display acknowledgment and session suppression prevent repeat prompts while manual review remains available. Completed-trip history retains its passengers and finalized amount/fee/driver-share breakdown.

Migration `1793068800000-AddJourneyOperationsAndReviews` is required before dependent mobile rollout. Local server acceptance and focused checks passed; production start remains gated pending native two-emulator acceptance. Application/cloud databases were not migrated by the agent.


### Goong development proxy reliability (2026-10-25)

Metro's Goong proxy uses a bounded in-memory asset cache (32 MiB / 256 entries, maximum five minutes), coalesces identical in-flight URLs and enforces an eight-second upstream deadline. Full paths/query strings partition keys; credentials/URLs are not logged. Errors and no-store/no-cache responses are not cached. An explicit local-development exception permits standard font-glyph PBFs marked private (Goong supplies max-age=300); other private resources remain excluded. Provider response headers remain private downstream; nothing is persisted to disk. Binary data is preserved after HTTP decompression and JSON style URLs are rewritten safely. Restart Metro to load configuration changes; there is no provider fallback or native SDK change.

### Active map route progress (confirmed 26/10/2026)
- Driver active maps show the remaining saved route in bright blue and traveled geometry in grey. Passenger maps highlight only the remaining booked interval; the rest of the driver route is grey. Reuse ordered saved geometry and validated server progress, including loop visits, without Directions requests or extra polling. Preserve the last reliable visible progress during stale, ambiguous or off-route GPS.
- A blue directional arrow represents the driver vehicle for both roles, retaining the last reliable heading when stationary. Keep true GPS coordinates. Before verified BOARD, passenger own position remains a blue dot and pickup a green pin. After server BOARD, hide own dot and pickup, follow the vehicle, retain the red dropoff pin and show remaining rests/ETA. Driver destination uses a red pin. Never infer boarding from GPS proximity.
- Approach: extend the existing authorized active view with full-route context and server-clipped remaining geometry; keep shared map defaults unchanged. Client-only nearest-point clipping was rejected because route loops and unusable GPS can choose the wrong occurrence.
- Inline implementation plan: (1) add nullable fullRoutePolyline and clip remaining driver/passenger geometry from validated leg/fraction; test authorization and clipping bounds. (2) add active-only route colors and arrow markers on native/web, retain reliable geometry/heading and hide boarded pickup; test role/BOARD/stale transitions. (3) run focused unit tests, TypeScript/lint and inspect native rendering when accessible. Do not commit or restart user servers.

### Journey completion and direct collection (approved 28/10/2026; prepared, native acceptance pending)

- Approved design: [journey completion and fares](../Backend/docs/superpowers/specs/2026-10-28-journey-completion-fare-settlement-design.md); approved implementation plan: [inline execution](../Backend/docs/superpowers/plans/2026-10-28-journey-completion-fare-settlement.md). These contracts supersede earlier trip-completion-only pricing and payment-before-ALIGHT descriptions for policy-versioned trips.
- For normal policy-versioned dropoff, use the published pickup/dropoff stops or the confirmed along-route points, never search addresses. Show one driver confirmation for ALIGHT and cash received using the server quote. Recheck cash due under lock and persist ALIGHT, final fare, receipt, fees and inbox atomically. Wallet-paid and zero fares need no cash confirmation. Preserve separate collection for outstanding fares and early exits. Revoke GPS on ALIGHT. Refresh both parties after commit. A changed amount requires a fresh preview. Repeating the same confirmation must not duplicate receipts or fees. Trip completion remains independent.
- Only verified BOARD participants share costs from their boarding position forward; keep historical occupants after their booking becomes COMPLETED. Whole-trip completion preserves finalized amounts, retains operational destination/itinerary checks and requires confirmed receipt for each payable finalized fare under the dropoff-settlement policy. Wallet-paid, waived and zero fares require no manual confirmation. Historical and interrupted trips retain their receipt controls without repricing or restoring tracking. Missing acknowledgment does not establish passenger fault.
- Voluntary early dropoff is an explicit exception to charging only traveled portions: the whole fixed booked party may leave early while retaining its originally booked-route obligation. Passenger accepts the exact point, amount and remaining obligation; driver confirms actual exit. Changed quote/allocation inputs require fresh consent. Forced exit is not voluntary consent; offline/disputed cases are not silently completed.
- Use “Trả khách” for the driver action and “Đã xuống xe” for the passenger result backed by `ALIGHT`. Use “Xin xuống sớm” for a request before the booked stop and show the separate consent and driver confirmation steps. Booking history for both roles compares the actual alight timestamp with the saved planned dropoff timestamp at the displayed minute precision: “Sớm hơn giờ dự kiến”, “Đúng giờ dự kiến”, or “Muộn hơn giờ dự kiến”. This is a display label only and requires both valid timestamps.
- Finalize the early booking from actual historical sharing plus current already-boarded participants' relevant remaining booked intervals, excluding unboarded future pickups. Its remaining-interval base obligation offsets those same saved-route intervals even if unpaid; later boarded passengers split only uncovered cost and may owe zero. Preserve the original obligation and collection against its booking, with no refund/top-up merely because another person boards later. Physical occupancy ends at ALIGHT and is never fabricated by financial coverage.
- Base-cost coverage precedes driver-funded discounts and snapshotted platform fees. Do not charge covered base twice. Fully covered zero bookings show "Không cần thanh toán", create no fictitious receipt and add no duplicate platform fee; actual driver-confirmed ALIGHT remains required. Money display rule (changed 17/11/2026): every amount of money in the app — estimates and finalized amounts, totals, fees, balances, discounts — is shown rounded to the nearest 100 đ (15.748,78 → 15.700 đ; 15.750 → 15.800 đ) via `formatVnd`/`roundVnd`. Unit prices (đ/km) are shown exact via `formatVndRate`. The backend should round finalized amounts the same way so push notifications, receipts and collected money match the app; until it does, server notices may show the unrounded figure.
- Terminal vehicle breakdown exempts bookings still onboard from the entire fare; unboarded bookings owe no fare. Preserve already-alighted finalized bookings, including "Chưa thu", without refunds. Record interruption evidence/reason, notify both parties, revoke tracking and do not infer driver fault. Acknowledgment can still be recorded for prior alighted receivables after interruption.
- Short UI labels: "Đã thu", "Chưa thu", "Phí nền tảng", "Thu nhập". Uncollected fares remain payable and do not automatically impose penalties. Full receipt acknowledgment only; partial payments, generic corrections and automated refunds are outside this slice.
- The mobile receipt screen keeps “Chưa thu” as a status and does not offer “Hành khách chưa trả”. “Xác nhận đã thu” shows the finalized amount and asks the driver to confirm the actual receipt method; offer transfer confirmation only when a saved transfer reference exists. “Để sau” changes nothing. Payment disputes go through “Yêu cầu hỗ trợ”.
- Migration `1793232000000-AddBookingFareReceiptsAndCoverage` must precede upgraded writers/mobile. New starts use fare policy version 2; existing already-active versionless journeys retain legacy finalization. Historical finalized records are never inferred as paid. GPS quote/interruption evidence uses the existing 30-day cleanup with dispute hold.
- Branch implementation includes additive schema, interval allocation, direct receipt, consent/coverage, interruption, authorized projections and mobile surfaces. Focused checks and disposable local PostGIS acceptance have run; final verification is tracked in the plan ledger. Application/cloud DB migration and native two-emulator acceptance have not been performed. No commit/push or user-server restart was authorized.
- Driver platform-fee remittance, provider integration (MoMo/VNPay are examples only), invoice/reminder/restriction workflows and wallets/escrow are deferred. Future remittance direction: weekly Monday-Sunday in Vietnam time, cutoff Monday 00:00, due by Wednesday end. No overdue publishing block or penalty was approved; this future cadence is not implemented here.
- Approved direct transfer: approved drivers manage one self-declared receiving account in “Tài khoản” → “Tài khoản nhận chuyển khoản”. A booking passenger may open VietQR after ALIGHT for a positive whole-VND finalized unpaid fare when a destination is available; the server freezes the destination at first QR creation. Scanning or saving QR never marks payment. Only the owner driver confirms after checking the bank deposit against amount and reference. Unmatched transfers use existing booking support; unchanged cash fallback never blocks trip completion. No wallet or automatic reconciliation.

### Emergency assistance

- Emergency contact management is removed from Mobile. Do not collect contacts or require them for booking or publishing; this supersedes BR-07.
- BR-50/BR-51: during an IN_PROGRESS trip, the driver or passenger holds SOS for 3 seconds on the active-trip screen; early release sends nothing. "Gọi 113" opens the real phone dialer.
- SOS offers dialer assistance only. The user must confirm the call in the system dialer. No SMS, location sharing, recording or Admin alert is sent. Post-trip support remains separate.

### Conduct decision history

- "Lịch sử vi phạm" in Account shows only the signed-in user's server-recorded decisions, split by passenger and driver. Each role starts at 12 points and warns at four or fewer; zero blocks new activity in that role only. Expand a decision to see its reason, incident time if recorded, decision time in Vietnam time, and trip/booking references. Reversal is a separate visible record. Do not treat ratings or unverified reports as deductions.

### Trip history and real fare presentation (confirmed 04/11/2026)

- The passenger total opens payment details showing the saved booking estimate, finalized amount, and collection status. Show intermediate price changes and payment method icons only from persisted price events and recorded payment methods.

- Passenger history rows retain saved endpoint labels, show the pickup timestamp and recorded fare or status, and open the canonical booking detail. “Đặt lại” pre-fills a new search from saved booking coordinates when both points are available. The passenger chooses the new departure and submits the search explicitly.

- Use one canonical booking/trip detail screen with prominent finalized money and expandable secondary journey/financial sections. Legacy fare links open canonical detail, not a sample receipt.
- Passenger history identifies the selected booking, booked seats, saved pickup/dropoff, appointment and actual BOARD/ALIGHT timestamps, relevant planned rests, driver/vehicle media, server-owned review eligibility and separate collection status. Driver history retains per-booking journeys, collection controls, and server-owned finalized/collected/uncollected totals, snapshotted platform fee and earnings.
- Never recalculate finalized prices, apply mock discounts, replace missing money with zero, or infer receipt from completion. Zero finalized fares require no payment. Preserve cancellation/absence/breakdown outcomes and any finalized debts.
- Passenger history displays the map above the booked endpoints in the same card. Show backend-provided finalized payables in both the list and details, including recorded legacy fares. Fare components and settlement use the recorded values. History maps reuse saved planned geometry and booked pins without GPS or Directions. No saved GPS trace is implied. Current booking detail does not expose passenger interval geometry/early-exit evidence, and trip detail does not expose actual start/end; do not infer these from nearest points, schedule or ETA. Support case submission, PDFs and price-change history await their own APIs.

- Low-rating validation and sent history: both review mutations reject 1-2 stars without a non-blank trimmed comment before database writes; do not rewrite historical reviews. "Đánh giá của tôi" lists only the authenticated reviewer's submitted reviews, newest first with bounded cursor pagination, optional booking filter, stars/tags/comment and journey context. It exposes no other person's private comments and offers no edit/delete action. Open it from Profile or an already-reviewed booking; clear displayed state across account changes, avoid polling and refresh after submission. Public received-review history and mutual-review visibility policies are outside this screen.
- Sent-review history uses the additive review_sent_timeline index migration (1793750400000) before rollout; it changes no reviews or ratings.

### Published-trip editing policy (planned implementation)

- Vehicle, offered seat count and the published per-km sharing rate cannot be edited after publication. Changing the sharing rate requires cancellation and a new publication, with notifications to affected passengers.
- A route change cancels the old trip and its active PENDING/CONFIRMED bookings and creates a linked replacement trip. Assign DRIVER_ROUTE_CHANGED automatically; allow an additional driver explanation. Passengers receive the cause and a link to review the replacement and submit a new request themselves.
- Schedule tolerance is the absolute difference from the original published departure time, for both earlier and later changes; intermediate edits never reset that baseline. A schedule change within the server-owned tolerance (default 30 minutes) retains the trip/bookings and notifies PENDING/CONFIRMED passengers of old and new times. Affected CONFIRMED passengers may cancel without automatic fault. A change beyond the tolerance requires explicit driver confirmation to cancel the old trip/bookings and create a replacement, using DRIVER_SCHEDULE_CHANGED.
- Ordinary driver cancellation uses DRIVER_CANCELLED plus the selected/written explanation. Persist actor, time, before/after values, applied policy threshold, affected bookings and old/replacement trip links for admin inspection; these records do not automatically establish a violation.
- This scope does not add cancellation for an onboard party. Retiming/replacement writers require the additive schema upgrade and local database/native acceptance before release.
- Recurring template edits affect only occurrences not yet generated. Already-published occurrences retain their saved data and bookings; changing one requires an explicit per-trip operation under the published-trip editing policy.

### Recurring publication and calendar visibility (development acceptance)

- Existing one-off or recurring trips take precedence over an unconfirmed candidate batch. Preview excludes conflicting dates and identifies the busy interval, including the 30-minute buffer; only an owner-driver trip reference may be disclosed. Intra-batch overlaps are checked before confirmation. A conflict arising after preview blocks all selected dates until the driver reviews and confirms again.
- Templates remain reusable across rolling seven-day batches. The driver may preview the next dates before the previous batch ends; existing/canceled occurrences are not recreated and every new batch requires explicit confirmation.
- Template creation/full edits/schedule edits use owner-scoped request IDs. Identical retries replay the persisted result before version checks; conflicting reuse fails. Persist immutable before/after template snapshots with the mutation transaction for admin oversight.
- Template mutation replay and immutable before/after history use `recurring_trip_template_changes`; apply additive migration `1794268800000-AddRecurringTemplateChanges` before upgraded writers. Mobile saves and schedule edits require `clientRequestId`. Owner-only `recurringTripTemplateDraft` supports corrections in the existing wizard; `adminRecurringTemplateChanges` exposes cursor-paginated evidence to admins. Earlier template revisions cannot be reconstructed from legacy current-only data.
- Revalidate saved templates against current price, wait and corridor policy without rejecting harmless snapshot differences. Preserve selected schedules and published trips. Retain server-owned original A-B baseline geometry for corridor revalidation; a legacy template lacking baseline evidence needs route reconfirmation if the corridor tightens. Reuse saved routing when ordered endpoint/rest coordinates do not change.

- Before publishing a recurring batch, the driver must review and explicitly confirm the actual trips/dates for one nearest eligible occurrence per chosen weekday in Asia/Ho_Chi_Minh, on selected weekdays. Display the actual start/end dates and conflicts before confirmation; enabling a template alone does not publish this batch. Seven calendar days do not imply seven trips.
- On enrollment, display the server-validated pickup estimate for the selected segment and the driver's saved template rate as read-only. Passengers select offered weekdays and consent to the resulting scope.
- Show a per-date outcome identifying published trips or the reason a date could not be published. Recheck driver eligibility, vehicle eligibility and driver/vehicle schedule conflicts, including the existing 30-minute buffer, before each publication; never silently shift a departure.
- When a date conflicts, notify the driver with the affected date/time and an authorized conflict reference or busy interval; expose only trip details they are allowed to view. Retain the generation result/reason for admin inspection. Failed/skipped publication is distinct from cancellation or driver no-show.

- Canceling a dated recurring occurrence suppresses automatic regeneration for that template/date; other dates remain unchanged. This does not prohibit a separate explicit one-off publication.

- Every subsequent seven-day batch requires a fresh driver preview and confirmation. Do not automatically extend publication into unconfirmed dates; existing published trips and their bookings remain valid when the next batch is not confirmed.
- The driver may deselect individual dates in a seven-day preview without changing the recurring template weekdays. Omitted dates are not published and are recorded as driver-omitted for that batch, not as canceled trips; later batches still default to the template weekdays.

### Published schedule revision presentation (development acceptance)

- A permitted departure-time edit shifts the entire saved itinerary by the same delta: stop arrivals/departures and passenger pickup/dropoff appointments. Preserve travel metadata, geometry and rest durations; revalidate existing departure and schedule-conflict rules before committing the change.
- Passenger detail highlights the revised pickup appointment and shows a smaller earlier/later minute annotation relative to that booking's original accepted pickup appointment. This per-booking baseline is fixed at booking creation, including bookings created after an earlier trip edit; it is not search time, the previous revision or the trip's original departure. Per-change notifications still show the immediate before/after times. Retain original and prior schedule values for audit. Keep the appointment distinct from live GPS ETA; GPS never overwrites it.
- Notify affected PENDING/CONFIRMED passengers of the appointment change and preserve the agreed fault-free cancellation right. Appointment changes are persisted separately from search preferences and live GPS ETA; release acceptance remains required.

### Admin oversight of recurring and published-trip changes (development acceptance)

- Eligible driver edits/cancellations take effect under server policy without per-action admin pre-approval. Admin inspects the resulting evidence and handles reports afterward; an edit/cancellation or attention flag does not automatically establish a violation or impose a penalty.
- Retain actor, operation time, reason code/explanation, before/after schedule/route, the applied policy threshold, affected bookings, template/date/batch references and original/replacement trip links. Expose actionable change history and repeated-change/cancellation patterns to authorized admins.
- Show notification persistence/delivery outcomes accurately: inbox persistence and push-provider acceptance are not proof of phone delivery or reading. No arbitrary cancellation-frequency or near-departure penalty threshold is introduced by this policy.
- One driver confirmation submits the selected seven-day dates in a single API request and creates the concrete trips immediately, returning their results to the driver. Do not use per-date BullMQ generation jobs or defer publication to a nightly generator. Existing lifecycle/notification background processing remains separate.
- Confirming a seven-day batch is all-or-nothing: revalidate every selected date under schedule locks before publication. If any selected date conflicts or is invalid, create no trips and return the dated issues for correction/reconfirmation. A retry after timeout must return the original committed batch rather than publish duplicates.


### Recurring publication and trip-change runtime contract

- Published route/time edits close at or within `tripEditCutoffMinutes` (default 30) before either the current or proposed departure, even without bookings. Recheck with database time under the trip lock; successful idempotent replays remain valid. Closing editing never cancels a trip; cancellation retains its separate reason/confirmation and historical BOARD guard.
- The setting key is `trip.edit_cutoff_minutes`, a nonnegative integer with default 30. At exactly the cutoff editing is closed. Mobile uses a local deadline timer and foreground refresh without polling; API database time remains authoritative. Show the closed-edit explanation and retain an explicit cancellation path with the existing reason/confirmation. New departure time must also remain strictly outside the cutoff.

- `TripPublicationService` prepares validated routes outside transactions and writes stops, route/reservation legs and pricing inside the caller transaction. One-off and batch publication share deterministic schedule locks and the existing inclusive 30-minute conflict buffer.
- `trips.revision` protects published-trip edits; `original_departure_time` remains the cumulative tolerance baseline. `bookings.original_accepted_pickup_time` is initialized from that booking's accepted preview and never overwritten by revisions. Legacy backfill uses the persisted appointment; it cannot reconstruct unavailable older history.
- `trip_changes` records actor/idempotency key, revision, before/after schedules, original booking appointments/statuses, affected bookings, typed cause, applied tolerance, recurring references and replacement links. Notification IDs support accurate persisted/provider-accepted/failure inspection.
- `tripScheduleChangeToleranceMinutes` uses `trip.schedule_change_tolerance_minutes`, default 30, a nonnegative integer. Exactly the tolerance keeps bookings; greater changes or actual route/rest changes atomically cancel and replace. Vehicle, seats, rate and approval mode remain fixed. Unchanged route submissions reuse the saved itinerary and do not force replacement.
- Before shifting appointments, expire PENDING requests already due at their old authoritative deadline. Terminal booking times remain unchanged. Revision-aware reminder jobs ignore stale schedules; existing deadline checks and bounded lifecycle recovery cover missed enqueue.
- Driver cancellation requires a reason and no historical BOARD, even on an active trip. Both parties' inbox and push outbox commit with booking/trip state. Post-commit Redis cleanup is best effort; canceled state immediately revokes GPS/code access. Cancellation and editing do not automatically assign fault.
- Mobile supports recurring preview/publication, template weekday/time editing, impact confirmation, booking appointment deltas and replacement links. Replacement bookings require a fresh capacity/appointment preview and new request key. Admin oversight is read-only. Onboard cancellation remains deferred.
- Runtime schema comes from Backend migrations `1793836800000-AddRecurringTripPublication` and `1793836801000-AddPublishedTripChanges`, not exported DBML. Applying migrations to an application/cloud database and successful two-device acceptance must be verified separately; implementation alone does not establish either.

- Driver active sheets place breakdown and eligible pre-boarding cancellation in a compact upper-right overflow menu; keep next-stop and boarding/alighting actions primary. Opening the menu performs no mutation; retain explicit confirmations and existing server eligibility.
- “Khách quen” shows up to five recent eligible passengers who have no saved preference with the current driver, ordered by their latest verified ALIGHT. Show avatar, name, verified shared ride count and latest shared date for suggestions and saved passengers. Show the effective discount once with a tag icon for saved passengers and reuse the discount form for direct addition or editing. Keep saved preferences, including disabled ones, in the saved list.
- “Khách quen” list layout (15/11/2026): a one-line explanation under the header ("Khách đã đi cùng bạn sẽ được giảm theo mức bạn đặt ở các lượt đặt mới trong chuyến của bạn. Phần giảm do bạn chi trả."). Each saved passenger is one row: identity on the left, a tappable pill on the right — "Giảm X%" (tag icon, effective rate) or "Đã tắt" — that opens the discount bottom sheet. No separate "Sửa" row and no bare "−X%". Other screens keep the plain "Sửa"/"Thêm" button.

- Recurring template deletion archives the owner's template, stops future publication and reminders, and sends each affected passenger one notice. Preserve existing trips and bookings.

- Show schedule conflicts as soon as the driver selects a vehicle and departure with a known route ETA, or the passenger has a pickup/dropoff ETA. Revalidate at write time. Driver and vehicle trips use the existing inclusive 30-minute buffer. Passenger bookings check against confirmed pickup-to-dropoff intervals without that buffer. Unpublished recurring templates do not reserve time.

- Home upcoming trip cards show “Định kỳ” from server recurring trip metadata and use a small green departure or pickup dot with a red destination pin.

### Chat runtime contract

- Release booking chat first, then recurring enrollment chat using the shared chat infrastructure and screen.

- Use the RouteShare NestJS backend for chat. GraphQL handles sends, history and read state. PostgreSQL is authoritative. Deliver realtime updates over WebSocket after commit, catch up from persisted history after reconnect, and reuse the BullMQ/FCM push pipeline.
- Authenticate WebSocket connections with JWT. Enforce the same server-side participant and lifecycle authorization for GraphQL operations, WebSocket subscriptions and delivery, and push deep links. Enforce send and read cutoffs for existing sessions as well as new requests.
- Limit participant sends to 10 new messages per account in a rolling 30-second window by default, across devices and both conversation types. Successful idempotent replays do not consume another slot. On rate limiting, preserve the message content for an explicit retry.

- Booking and enrollment conversations open in a dedicated full-screen chat view.
- The chat header shows the other participant name and a context subtitle. Booking chat shows the trip date and saved pickup appointment in Vietnam time. Enrollment chat shows the Định kỳ context and currently approved weekdays.
- In the initial release, passengers open booking chat from booking detail or the active journey, drivers open it from the relevant booking row, and both open enrollment chat from enrollment details. Show “Nhắn tin” while sending is allowed and “Xem tin nhắn” during the read-only window. Authorized push links open the conversation directly.
- Both conversation types support plain text and preset replies in the initial release. Preset replies appear above the composer and populate an editable draft. The user explicitly sends the draft.
- Booking chat shows system milestones once per committed booking confirmation and trip start. Render confirmation with a check-circle icon and trip start with a vehicle icon. Broadcast affected booking chat updates after the trip-start transaction commits. Confirmation covers manual and automatic approval. Trip start appears for confirmed bookings still participating at start. Bookings approved after start show their confirmation and the current active trip state. Milestones do not increment unread message counts or send additional push notifications. Existing lifecycle notifications remain authoritative.
- For participant messages in booking and enrollment chat, use the generic push text 'Bạn có tin nhắn mới' when the recipient is outside the app. Tapping the notification opens the authorized conversation.
- Advance the account read position only through the latest message actually displayed in the open conversation. New messages below the visible area remain unread. Synchronize unread counts across devices for the same account.
- Show sending until server persistence is acknowledged. Preserve failed message content for explicit user retry using the original send identifier to avoid duplicates. Reject new sends after the conversation cutoff and surface the closed state.

- Each booking has its own private conversation between the trip owner driver and the booking holder, including multi-seat bookings, dated bookings from the same recurring enrollment, and rebookings. Booking chat opens when the booking becomes CONFIRMED, for both automatic and manual approval.
- Booking chat sending closes immediately on pre-boarding cancellation or recorded absence. Verified ALIGHT and trip termination due to breakdown while the passenger is onboard start a server-configured send grace period (default 120 minutes), measured from the persisted event time. Snapshot the send cutoff at the qualifying event. Setting changes apply to future qualifying events. After the cutoff, the conversation becomes read-only.
- Each recurring enrollment has a separate private conversation between the template owner driver and the enrollment holder. Sending opens on driver approval and closes when the enrollment stops. Individual dated booking changes follow their own lifecycle. Chat does not amend the enrollment; schedule changes follow the enrollment revision workflow.
- Participants may view booking and recurring enrollment chat history for 24 hours after sending closes. Participant access ends at that deadline.
- Delete each message when it reaches the server-configured retention period (default 30 days from sending), including in open booking and enrollment conversations. Record each message's expiry when it is accepted. Retention setting changes apply only to new messages. ADMIN may save only selected relevant participant messages still available from the reported conversation. Evidence copies expire 30 days after they are saved. The original messages retain their own expiry. Reports remain available after message deletion.
- Trip history has passenger and driver filters and a shared row layout. The filter bar progressively hides on downward scrolling and reappears on upward scrolling without changing the selection. Show the role icon and label, the Định kỳ badge for recurring trips, and the amount or status in the top row. Show finalized passenger fares as outgoing amounts and confirmed driver receipts as incoming amounts. Báo cáo sự cố in trip history targets the dated booking. The same action in recurring enrollment details targets incidents specific to the enrollment conversation. Reporting remains available after participant chat access ends. Submitting a report preserves the conversation's existing send and read lifecycle.
- Users with the ADMIN role may view relevant messages from the reported conversation when handling the report. Access requires the ADMIN role and a valid report linked to the conversation.
- Post-trip support intake uses a neutral surface, topic-specific prompts in the description field and a full-width submit action. Show a compact row of square photo previews with one add tile until three optional images have been selected. Photos are stored with the case and signed only for the reporter or assigned admin. Conversation incident reports keep their separate evidence notice.
- A verified alighting event also exposes the incident report entry in booking detail before the overall trip is archived. Reporters track responses in "Yêu cầu hỗ trợ"; only the account affected by an explicit Admin decision sees its points and reason in "Lịch sử vi phạm".
- "Tìm chuyến để báo cáo" shows up to five server-filtered recent entries per role. Passengers open the booking report directly; drivers open the trip to select the relevant booking or trip-wide report. "Xem các chuyến cũ hơn" opens trip history without imposing a report deadline.

- Chat message alerts use transient push delivery and never create notifications inbox rows. Persist push delivery intents separately from inbox records. Booking and trip lifecycle notices retain their existing inbox behavior.

- Chat push delivery is persisted per message/device in chat_push_deliveries and dispatched through the existing notification-push queue. Foreground devices suppress system chat banners/sound. A focused chat catches up via GraphQL on socket or push events; other screens show one generic in-app banner per message. Background/ordinary termination uses OS push presentation without waiting for presence TTL. Push receipt never marks messages read.

- The passenger history “Tải biên nhận PDF” action exports “Biên nhận thanh toán chuyến đi” for the owner’s booking after recorded ALIGHT, fare finalization and confirmed collection, independently of whole-trip completion or driver fee balance. Use persisted payment evidence to display “Tiền mặt”, “Chuyển khoản” or “Ví RouteShare”. The wallet label requires a settled booking payment from the passenger wallet. Wallet top-ups, withdrawals and driver fee debits do not qualify. Export paid booking receipts only. For legacy bookings with a confirmed amount but no recorded payment method, show “Phương thức chưa được ghi nhận”.
- Use a fixed conversion of 1 VND per wallet unit. Display wallet amounts with a dedicated RouteShare 3D or 2.5D coin icon in place of the written unit “xu”.
- On withdrawal request, move the requested wallet units from available to pending withdrawal. Only available units can cover fees or another withdrawal. Eligible drivers initiate automatic bank withdrawals through payOS Payout. Complete the withdrawal on confirmed transfer success and release the hold on confirmed terminal failure. Retain the hold while the outcome is unresolved.
- The minimum per wallet withdrawal request defaults to 10,000 VND. Apply the configured minimum at submission; later changes apply to new requests.
- Drivers select a listed bank and verify the account number through Casso before saving. Show saved withdrawal destinations as compact masked rows. Open destination entry in a modal and look up a valid account when its field loses focus. Display the returned beneficiary name read-only and clear verification when bank or account number changes. Enforce one saved destination per driver, bank BIN and account number. Drivers may withdraw to any of their verified destinations regardless of beneficiary name. Admins do not approve destinations. Snapshot the verified destination on the withdrawal request.
- The planned minimum available wallet balance for new trip publication defaults to 50,000 VND and is configurable through system settings. Exclude pending withdrawals and apply the threshold at publication. Later balance or setting changes do not affect published trips. This setting is independent of the minimum withdrawal amount.
- Step 5 checks the server-owned wallet rule when the driver submits publication. The wallet gate uses the greater of the configured minimum and the estimated platform fee (sum for a selected recurring batch). On a wallet rejection, offer “Mở Ví” and push the wallet top-up screen over the current draft. “Quay lại đăng chuyến” restores the same draft and selected dates; the driver explicitly submits again and the server rechecks the balance. Publication does not hold or debit funds.
- Use payOS collection to create a unique VietQR payment request for each wallet top-up. Offer a bank app picker through Casso Deeplink with payOS checkout as fallback. On provider-confirmed receipt, record the full deposit, settle outstanding platform fees first, and credit the remainder to available balance. Show the estimated allocation before payment and the recorded allocation in wallet history.
- Keep the existing Wallet tab. Prioritize available balance, deposit and withdrawal actions, publication balance guidance, and the five latest transactions with access to full history. Show pending withdrawals and outstanding fees when nonzero and link to their details. Include outstanding fees in the suggested top-up for publication. Show transactions newest first with type, timestamp, signed amount and relevant status. Full history supports deposit, withdrawal and platform fee filters. Details show deposit allocation, fees linked to bookings, and withdrawal hold, masked destination and full bank transfer amount.

- Generate passenger receipt PDFs on demand through BullMQ. Use the PostgreSQL receipt record as durable work state, recover due records when queue work is lost, and reuse one private PDF per booking and document version. Enforce uniqueness on booking and document version. Show generation progress in the app and authorize booking ownership before issuing each short-lived download link.

- Use original RouteShare branding, icons and artwork in passenger receipt PDFs. Pair “Tiền mặt” with a cash icon, “Chuyển khoản” with a bank icon and “Ví RouteShare” with the app wallet icon. Order the sections as a header with vehicle and people artwork, total paid, passenger review when available, fare breakdown, recorded payment method, and the booking pickup and dropoff itinerary.

- Generate a new receipt PDF version on the next export after a passenger submits a review following the initial export. Include the recorded review and reuse the finalized fare and receipt data. Deduplicate concurrent exports of the same booking and document version.

- Round the platform fee receivable for wallet collection once per booking to the nearest 100 VND, with 50 VND rounded up. Persist the original fee and the rounded receivable. Apply collections and outstanding balances against the persisted receivable. Preserve the finalized passenger fare and recorded receipt amount.

- Passenger wallet history must distinguish booked fare from the change in available balance. Show the amount used from the hold and the recorded release as part of settlement. Driver history separates net wallet credits, cash receipts, and platform fees collected or outstanding. Use signed amounts for credits and deductions. Omit aggregate rows when the method breakdown fully accounts for them, and show a fully debited cash fee with its collection status on the same row.

- Use backend-provided amounts for fare estimates, finalized payables, confirmed receipts and wallet fees. Format monetary values in the frontend without rounding. Display recorded legacy amounts in booking history, details and receipt PDFs.
- Search cards show the estimated total for the selected seats. Booking review expands the fare breakdown with a chevron and uses a separate circled exclamation mark after the seat count for the estimate note. Round the displayed components to whole đồng and preserve the server total. Show selectable payment rows with the quoted wallet hold visible and explanatory copy collapsed. Use the wallet coin icon after hold and release amounts. Keep pickup/dropoff in the itinerary.
- Before fare finalization, passenger booking detail expands “Tổng tiền dự kiến” inline to show the saved cost share, platform fee, and any discount. Show an explicit unavailable state when the saved breakdown is absent. Finalized payment details retain their existing disclosure.
- New vehicle registration only offers types supported by an approved license. While a license is awaiting review, direct the driver to their profile. On revisiting a submitted license in the wizard, show its status instead of another submission form; explicit add, update and resubmission remain available.
- Regular and Assistant search results show only the estimated total. Booking review shows the cost share, platform fee and applicable discount when expanded, without a rounding row. Preserve the server-provided total without inventing missing components in older results.
- New publication drafts default to the server minimum sharing rate per km. Preserve manually entered and saved rates. Existing trips keep their saved rate when edited. Publication does not display a full-route fare total. Booking-specific amounts are shown once a passenger requests a seat. Passenger quote details distinguish the selected endpoints from the distance priced along the matched route and show the trip's saved fee percentage.

- RouteShare bears payOS payout service charges. Hold and transfer the full requested withdrawal amount. Track provider charges separately from driver wallet balances.

- In driver trip history, show “Sau phí nền tảng” as confirmed receipts minus the full platform fee due for those receipts. Show confirmed receipts, the fee due, amounts debited, and outstanding fees in the breakdown. Show passenger fares awaiting receipt separately. Wallet history lists each actual debit in posting order and offers a platform fee filter. Show the booking and trip references, fee base and rate, amount charged, and any outstanding amount in the debit detail. Link each debit to its booking in trip detail and link the booking back to its debit entries. Later debt collection adds its own linked wallet entry and leaves the trip proceeds after fees unchanged.

- Show the passenger payment amount on the driver receipt confirmation screen. After confirmation, show the actual posted platform fee debit in wallet and trip history.

- Place “Nhận cước qua VietQR” in the approved driver profile. The wallet contains the destination for withdrawing wallet funds. Show wallet opening requirements and a direct driver profile action before activation.

- Planned passenger wallet payments are optional and available for individual bookings, including on trips published from a recurring template, when the request and planned pickup fall on the same Vietnam calendar day. Enrollment-generated and other-date bookings keep the existing payment methods. Always show cash as the default in booking review and hide unavailable payment methods. Show the estimated fare and obtain consent for a hold equal to the booking's maximum fare assuming it bears the full shared cost of its booked interval, using saved rates, applicable fees, discounts and rounding. In booking review, show the selected payment method and available balance. Place the estimated fare and the immediate hold amount on separate labeled rows immediately above the booking action. Explain briefly that the fare is settled at alighting and any unused hold is released. In booking details, show the booking status alongside the held amount while awaiting driver approval. Keep amounts and actions readable on narrow screens and at larger text sizes. Preserve the existing default payment method and require passengers to explicitly select the RouteShare wallet per eligible booking. Use a consistent wallet icon and the Vietnamese label “Ví RouteShare” in the payment selector, passenger and driver trip history and receipts, and Admin payment views. Pair the icon with its text label. Display the persisted payment method and settlement state so a released hold with cash fallback appears as cash on the booking, while the original wallet hold and release remain visible where transaction history is shown. Reserve the consented maximum fare in the same transaction that creates the booking request, for both manual and automatic approval. At request creation, revalidate wallet eligibility, available balance, and the quoted booking scope. For a valid quote, hold exactly the consented maximum. Changes in occupancy may change the estimate but do not change that maximum. A changed booked interval or seat count requires fresh quote consent. If the original passage is no longer eligible, require a new search. If an unchanged valid quote produces a different maximum, reject request creation without a hold and record the discrepancy. A manual pending request has a wallet hold, while seat reservation still starts only at confirmation. Approval reuses the existing hold. If funds are insufficient, create neither a request nor a hold, show the shortfall, and allow the passenger to top up or change payment method before retrying. Settle the finalized fare at verified alighting and release the unused amount. Before verified boarding, the passenger may explicitly switch from wallet payment to an eligible existing method. Record the new method and release the hold together, and show the updated method to the driver. Lock the payment method after verified boarding. Before verified boarding, when a driver schedule change takes effect and a retained wallet booking moves to a planned pickup date different from its request date in Vietnam time, release the full hold and automatically switch the booking to cash in the same transaction. Notify the passenger of the driver schedule change, the old and new pickup times, the amount released, and the resulting cash payment method. Bookings canceled by trip replacement follow the cancellation flow. If the finalized fare exceeds the consented hold, record verified alighting and the finalized fare, release the entire hold without debiting the passenger wallet, and switch the payment to unpaid cash as a system fallback after boarding. Notify both parties of the release and cash amount due. Record the discrepancy for investigation. The driver confirms receipt only after actual collection. On successful wallet settlement, debit the finalized payable from the passenger hold, credit the net proceeds to the driver wallet, credit the applicable platform fee to the platform wallet, and release the unused hold to the passenger available balance in the same settlement. Do not collect the same platform fee again from the driver wallet. Persist driver-confirmed alighting, finalized fare, wallet ledger entries, payment result, notification inbox entries, and push outbox entries in one PostgreSQL transaction. Permit one successful wallet settlement per booking and return the committed result on identical retries. Roll back the entire transaction on failure and dispatch push after commit. The owner driver confirms alighting to trigger wallet settlement without an additional passenger arrival confirmation. In the existing driver dropoff confirmation, show the server-provided estimated net amount to be credited to the driver wallet. Show the actual credited amount after successful settlement. After the wallet credit commits, notify the driver of the amount credited and resulting available balance using persisted transaction values. Use the shared wallet icon for wallet notifications in the inbox. Run the initial wallet payment acceptance with project-owner-controlled passenger and driver accounts and isolated test balances. Test withdrawal accounting with a test provider or test double and never submit a real bank payout during acceptance. Notify passenger and driver wallet owners about successful top-ups, successful withdrawals, failed withdrawals with a confirmed hold release, and their own completed trip wallet settlements. Persist one inbox notification per recipient and transaction outcome. Include the transaction amount, resulting available balance, and an authorized detail link in the inbox, and keep amounts and balances out of push previews. Show booking holds and releases in wallet history and booking detail. Fold release details into the existing booking notification for rejection, expiry, cancellation, or schedule change where applicable. Preserve existing passenger consent for voluntary early dropoff. Show the wallet settlement outcome on the receipt and use the existing post-trip incident reporting flow in trip history. Release any remaining hold in the transaction that ends a booking without a fare due under the existing policy, including rejection, expiration, cancellation of a pending request, eligible pre-boarding cancellation, recorded passenger absence, and trip cancellation before pickup. Record the released amount and reason in wallet history. Expire overdue pending bookings through the existing lifecycle recovery and release their holds in the same transaction. Recheck the booking state and pickup deadline under lock, deduplicate release on retries, and keep confirmed or active holds tied to their booking lifecycle. Passengers may request withdrawal of their available wallet balance at any time through the wallet withdrawal flow. Amounts held for bookings or pending withdrawals are excluded from available balance. PostgreSQL is authoritative for wallet balances, booking holds, and ledger entries. Use one RouteShare user wallet and one available balance per account across passenger and driver roles. Reuse the existing driver wallet and its approved driver profile requirement for opening a wallet. A passenger uses that same wallet when their account already has a wallet eligible for payment. Show the wallet option for every eligible booking with a qualifying passenger wallet and receiving driver wallet. The trip must support finalized fare settlement. Keep wallet onboarding and verification entry points in the wallet screen. If approval of the passenger wallet owner's driver profile is revoked, block new booking holds. Existing holds remain tied to the booking and can settle or release under the established booking rules. Top-ups and net trip earnings are available for eligible booking payments or withdrawals. Preserve ledger transaction types and use the shared available balance for the existing driver publication eligibility check. Credit platform fees to a separate platform wallet. Lock affected wallet rows in a consistent order and recheck available funds in the transaction before any hold or withdrawal. Concurrent requests use the balance committed by the preceding transaction and report insufficient funds without creating a hold or withdrawal. Released booking holds become available for payment or withdrawal.

- Before handing off UI changes, review the rendered flow when available and iterate on hierarchy, readability, spacing, and action clarity. Check narrow widths and larger text. Report any visual checks still pending.

- Group related changes for each delivery phase on one feature branch per affected repository. Add focused commits to that branch and use one pull request into main for the phase.

- Filter vehicle classes and offered seats in SQL before the bounded search scan. Preserve ordered, radius- and time-qualified alternatives through interval capacity and priority checks. Schedule one pair per trip per round. Choose each trip's shortest fully measured combined Goong bike access, keeping geographic order for ties or unavailable routes.
- Rank trips by both-end proximity tier, absolute pickup-time deviation, then complete access distance before applying the admin result limit. Use geographic fallback after measured routes within the same tier and deviation. Mobile mirrors this order. Preserve confirmed endpoints, label straight-line fallback and estimate walking at 75 m/min; never deny booking based on estimated access time.

- A trip with intermediate rests uses published stops. Without rests, the driver chooses along-route pickup and dropoff (default) or endpoints only. Restore the last no-rest choice when the final draft rest is removed. Freeze policy on publication and keep approval mode independent.
- Apply the same policy to reusable templates and their generated trips. Published stops allow pickup at origin, both actions at intermediate rests and dropoff at destination. Endpoints only requires origin to destination. For along-route trips, passengers may adjust both suggested points on the saved route map after search. Never add stops or detours. Revalidate ordered positions, pickup deadline, interval capacity and schedule. Refresh ETAs and fare before confirmation. Both roles use the confirmed positions for navigation. Requested addresses remain separate.
- Preserve existing published policies, legacy along-route behavior and booked endpoints. Scheduled stop departure sets the pickup appointment and deadline. Scheduled arrival sets the dropoff estimate. Keep interval cost sharing unchanged.

- Each booking with verified boarding incurs the snapshotted pickup surcharge once, regardless of seats or shared pickup points. The server setting `booking_pickup_surcharge_vnd` defaults to 2,000 VND. Show it before confirmation and on the receipt, include it in wallet holds, and credit it in full to the driver. Admins configure the amount under pricing and fees. Driver booking views distinguish the estimated post-fee proceeds, finalized net after platform fees, and confirmed receipt status. Add it after the platform fee and trip discount. Do not charge bookings canceled before boarding or reported absent.

- Rest-stop picking suggests the nearest position on the confirmed routed baseline when the original pin is at least 30 m away and within the configured waypoint search distance. Show the original pin and the suggestion together. Drivers can adjust the pin or explicitly confirm the proposed point. The Backend revalidates the corridor and routes through the confirmed coordinate. A route projection cannot establish legal or safe stopping.
- Maps use rounded outlined routes (4–8 logical pixels plus casing), hide intermediate dots through zoom 11 and show amber 7–11 pixel dots with thin white borders above it. Show compact names from zoom 16. Tapping a stop on interactive route maps focuses it at zoom 17 or closer within camera limits and reveals its number and available details. Align only the display center within 10 m of the route, otherwise draw a dashed connector. Preserve saved coordinates.

- Use “điểm dừng” consistently for planned intermediate stops in Vietnamese UI and server messages. Preserve user-entered place names.

- Mobile trip publishing inserts each new intermediate stop on the nearest leg of the current polyline using local projection and one preview with whole-route caching while preserving existing stop order, IDs and departure choices. Manual reordering takes precedence. Show compact stop labels from zoom 16.
- Publication previews show prominent local times beside stop names, dates at day changes, departures only for waits and a shared illustrated vehicle card with one uncropped image in a full-height right panel blended into the pale green background. Use a type icon only when the photo is unavailable.

- Pickup access warnings are advisory. A new passenger booking must honor the submitted whole-VND estimate or require a fresh preview. Preserve exact retries and legacy clients. Compare road-based access duration from the selected origin with time left until planned pickup. Never infer arrival from straight-line distance. Widen search only on explicit action. Validate optional acceptedEstimatedTotalVnd inside the trip lock before wallet or booking writes, after replay checks. Final settlement remains independent.

- Recover uncertain passenger bookings by authenticated owner and client request UUID only. Never resubmit automatically. Refresh search results on focus or foreground after 60 seconds or a definitive availability rejection. Do not poll. The nullable myBookingIdByRequest query returns only an owned booking ID. Persist only UUIDs in protected per-account storage before native submission. A missing row is inconclusive. Offer manual recheck, explicit handoff or warned dismissal without cancelling the booking. Preserve pending IDs across restarts and account switches.

## Planned meeting choices and stop handling

- Group published-stop options by dated trip. Show one eligible pair per distinct suggested pickup with its interval seats, fare and door-to-door time. Expand up to N for a single trip and initially show one per group for multiple trips. Rank pairs within a trip by reachability, total access distance, overall duration and pickup time deviation. Allow editing both ends in results and booking review. Show N distinct suggestions per end including the current choice, with “Xem tất cả điểm hợp lệ” beyond N. Never silently replace a choice. Zero-wait intermediate stops require one verified driver action if empty. Otherwise process alighting before boarding and close after all obligations resolve without a separate departure tap. Positive waits retain arrival and departure. Admin controls meetingStopSuggestionLimit (integer 1–6, default 3) in system_settings under trip.search_meeting_stop_suggestion_limit. It limits initial suggestions per end only.

## Passenger search map

Focus one dated trip and ordered passage at a time. A row previews the map while Xem chặng opens booking for that pair. Keep the recommendation independent of focus. Show the saved driver route in grey, passenger segment in green and available access paths dashed. Reuse search paths and batch interval cuts by stored leg IDs and fractions. Load full geometry only for the focused trip, check its revision and retain markers when geometry is unavailable. No Directions fallback.

- Recurring templates and both history timelines show two intermediate stops initially, with independent expansion and both endpoints visible. Use saved timestamps and relative days for templates.

- Account lock (confirmed 27/12/2026): an account locked by an admin (`users.status = SUSPENDED`) opens only the lock notice, wallet withdrawal, support and notifications. It withdraws only to bank accounts already verified. While a lock is waiting ("Chờ khoá"), existing trips finish but no new trips, bookings or passengers are accepted.
