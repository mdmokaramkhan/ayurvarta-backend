## Bookings

Auth required.

### POST /api/bookings
Required: `doctor_id`, `consultation_type`, `scheduled_date`, `scheduled_time`
Optional: `patient_notes`
```json
{ "doctor_id": "uuid", "consultation_type": "video", "scheduled_date": "2025-09-27", "scheduled_time": "10:30:00", "patient_notes": "..." }
```

### GET /api/bookings
Query optional: `status`, `date_from`, `date_to`, `page`, `limit`

### GET /api/bookings/:id

### PUT /api/bookings/:id
Optional: `scheduled_date`, `scheduled_time`, `patient_notes`

### DELETE /api/bookings/:id

