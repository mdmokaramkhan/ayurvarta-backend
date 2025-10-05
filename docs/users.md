## Users

Auth required.

### GET /api/users/profile
Response
```json
{ "id": "uuid", "email": "...", "full_name": "...", "phone_number": "...", "role": "patient" }
```

### PUT /api/users/profile
Optional: `full_name`, `phone_number`, `date_of_birth`, `gender`
```json
{ "full_name": "John Doe", "phone_number": "+1234567890", "date_of_birth": "1990-01-01", "gender": "male" }
```

### POST /api/users/upload-avatar
Multipart form-data: `file`

