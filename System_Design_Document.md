# System Design Document
## RadhaKrishnan Mangal Karyalay – Hall Booking Website

**Version:** 1.0  
**Date:** 30 October 2026  
**Status:** Initial Development Design

---

# 1. Introduction

## 1.1 Purpose

The purpose of this document is to define the technical architecture and system design of the RadhaKrishnan Mangal Karyalay Hall Booking Website.

The application will provide an online platform where customers can explore the hall, check availability, submit booking requests, and track their bookings.

The hall owner will have an administrative interface to review booking requests, manage availability, record payments, confirm bookings, and manage cancellations.

This document describes how the application will be structured, how its components will communicate, and how the major business workflows will be implemented.

## 1.2 Project Scope

The initial release will focus exclusively on hall booking.

### Customer features
- View hall information, facilities, photos, and contact details.
- Register and verify an email address.
- Log in and manage their account.
- Check hall availability for selected dates and times.
- Submit booking requests.
- View booking status and payment information.
- Request booking cancellation.
- View and download booking receipts.

### Owner features
- Secure owner login.
- View and manage booking requests.
- Accept or reject booking requests.
- Automatically calculate the applicable booking price.
- Temporarily reserve the hall after accepting a booking request.
- Record and verify advance and balance payments manually.
- Confirm bookings after verifying the required advance.
- Manage unavailable periods.
- Review cancellation requests.
- View booking and payment summaries.
- Generate and send receipts.

### Out of scope for the initial release
- Catering and decoration services.
- Additional wedding services.
- Online payment gateway integration.
- Automatic UPI payment verification.
- Automatic booking confirmation.
- Multiple hall management.
- Public owner registration.

---

# 2. Technology Stack

The application will use a modern web technology stack with a modular monolith architecture.

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js | Web application and page rendering |
| UI Library | React | Reusable UI components |
| Language | TypeScript | Type safety |
| Backend | Next.js Route Handlers | REST API and business logic |
| Runtime | Node.js | Server-side execution |
| Database | MongoDB Atlas | Application data storage |
| File Storage | Amazon S3 | Receipt PDFs and uploaded files |
| Authentication | Secure session-based authentication | User authentication and authorization |
| Email | Transactional email provider | Verification emails and notifications |
| Hosting | Vercel | Application deployment |
| Version Control | Git and GitHub | Source code management |

### 2.1 Architectural Approach

The application will follow a **Modular Monolith Architecture**.

The frontend and backend will initially be maintained in a single Next.js application.

Different business responsibilities will be separated into logical modules, such as:

- Authentication
- Users
- Hall Information
- Availability
- Bookings
- Pricing
- Reservations
- Payments
- Receipts
- Notifications
- Administration

Each module will have a clearly defined responsibility.

This approach provides a simple development and deployment process while keeping the code organized and maintainable.

Microservices are not required for the initial application.

---

# 3. High-Level System Architecture

## 3.1 Architecture Overview

The application will follow a layered architecture.

The major layers are:

1. Presentation Layer
2. Application/API Layer
3. Business Logic Layer
4. Data Access Layer
5. External Services Layer

### Architecture Diagram

```mermaid
flowchart TD
    C[Customer]
    O[Hall Owner]

    C --> WEB
    O --> WEB

    subgraph APP["Next.js Application"]
        WEB[Presentation Layer - React]
        API[API Layer - Route Handlers]
        BL[Business Logic Layer]
        DAL[Data Access Layer]

        WEB --> API
        API --> BL
        BL --> DAL
    end

    DAL --> DB[(MongoDB Atlas)]

    BL --> S3[Amazon S3]
    BL --> EMAIL[Email Provider]

    APP --> HOST[Vercel Hosting]
```

## 3.2 Presentation Layer

The presentation layer is responsible for the user interface.

It will provide two primary experiences:

**Public and Customer Interface**
- Home page
- Hall details
- Gallery
- Availability search
- Registration and login
- Customer dashboard
- Booking details
- Payment and receipt information

**Owner Interface**
- Owner dashboard
- Booking management
- Booking request details
- Payment management
- Blocked-period management
- Cancellation management
- Reports and summaries

React components will be reusable wherever possible.

## 3.3 API Layer

The API layer will be implemented using Next.js Route Handlers.

Its responsibilities include:

- Receiving HTTP requests.
- Validating incoming request data.
- Authenticating users.
- Checking authorization.
- Calling appropriate business services.
- Returning standardized API responses.

The API layer should not contain complex business logic.

## 3.4 Business Logic Layer

The business logic layer contains the main application rules.

Examples:

- Booking request validation.
- Availability verification.
- Booking price calculation.
- Temporary reservation creation.
- Slot conflict prevention.
- Advance payment validation.
- Booking confirmation.
- Cancellation approval.
- Receipt generation.

Keeping business rules separate from the API layer makes the application easier to maintain and test.

## 3.5 Data Access Layer

The data access layer communicates with MongoDB Atlas.

It will be responsible for:

- Reading application data.
- Creating and updating records.
- Managing database transactions.
- Executing availability and booking queries.
- Maintaining consistency between related collections.

Database access should be centralized rather than duplicated across API endpoints.

---

# 4. Application Modules

The application will be divided into the following logical modules.

## 4.1 Authentication Module

Responsible for user registration, login, logout, and authentication.

Main responsibilities:
- Customer registration.
- Password hashing.
- Email verification.
- Login and logout.
- Session management.
- Role-based authorization.
- Owner access protection.

There will be two application roles:

- CUSTOMER
- OWNER

Owner accounts will be created privately. Public owner registration will not be available.

Only verified customers should be permitted to submit booking requests.

## 4.2 Hall Information Module

Responsible for displaying the hall's public information.

It will contain:
- Hall name and description.
- Facilities and amenities.
- Hall capacity.
- Images and gallery.
- Contact information.
- Location and map information.
- Starting price information.

Hall images will initially be configured during development and stored in Amazon S3.

Dynamic gallery management is not part of the initial release.

## 4.3 Availability Module

Responsible for determining whether the hall is available for a requested date and time.

Customers can select:
- Booking date.
- Start time.
- End time.

The application will support flexible booking durations.

Time selection will use 15-minute increments.

The system will use the Asia/Kolkata timezone for displaying and interpreting booking times.

The backend will convert and store timestamps consistently in UTC.

Availability must consider:

- Confirmed bookings.
- Active temporary reservations.
- Owner-blocked periods.

Pending booking requests will not reserve the hall.

The availability check will be performed again during owner approval because availability may change after the customer initially checks it.

## 4.4 Booking Module

Responsible for the complete booking lifecycle.

Its responsibilities include:

- Creating booking requests.
- Validating customer and event information.
- Managing booking statuses.
- Owner approval and rejection.
- Coordinating reservations.
- Managing booking confirmation.
- Handling cancellation requests.
- Maintaining booking history.

The booking module will coordinate with the availability, pricing, reservation, payment, and notification modules.

## 4.5 Pricing Module

Responsible for calculating the booking amount.

The initial pricing rules are:

| Booking duration | Total amount | Required advance |
|---|---:|---:|
| Up to and including 6 hours | ₹60,000 | ₹30,000 |
| More than 6 hours | ₹1,00,000 | ₹50,000 |

The advance amount is 50% of the total booking price.

The system will calculate the duration using the requested start and end timestamps.

The calculated amount will be stored as a pricing snapshot with the booking so that future pricing changes do not modify an already approved booking.

## 4.6 Reservation Module

Responsible for temporarily reserving the hall after owner approval.

When the owner accepts a booking request:

1. The system checks availability again.
2. It verifies that all requested time slots are available.
3. It creates a temporary reservation.
4. It creates the associated slot locks.
5. It sets the payment deadline to 24 hours after approval.
6. It updates the booking status.

The reservation will remain active until:
- The booking is confirmed.
- The reservation expires and can safely be released.
- The owner explicitly rejects or cancels the reservation according to the permitted workflow.

The reservation module is critical for preventing overlapping bookings.

## 4.7 Payment Module

The initial release will use manual payment recording.

Customers will pay the owner through an agreed offline method, such as cash, UPI, or bank transfer.

The application will not automatically verify payments.

The owner will be responsible for:

- Recording advance payments.
- Recording balance payments.
- Verifying that money has actually been received.
- Entering the payment method.
- Entering transaction references where applicable.
- Maintaining payment history.

The system will calculate the outstanding balance automatically.

A booking must not be confirmed until the required advance has been received and manually verified by the owner.

## 4.8 Receipt Module

Responsible for generating and managing payment receipts.

After the owner verifies and records the required advance and confirms the booking, the application will generate a receipt.

Receipt functionality:
- Generate PDF receipts.
- Assign unique receipt numbers.
- Store receipt files in Amazon S3.
- Allow customers to download receipts.
- Send receipts through email.

The receipt will contain the relevant booking information and payment details.

## 4.9 Notification Module

Responsible for sending important application notifications.

Initial notifications include:

| Event | Recipient |
|---|---|
| Registration | Customer |
| Email verification | Customer |
| Booking request submitted | Owner |
| Booking accepted | Customer |
| Booking rejected | Customer |
| Advance payment deadline reminder | Customer |
| Booking confirmed | Customer |
| Receipt generated | Customer |
| Cancellation decision | Customer |

Email delivery should be handled through a dedicated notification service.

Notification failures should be logged and should not silently change booking or payment states.

## 4.10 Administration Module

The owner dashboard will provide a consolidated view of hall operations.

It will include:

- Total booking requests.
- Pending booking requests.
- Confirmed bookings.
- Upcoming bookings.
- Received payments.
- Outstanding balances.
- Booking calendar.
- Blocked periods.
- Cancellation requests.

The owner will have access to booking and payment management operations.

---

# 5. Booking Workflow

The booking workflow is the most important part of the application.

It will follow a request-and-owner-approval model.

## 5.1 Complete Booking Flow

```mermaid
flowchart TD
    A[Customer Registers and Verifies Email]
    B[Customer Logs In]
    C[Checks Hall Availability]
    D[Submits Booking Request]
    E[Owner Reviews Request]
    F{Owner Decision}
    G[Reject Request]
    H[Recheck Availability]
    I{Available?}
    J[Reject Due to Slot Conflict]
    K[Create Temporary Reservation]
    L[Set 24-Hour Advance Deadline]
    M[Customer Pays Advance]
    N[Owner Records and Verifies Payment]
    O{Required Advance Received?}
    P[Booking Confirmed]
    Q[Generate and Email Receipt]
    R[Reservation Expiry and Safe Release]

    A --> B --> C --> D --> E --> F
    F -->|Reject| G
    F -->|Accept| H
    H --> I
    I -->|No| J
    I -->|Yes| K
    K --> L --> M --> N --> O
    O -->|Yes| P --> Q
    O -->|No| R
```

## 5.2 Customer Booking Request

The customer logs in and selects the required date and time.

The system performs an initial availability check.

If the requested interval is available, the customer can submit a booking request.

The booking is created with:

`PENDING_APPROVAL`

At this stage:
- The hall is not reserved.
- No slot locks are created.
- Other customers may request the same interval.
- The owner must review the request.

This prevents unapproved requests from blocking hall availability.

## 5.3 Owner Reviews the Request

The owner reviews the booking details.

The owner can:

- Accept the request.
- Reject the request.

When accepting, the backend performs another availability check.

This check is essential because another booking or blocked period may have been created after the original availability check.

If the requested interval is no longer available, approval must fail without creating a partial reservation.

## 5.4 Temporary Reservation

If the interval is available:

1. The system calculates the booking price.
2. It creates a reservation.
3. It locks all required 15-minute slots.
4. It updates the booking status to `APPROVED_AWAITING_ADVANCE`.
5. It sets the payment deadline to 24 hours after approval.
6. It notifies the customer.

The customer must pay the required advance within the deadline.

## 5.5 Manual Advance Payment

The customer pays the owner through an agreed payment method.

The owner checks the actual payment and records it in the application.

The system validates the payment amount and reservation state.

The owner must not mark a payment as received before verifying the actual funds.

## 5.6 Booking Confirmation

After the required advance has been received and verified:

1. The owner initiates booking confirmation.
2. The backend verifies the recorded advance amount.
3. The backend checks the reservation state.
4. The reservation is converted into a confirmed slot reservation.
5. The booking status changes to `CONFIRMED`.
6. The payment status is updated.
7. The receipt is generated and sent to the customer.

Only the owner can explicitly confirm a booking.

## 5.7 Reservation Expiry

If the required advance is not received within 24 hours:

- The reservation becomes eligible for expiry.
- The system checks its current state.
- The reservation is marked expired when appropriate.
- Associated slot locks are released safely.
- The booking status changes to `EXPIRED`.
- The customer is notified.

Important: an unresolved payment must not result in blindly releasing the hall. If the customer claims to have paid, the owner must first investigate and resolve the payment before the reservation is released.

A late payment must never create an overlapping confirmed booking.

---

# 6. Booking Status Management

The booking lifecycle will use clearly defined statuses.

| Status | Description |
|---|---|
| PENDING_APPROVAL | Customer has submitted a request |
| APPROVED_AWAITING_ADVANCE | Owner accepted and temporary reservation created |
| CONFIRMED | Owner verified advance and confirmed booking |
| REJECTED | Owner rejected the request |
| EXPIRED | Advance deadline passed and reservation safely expired |
| CANCELLED | Booking was cancelled through the permitted process |
| COMPLETED | Booking period has finished |

Payment status will be maintained separately from booking status.

Possible payment states include:

- PENDING
- PARTIALLY_PAID
- PAID
- REFUND_PENDING
- PARTIALLY_REFUNDED
- REFUNDED

The booking and payment statuses must not be treated as interchangeable.

All state transitions must be validated by backend business rules.

---

# 7. Availability and Overlap Prevention

Preventing overlapping bookings is a critical system requirement.

The application will use 15-minute slot locking.

## 7.1 Slot Generation

Every requested interval will be divided into 15-minute slots.

For example:

Requested booking:

- Start: 10:00 AM
- End: 1:00 PM

Generated slots:

- 10:00–10:15
- 10:15–10:30
- 10:30–10:45
- ...
- 12:45–1:00

The booking interval follows:

`[startAt, endAt)`

The end time is exclusive.

## 7.2 Slot Locking

A unique database constraint on the slot start time will ensure that the same hall slot cannot be reserved by two different active reservations.

When a reservation is created, the application must acquire all required slot locks atomically.

If even one slot is unavailable, the complete reservation operation must fail.

Partial reservations are not allowed.

## 7.3 Database Transactions

MongoDB transactions will be used for operations that modify multiple related records.

Important transactional operations include:

- Accepting a booking and creating its reservation.
- Acquiring all requested slot locks.
- Recording a verified advance and confirming a booking.
- Releasing expired reservation locks.
- Creating or cancelling owner-blocked periods.

The deployment must use a MongoDB Atlas configuration that supports transactions.

## 7.4 Owner-Blocked Periods

The owner can mark specific periods as unavailable.

Blocked periods will use the same slot-locking mechanism.

A blocked period cannot overlap an existing confirmed booking or active reservation.

---

# 8. Database Architecture

MongoDB Atlas will be the primary application database.

The application will use the collections defined in the Database Design Document.

Main collections:

| Collection | Responsibility |
|---|---|
| users | Customer and owner accounts |
| bookings | Booking requests and booking lifecycle |
| reservations | Temporary and confirmed reservations |
| slotLocks | Prevent overlapping bookings |
| payments | Advance and balance payment records |
| blockedPeriods | Owner-defined unavailable periods |
| settings | Application and pricing configuration |
| cancellationRequests | Customer cancellation requests |
| receipts | Generated payment receipts |
| auditLogs | Important application activity history |

### Data Management Principles

- Store money as integer paise.
- Store timestamps in UTC.
- Use Asia/Kolkata for local display and booking interpretation.
- Maintain a pricing snapshot for each approved booking.
- Maintain payment history instead of overwriting previous payments.
- Record important owner actions in audit logs.
- Use unique indexes for critical identifiers and slot locks.

Detailed field definitions and index specifications are maintained in the Database Design Document.

---

# 9. API Architecture

The backend will expose REST APIs through Next.js Route Handlers.

The API base path will be:

`/api/v1`

The APIs will be grouped by business responsibility.

| API Group | Responsibility |
|---|---|
| Authentication | Registration, login, logout, email verification |
| Public | Hall information and availability |
| Bookings | Customer booking requests and booking details |
| Admin Bookings | Owner booking management |
| Payments | Manual payment recording and payment history |
| Reservations | Internal reservation lifecycle operations |
| Blocked Periods | Owner availability management |
| Cancellations | Cancellation requests and decisions |
| Receipts | Receipt generation and downloads |
| Dashboard | Customer and owner summaries |
| Settings | Application configuration |

The API Design Document contains the detailed endpoint definitions, request payloads, response formats, and error codes.

API endpoints must validate permissions and business rules before performing any operation.

---

# 10. Authentication and Security

Security will be implemented at both the frontend and backend levels.

## 10.1 Authentication

The application will support email and password authentication.

Passwords must be stored using a secure password-hashing algorithm, never in plain text.

Customers must verify their email addresses before submitting booking requests.

## 10.2 Authorization

Role-based authorization will be implemented.

CUSTOMER:
- Access their own profile.
- Submit booking requests.
- View their own bookings.
- Request cancellations.
- View their own receipts.

OWNER:
- View all booking requests.
- Accept or reject requests.
- Manage reservations.
- Record payments.
- Confirm bookings.
- Manage blocked periods.
- Review cancellation requests.
- View administrative summaries.

Backend authorization is mandatory. Hiding a button in the frontend is not sufficient security.

## 10.3 Session Security

The application will use secure session management.

Security controls should include:

- HttpOnly cookies.
- Secure cookies in production.
- Appropriate SameSite settings.
- Session expiration.
- Session invalidation on logout.
- Protection against CSRF where applicable.
- Rate limiting for authentication endpoints.

## 10.4 Input Validation

All incoming API data must be validated on the server.

Important validations include:

- Valid booking dates and times.
- Start time earlier than end time.
- 15-minute time alignment.
- Valid customer information.
- Valid payment amounts.
- Valid status transitions.
- Owner-only administrative operations.

## 10.5 Additional Security

- Keep secrets in environment variables.
- Never expose database credentials to the browser.
- Restrict S3 access.
- Validate uploaded file types and sizes.
- Use HTTPS in production.
- Maintain application audit logs.
- Avoid exposing sensitive payment and user information.

---

# 11. External Integrations

## 11.1 MongoDB Atlas

Used for persistent application data.

The application will connect through a server-side database connection.

Database credentials will be stored in environment variables.

## 11.2 Amazon S3

Used for storing:

- Hall gallery images.
- Generated PDF receipts.
- Other permitted application files.

Private receipt files should be accessed through authorized backend operations or short-lived signed URLs.

## 11.3 Email Provider

Used for:

- Email verification.
- Booking notifications.
- Payment deadline reminders.
- Booking confirmation.
- Receipt delivery.
- Cancellation updates.

The email provider will be accessed through a dedicated notification service.

## 11.4 Payment Processing

No automated payment gateway will be integrated in the initial release.

The application will support manually recorded payments only.

Razorpay and automated UPI verification are outside the initial scope.

---

# 12. Deployment Architecture

The application will be deployed using Vercel.

MongoDB Atlas will provide managed database hosting.

Amazon S3 will provide file storage.

The email provider will handle transactional email delivery.

### Deployment Diagram

```mermaid
flowchart TD
    USER[Customer / Owner]
    CDN[Vercel Edge Network]
    APP[Next.js Application]
    DB[(MongoDB Atlas)]
    S3[Amazon S3]
    MAIL[Email Provider]

    USER --> CDN
    CDN --> APP
    APP --> DB
    APP --> S3
    APP --> MAIL
```

## 12.1 Environments

The development process should maintain separate environments.

**Development**
- Local Next.js application.
- Development database.
- Development S3 configuration.
- Test email configuration.

**Production**
- Vercel production deployment.
- Production MongoDB Atlas database.
- Production S3 storage.
- Production email configuration.

Development and production credentials must remain separate.

## 12.2 Environment Variables

Configuration and secrets will be managed through environment variables.

Examples:

- `MONGODB_URI`
- `AUTH_SECRET`
- `APP_URL`
- `AWS_REGION`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_S3_BUCKET`
- `EMAIL_PROVIDER_API_KEY`
- `EMAIL_FROM_ADDRESS`

Actual secret values must never be committed to GitHub.

An `.env.example` file can contain placeholder values for developers.

---

# 13. Error Handling and Reliability

The application must handle failures without corrupting booking or payment data.

Important scenarios include:

- Database connection failure.
- Booking slot conflict.
- Reservation creation failure.
- Payment recording failure.
- Email delivery failure.
- Receipt generation failure.
- S3 upload failure.
- Expiration job failure.

### Reliability Principles

1. Use transactions for multi-record booking operations.
2. Validate booking states before updating them.
3. Use idempotent operations where appropriate.
4. Never partially acquire slot locks.
5. Never release a reservation without checking its current state and payment resolution.
6. Keep audit records of important owner operations.
7. Log application errors with sufficient diagnostic information.
8. Retry safe background operations where appropriate.

Email or receipt delivery failure must not silently reverse an otherwise valid booking confirmation.

The application should retain enough information to retry failed notifications or receipt delivery.

---

# 14. Background Processing

Some operations should run independently of customer requests.

Examples:

- Checking reservations whose payment deadline has passed.
- Safely expiring eligible reservations.
- Sending payment deadline reminders.
- Retrying failed email notifications.
- Retrying receipt delivery where appropriate.

A scheduled background execution mechanism compatible with the deployment platform will be used.

Reservation expiration must always verify the reservation state before releasing any slot locks.

Database TTL deletion must not be used as the authority for deciding whether a hall slot is available.

---

# 15. Performance and Scalability

The initial application is designed for a single hall and a small-to-medium number of users.

The architecture should prioritize simplicity and correctness.

Performance considerations:

- Use appropriate MongoDB indexes.
- Avoid unnecessary database queries.
- Reuse database connections.
- Optimize hall gallery images.
- Use efficient availability queries.
- Paginate administrative booking lists.
- Keep API responses small.
- Avoid unnecessary client-side JavaScript.
- Use caching only for suitable public information.

Booking availability and reservation operations must always use current authoritative database state rather than relying on stale cached availability results.

The modular monolith structure will allow future expansion without introducing microservices prematurely.

---

# 16. Testing Strategy

Testing will be performed at different levels.

## 16.1 Unit Testing

Test individual business rules:

- Booking duration calculation.
- Pricing calculation.
- Advance calculation.
- Time-slot generation.
- Booking status transitions.
- Payment balance calculation.
- Cancellation eligibility.

## 16.2 Integration Testing

Test interactions between modules:

- Registration and email verification.
- Booking request creation.
- Owner approval and reservation creation.
- Payment recording and booking confirmation.
- Receipt generation.
- Email delivery.
- Reservation expiration.

## 16.3 Concurrency Testing

This is especially important for the booking application.

Test scenarios:

- Two customers request the same interval.
- Two owner approval operations happen simultaneously.
- One customer requests a period overlapping an active reservation.
- An owner blocks a period during a booking request.
- An expired reservation is processed while another operation is running.

The system must never allow overlapping confirmed bookings.

## 16.4 Security Testing

Test:

- Customer access to another customer's booking.
- Customer attempts to access owner APIs.
- Unauthorized booking confirmation.
- Invalid session access.
- Invalid input payloads.
- Authentication rate limits.
- Unauthorized receipt downloads.

---

# 17. Development Phases

Development will be performed incrementally.

| Phase | Scope |
|---|---|
| Phase 1 | Project initialization, scaffold, basic layout, shared components |
| Phase 2 | MongoDB connection and application foundation |
| Phase 3 | Authentication and email verification |
| Phase 4 | Public hall information and availability search |
| Phase 5 | Customer booking request functionality |
| Phase 6 | Owner booking management and approval |
| Phase 7 | Reservation and slot-locking mechanism |
| Phase 8 | Manual payment recording and booking confirmation |
| Phase 9 | Receipt generation and email notifications |
| Phase 10 | Cancellation management and owner dashboard |
| Phase 11 | Testing, security review, and deployment |

Each phase should be completed and tested before moving to the next phase.

---

# 18. Important Architectural Decisions

The following decisions form the foundation of the initial system:

1. Use a modular monolith instead of microservices.
2. Use Next.js for both frontend and backend.
3. Use MongoDB Atlas as the primary database.
4. Use Amazon S3 for file storage.
5. Use Vercel for hosting.
6. Support CUSTOMER and OWNER roles.
7. Require email verification before booking requests.
8. Use flexible booking start and end times.
9. Use 15-minute time-slot granularity.
10. Do not reserve slots for pending booking requests.
11. Recheck availability during owner approval.
12. Create a temporary reservation for 24 hours after owner approval.
13. Require manual owner verification of advance payments.
14. Allow only the owner to explicitly confirm a booking.
15. Prevent overlapping bookings using atomic slot locking and database constraints.
16. Maintain payment history and booking audit records.
17. Generate PDF receipts and send them through email.
18. Do not integrate automatic payment gateway verification in the initial release.

---

# 19. Conclusion

The RadhaKrishnan Mangal Karyalay Hall Booking Website will be developed as a modular monolithic web application using Next.js, React, TypeScript, Node.js, and MongoDB Atlas.

The system architecture separates presentation, API handling, business logic, and database access to maintain clean responsibilities.

The most critical technical requirement is reliable booking availability and overlap prevention.

The combination of owner approval, temporary reservations, atomic slot locking, manual payment verification, and explicit booking confirmation will ensure that the application maintains control over hall availability and booking correctness.

The architecture is intentionally simple for the initial release while providing a foundation for future enhancements.