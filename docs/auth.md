## Auth (Mobile OTP)

### Flow
```mermaid
flowchart TD
  A[User enters phone number] --> B{Account exists?}
  B -- Yes --> C[POST /api/auth/request-otp (login)]
  C --> D[POST /api/auth/verify-otp]
  D --> E[Issue access & refresh tokens]
  B -- No --> F[POST /api/auth/request-otp (signup)]
  F --> G[POST /api/auth/verify-otp]
  G --> H[POST /api/auth/complete-signup with full_name/email(optional)]
  H --> E
```

### POST /api/auth/request-otp
Required: `phone_number`, `purpose` (login|signup)
Notes: OTP sent via WhatsApp Cloud API (set `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`). Rate-limited per phone.
```json
{ "phone_number": "+1234567890", "purpose": "login" }
```
Response: `{ "message": "OTP sent" }`

### POST /api/auth/verify-otp
Required: `phone_number`, `code`, `purpose`
```json
{ "phone_number": "+1234567890", "code": "123456", "purpose": "login" }
```
Responses:
- Login existing: `{ "user": { ... }, "access_token": "...", "refresh_token": "..." }`
- Signup verify: `{ "verified": true, "phone_number": "+1234567890" }`

### POST /api/auth/complete-signup
Required: `phone_number`, `full_name`
Optional: `email`, `role` (default patient)
```json
{ "phone_number": "+1234567890", "full_name": "John Doe", "email": "optional@example.com" }
```
Response:
```json
{ "user": { /* User */ }, "access_token": "...", "refresh_token": "..." }
```

### POST /api/auth/refresh-token
Required: `refresh_token`

Request
```json
{ "refresh_token": "..." }
```
Response
```json
{ "access_token": "...", "refresh_token": "..." }
```

### POST /api/auth/logout
Optional: `refresh_token`

Request
```json
{ "refresh_token": "..." }
```
Response
```json
{ "success": true }
```

### POST /api/auth/forgot-password
Required: `email`

### POST /api/auth/reset-password
Required: `reset_token`, `new_password`

