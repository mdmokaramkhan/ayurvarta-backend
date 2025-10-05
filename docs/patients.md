## Patients

Auth required.

### GET /api/patients/me
Returns the current user's patient profile.

### PUT /api/patients/me
Optional: `doctor_id`, `weight_kg`, `height_cm`, `bmi`, `assessment_data`, `allergies`, `diseases`, `diet_preferences`, `location`

### GET /api/patients/:id
Admin/doctor access can fetch patient by id.



