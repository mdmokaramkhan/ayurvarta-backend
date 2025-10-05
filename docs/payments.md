## Payments

### POST /api/payments/create-intent
Required: `booking_id`, `amount`, `currency`

### POST /api/payments/confirm
Required: `payment_intent_id`, `booking_id`

### GET /api/payments/history
Query optional: `page`, `limit`

