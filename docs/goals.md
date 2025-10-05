## Goals

Auth required.

### POST /api/goals
Required: `title`, `category`
Optional: `target_value`, `target_unit`, `target_date`, `priority`, `is_recurring`, `recurrence_pattern`

### GET /api/goals
Query optional: `status`, `category`, `priority`, `page`, `limit`

### GET /api/goals/:id
Returns goal with `progress` and `reminders` arrays

### PUT /api/goals/:id
Partial update of goal fields

### DELETE /api/goals/:id

### POST /api/goals/:id/progress
Required: `recorded_value`, `recorded_date`
Optional: `notes`, `mood_rating`

### GET /api/goals/:id/progress
Query optional: `date_from`, `date_to`, `page`, `limit`

### PUT /api/goals/:id/progress/:progress_id

### DELETE /api/goals/:id/progress/:progress_id

### POST /api/goals/:id/reminders
Required: `reminder_time`
Optional: `days_of_week`, `message`

### GET /api/goals/:id/reminders

### PUT /api/goals/:id/reminders/:reminder_id

### DELETE /api/goals/:id/reminders/:reminder_id

### GET /api/goals/categories/list

### GET /api/goals/insights/:user_id

### GET /api/goals/leaderboard

