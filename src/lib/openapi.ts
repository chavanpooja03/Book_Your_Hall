export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Saptpadi Mangal Karyalay API",
    version: "1.0.0",
    description: "API for email authentication and hall booking requests. Use signup or resend verification to check email delivery through Resend.",
  },
  servers: [{ url: "/", description: "Current application" }],
  tags: [
    { name: "Authentication", description: "Email and password authentication with email verification" },
    { name: "Bookings", description: "Hall booking requests" },
  ],
  paths: {
    "/api/email/test": {
      post: {
        tags: ["Authentication"],
        summary: "Send a Resend test email",
        description: "Development only. Sends a fixed test message to the email address in the request. The endpoint is disabled in production. Sending to arbitrary real recipients requires a sender domain verified with Resend.",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/TestEmailRequest" } } },
        },
        responses: {
          "200": { description: "Resend accepted the test email request" },
          "404": { description: "Test endpoint is disabled outside development" },
          "503": { description: "Email provider configuration is missing or rejected" },
        },
      },
    },
    "/api/auth/signup": {
      post: {
        tags: ["Authentication"],
        summary: "Create an account and email a verification code",
        description: "Creates an inactive account, stores an OTP hash, and sends the six-digit code through Resend. Try with a new email address.",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/SignupRequest" } } },
        },
        responses: {
          "202": { description: "Account created; verification code accepted by the email provider" },
          "400": { $ref: "#/components/responses/BadRequest" },
          "409": { description: "An account with this email already exists" },
          "503": { description: "Database or email provider is unavailable or misconfigured" },
        },
      },
    },
    "/api/auth/resend-verification": {
      post: {
        tags: ["Authentication"],
        summary: "Resend an email verification code",
        description: "Sends a code for an unverified account. Limited to one send per minute and five sends per hour per account. Use this operation to check email delivery for an existing unverified account.",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/EmailRequest" } } },
        },
        responses: {
          "200": { description: "Generic response to avoid revealing whether the account exists" },
          "400": { $ref: "#/components/responses/BadRequest" },
          "429": { description: "Too many resend requests; wait before trying again" },
          "503": { description: "Database or email provider is unavailable or misconfigured" },
        },
      },
    },
    "/api/auth/verify-email": {
      post: {
        tags: ["Authentication"],
        summary: "Verify an email address using its OTP",
        description: "Accepts the six-digit code. Codes expire after five minutes; five incorrect attempts require a new code.",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/VerifyEmailRequest" } } },
        },
        responses: {
          "200": { description: "Email verified and a session cookie is set" },
          "400": { description: "Invalid or incorrect OTP" },
          "410": { description: "OTP expired or already used" },
          "429": { description: "Too many verification attempts" },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Sign in with email and password",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } } },
        },
        responses: {
          "200": { description: "Signed in; an HttpOnly session cookie is set" },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { description: "Email or password is incorrect" },
          "403": { description: "Email must be verified before signing in" },
        },
      },
    },
    "/api/bookings/availability": {
      get: {
        tags: ["Bookings"],
        summary: "Check a hall time slot",
        parameters: [
          { name: "hallId", in: "query", required: true, schema: { type: "string", pattern: "^[a-fA-F0-9]{24}$" } },
          { name: "eventDate", in: "query", required: true, schema: { type: "string", format: "date" }, example: "2026-12-15" },
          { name: "timeSlot", in: "query", required: true, schema: { $ref: "#/components/schemas/TimeSlot" } },
        ],
        responses: {
          "200": { description: "The requested hall slot is available", content: { "application/json": { schema: { type: "object", properties: { available: { type: "boolean", example: true } }, required: ["available"] } } } },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { description: "Hall does not exist or is inactive" },
          "409": { description: "The time slot overlaps a confirmed booking" },
          "503": { description: "Database is not configured" },
        },
      },
    },
    "/api/bookings": {
      post: {
        tags: ["Bookings"],
        summary: "Submit a booking request",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/BookingRequest" } } },
        },
        responses: {
          "201": { description: "Booking request created with pending status", content: { "application/json": { schema: { $ref: "#/components/schemas/BookingResponse" } } } },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { description: "Hall does not exist or is inactive" },
          "409": { description: "The time slot overlaps a confirmed booking" },
          "503": { description: "Database is not configured" },
        },
      },
      get: {
        tags: ["Bookings"],
        summary: "List booking requests",
        description: "Returns all booking requests. Owner authentication is not configured in this project yet.",
        responses: {
          "200": { description: "Booking requests", content: { "application/json": { schema: { type: "object", properties: { bookings: { type: "array", items: { $ref: "#/components/schemas/Booking" } } }, required: ["bookings"] } } } },
          "503": { description: "Database is not configured" },
        },
      },
    },
    "/api/bookings/{id}": {
      get: {
        tags: ["Bookings"],
        summary: "Get one booking request",
        description: "Owner authentication is not configured in this project yet.",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", pattern: "^[a-fA-F0-9]{24}$" } }],
        responses: {
          "200": { description: "Booking details", content: { "application/json": { schema: { $ref: "#/components/schemas/BookingResponse" } } } },
          "404": { description: "Booking not found" },
          "503": { description: "Database is not configured" },
        },
      },
    },
    "/api/bookings/{id}/status": {
      patch: {
        tags: ["Bookings"],
        summary: "Update booking status",
        description: "Owner authentication is not configured in this project yet. Overlapping confirmations are rejected by a database index.",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", pattern: "^[a-fA-F0-9]{24}$" } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", properties: { status: { $ref: "#/components/schemas/BookingStatus" } }, required: ["status"] } } },
        },
        responses: {
          "200": { description: "Updated booking", content: { "application/json": { schema: { $ref: "#/components/schemas/BookingResponse" } } } },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { description: "Booking or active hall not found" },
          "409": { description: "Another confirmed booking occupies an overlapping slot" },
          "503": { description: "Database is not configured" },
        },
      },
    },
  },
  components: {
    schemas: {
      SignupRequest: {
        type: "object",
        properties: {
          fullName: { type: "string", minLength: 2, maxLength: 120, example: "Aarav Patil" },
          email: { type: "string", format: "email", example: "aarav@example.com" },
          mobileNumber: { type: "string", maxLength: 32, example: "+91 98765 43210" },
          password: { type: "string", minLength: 8, maxLength: 72, example: "Use-a-test-password-123" },
        },
        required: ["fullName", "email", "password"],
      },
      TestEmailRequest: {
        type: "object",
        properties: { to: { type: "string", format: "email", example: "you@gmail.com" } },
        required: ["to"],
      },
      EmailRequest: {
        type: "object",
        properties: { email: { type: "string", format: "email", example: "aarav@example.com" } },
        required: ["email"],
      },
      VerifyEmailRequest: {
        type: "object",
        properties: {
          email: { type: "string", format: "email", example: "aarav@example.com" },
          otp: { type: "string", pattern: "^[0-9]{6}$", example: "123456" },
        },
        required: ["email", "otp"],
      },
      LoginRequest: {
        type: "object",
        properties: {
          email: { type: "string", format: "email", example: "aarav@example.com" },
          password: { type: "string", example: "Use-a-test-password-123" },
        },
        required: ["email", "password"],
      },
      TimeSlot: { type: "string", enum: ["full", "morning", "evening"] },
      BookingStatus: { type: "string", enum: ["pending", "contacted", "awaiting_payment", "confirmed", "rejected", "cancelled"] },
      BookingRequest: {
        type: "object",
        properties: {
          hallId: { type: "string", pattern: "^[a-fA-F0-9]{24}$", example: "507f1f77bcf86cd799439011" },
          eventDate: { type: "string", format: "date", example: "2026-12-15" },
          timeSlot: { $ref: "#/components/schemas/TimeSlot" },
          customerName: { type: "string", example: "Aarav Patil" },
          customerPhone: { type: "string", example: "+91 98765 43210" },
          customerEmail: { type: "string", format: "email", nullable: true },
          eventType: { type: "string", example: "Wedding" },
          guestCount: { type: "integer", minimum: 1, example: 350 },
          customerNotes: { type: "string", nullable: true, example: "Please arrange seating near the stage." },
        },
        required: ["hallId", "eventDate", "timeSlot", "customerName", "customerPhone", "eventType", "guestCount"],
      },
      Booking: {
        type: "object",
        properties: {
          _id: { type: "string" },
          customerId: { type: "string" },
          hallId: { type: "string" },
          customerName: { type: "string" },
          customerPhone: { type: "string" },
          eventDate: { type: "string", format: "date-time" },
          timeSlot: { $ref: "#/components/schemas/TimeSlot" },
          eventType: { type: "string" },
          guestCount: { type: "integer" },
          customerNotes: { type: "string", nullable: true },
          status: { $ref: "#/components/schemas/BookingStatus" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      BookingResponse: {
        type: "object",
        properties: { booking: { $ref: "#/components/schemas/Booking" } },
        required: ["booking"],
      },
      Error: {
        type: "object",
        properties: { error: { type: "string" } },
        required: ["error"],
      },
    },
    responses: {
      BadRequest: {
        description: "Invalid request or request body",
        content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
      },
    },
  },
} as const;
