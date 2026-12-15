# Hall-Booking

## Email and password authentication

Authentication uses MongoDB through Mongoose. Set `MONGODB_URI` and `AUTH_SECRET` (a unique random value of at least 32 characters) in `.env.local` and in the deployment environment.

Signup sends a six-digit email verification code. The account remains unverified and cannot sign in until the code is accepted. Codes are stored as keyed hashes, expire after five minutes, allow up to five guesses, and are throttled to one send per minute and five sends per hour. Passwords are hashed with bcrypt; verified login issues a seven-day JWT in an HttpOnly, SameSite=Lax cookie. API responses never return password or OTP hashes.

Email delivery uses the Resend API. Set `RESEND_API_KEY` and `EMAIL_FROM`; verify the sender domain with Resend before using it for real recipients. Keep these values private in `.env.local` and deployment settings.

### Authentication endpoints

- `POST /api/auth/signup` accepts `fullName`, `email`, `password`, and optional `mobileNumber`.
- `POST /api/auth/login` accepts `email` and `password`.
- `POST /api/auth/verify-email` accepts `email` and the six-digit `otp`.
- `POST /api/auth/resend-verification` accepts `email` and is rate limited.
- `POST /api/email/test` sends a fixed test email to `EMAIL_TEST_TO`; it is available only in development.
- `POST /api/auth/logout` clears the session cookie.
- `GET /api/auth/me` is protected and returns the current user.

Use `requireUser(request)` from `src/lib/auth.ts` in a route handler to protect additional endpoints. It accepts the session cookie or an `Authorization: Bearer <token>` header.
