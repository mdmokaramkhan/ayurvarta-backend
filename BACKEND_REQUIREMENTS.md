# Ayurvarta Backend Requirements

## Overview
This document outlines the complete backend infrastructure requirements for the Ayurvarta consultation booking and video calling system. The frontend Flutter app currently uses local storage but needs to be migrated to a full backend solution.

## Database Schema

### 1. Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20),
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    profile_image_url TEXT,
    role ENUM('patient', 'doctor', 'admin') DEFAULT 'patient',
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 2. Doctors Table
```sql
CREATE TABLE doctors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    specialization VARCHAR(255) NOT NULL,
    qualification TEXT,
    experience_years INTEGER,
    license_number VARCHAR(100) UNIQUE,
    consultation_fee DECIMAL(10,2),
    rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INTEGER DEFAULT 0,
    bio TEXT,
    is_available BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    clinic_address TEXT,
    working_hours JSONB, -- Store working schedule as JSON
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 3. Consultation Bookings Table
```sql
CREATE TABLE consultation_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES users(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES doctors(id) ON DELETE CASCADE,
    consultation_type ENUM('video', 'audio', 'chat') NOT NULL,
    scheduled_date DATE NOT NULL,
    scheduled_time TIME NOT NULL,
    duration_minutes INTEGER DEFAULT 30,
    status ENUM('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show') DEFAULT 'scheduled',
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    patient_notes TEXT,
    doctor_notes TEXT,
    prescription TEXT,
    consultation_fee DECIMAL(10,2),
    payment_status ENUM('pending', 'paid', 'refunded') DEFAULT 'pending',
    video_room_id VARCHAR(255), -- For Agora or similar service
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 4. Doctor Availability Table
```sql
CREATE TABLE doctor_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id UUID REFERENCES doctors(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL, -- 0=Sunday, 1=Monday, etc.
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5. Time Slots Table
```sql
CREATE TABLE time_slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id UUID REFERENCES doctors(id) ON DELETE CASCADE,
    slot_date DATE NOT NULL,
    slot_time TIME NOT NULL,
    is_booked BOOLEAN DEFAULT FALSE,
    booking_id UUID REFERENCES consultation_bookings(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 6. Reviews Table
```sql
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES consultation_bookings(id) ON DELETE CASCADE,
    patient_id UUID REFERENCES users(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES doctors(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 7. Notifications Table
```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('booking', 'reminder', 'cancellation', 'general') NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    related_booking_id UUID REFERENCES consultation_bookings(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 8. Payments Table
```sql
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES consultation_bookings(id) ON DELETE CASCADE,
    patient_id UUID REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method ENUM('card', 'wallet', 'upi', 'bank_transfer'),
    payment_gateway_id VARCHAR(255), -- Stripe, Razorpay, etc.
    transaction_id VARCHAR(255) UNIQUE,
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 9. Health Goals Table
```sql
CREATE TABLE health_goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category ENUM('weight_management', 'fitness', 'nutrition', 'mental_health', 'sleep', 'medication', 'lifestyle', 'custom') NOT NULL,
    target_value DECIMAL(10,2), -- For measurable goals (weight, steps, etc.)
    target_unit VARCHAR(50), -- kg, steps, hours, etc.
    current_value DECIMAL(10,2) DEFAULT 0,
    target_date DATE,
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    status ENUM('active', 'paused', 'completed', 'cancelled') DEFAULT 'active',
    is_recurring BOOLEAN DEFAULT FALSE,
    recurrence_pattern ENUM('daily', 'weekly', 'monthly') DEFAULT 'daily',
    created_by_doctor UUID REFERENCES doctors(id) ON DELETE SET NULL, -- If goal was prescribed by doctor
    related_booking_id UUID REFERENCES consultation_bookings(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 10. Goal Progress Table
```sql
CREATE TABLE goal_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id UUID REFERENCES health_goals(id) ON DELETE CASCADE,
    recorded_value DECIMAL(10,2) NOT NULL,
    notes TEXT,
    recorded_date DATE NOT NULL,
    mood_rating INTEGER CHECK (mood_rating >= 1 AND mood_rating <= 5), -- Optional mood tracking
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 11. Goal Reminders Table
```sql
CREATE TABLE goal_reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id UUID REFERENCES health_goals(id) ON DELETE CASCADE,
    reminder_time TIME NOT NULL,
    days_of_week INTEGER[], -- Array of days: [0,1,2,3,4,5,6] for Sun-Sat
    is_active BOOLEAN DEFAULT TRUE,
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 12. Goal Categories Table
```sql
CREATE TABLE goal_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(100), -- Icon identifier
    color VARCHAR(7), -- Hex color code
    is_custom BOOLEAN DEFAULT FALSE,
    created_by_user UUID REFERENCES users(id) ON DELETE SET NULL, -- For custom categories
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints

### Authentication Endpoints

#### POST /api/auth/register
```json
{
  "email": "user@example.com",
  "password": "password123",
  "full_name": "John Doe",
  "phone_number": "+1234567890",
  "role": "patient"
}
```

#### POST /api/auth/login
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### POST /api/auth/refresh-token
```json
{
  "refresh_token": "jwt_refresh_token"
}
```

#### POST /api/auth/logout
```json
{
  "refresh_token": "jwt_refresh_token"
}
```

#### POST /api/auth/forgot-password
```json
{
  "email": "user@example.com"
}
```

#### POST /api/auth/reset-password
```json
{
  "reset_token": "password_reset_token",
  "new_password": "newpassword123"
}
```

### User Management Endpoints

#### GET /api/users/profile
Get current user profile

#### PUT /api/users/profile
```json
{
  "full_name": "John Doe",
  "phone_number": "+1234567890",
  "date_of_birth": "1990-01-01",
  "gender": "male"
}
```

#### POST /api/users/upload-avatar
Multipart form data with image file

### Doctor Endpoints

#### GET /api/doctors
Query parameters: `specialization`, `page`, `limit`, `search`

#### GET /api/doctors/:id
Get specific doctor details

#### GET /api/doctors/:id/availability
Get doctor's available time slots
Query parameters: `date`, `days_ahead`

#### GET /api/doctors/:id/reviews
Get doctor reviews with pagination

### Consultation Booking Endpoints

#### POST /api/bookings
```json
{
  "doctor_id": "uuid",
  "consultation_type": "video",
  "scheduled_date": "2025-09-27",
  "scheduled_time": "10:30:00",
  "patient_notes": "Optional notes"
}
```

#### GET /api/bookings
Get user's bookings
Query parameters: `status`, `date_from`, `date_to`, `page`, `limit`

#### GET /api/bookings/:id
Get specific booking details

#### PUT /api/bookings/:id
```json
{
  "scheduled_date": "2025-09-28",
  "scheduled_time": "11:00:00",
  "patient_notes": "Updated notes"
}
```

#### DELETE /api/bookings/:id
Cancel a booking

#### POST /api/bookings/:id/join-video
Generate video room credentials

#### PUT /api/bookings/:id/status
```json
{
  "status": "completed",
  "doctor_notes": "Patient consultation completed",
  "prescription": "Take rest and medication"
}
```

### Payment Endpoints

#### POST /api/payments/create-intent
```json
{
  "booking_id": "uuid",
  "amount": 50.00,
  "currency": "USD"
}
```

#### POST /api/payments/confirm
```json
{
  "payment_intent_id": "pi_1234567890",
  "booking_id": "uuid"
}
```

#### GET /api/payments/history
Get payment history with pagination

### Notification Endpoints

#### GET /api/notifications
Get user notifications
Query parameters: `is_read`, `type`, `page`, `limit`

#### PUT /api/notifications/:id/read
Mark notification as read

#### DELETE /api/notifications/:id
Delete notification

### Health Goals Endpoints

#### POST /api/goals
```json
{
  "title": "Lose 5kg in 3 months",
  "description": "Weight loss goal recommended by doctor",
  "category": "weight_management",
  "target_value": 70.0,
  "target_unit": "kg",
  "target_date": "2025-12-26",
  "priority": "high",
  "is_recurring": false
}
```

#### GET /api/goals
Get user's health goals
Query parameters: `status`, `category`, `priority`, `page`, `limit`

#### GET /api/goals/:id
Get specific goal details with progress

#### PUT /api/goals/:id
```json
{
  "title": "Updated goal title",
  "target_value": 65.0,
  "target_date": "2025-11-26",
  "status": "active"
}
```

#### DELETE /api/goals/:id
Delete a health goal

#### POST /api/goals/:id/progress
```json
{
  "recorded_value": 72.5,
  "notes": "Feeling good, stayed consistent with diet",
  "recorded_date": "2025-09-26",
  "mood_rating": 4
}
```

#### GET /api/goals/:id/progress
Get goal progress history
Query parameters: `date_from`, `date_to`, `page`, `limit`

#### PUT /api/goals/:id/progress/:progress_id
```json
{
  "recorded_value": 72.0,
  "notes": "Updated measurement",
  "mood_rating": 5
}
```

#### DELETE /api/goals/:id/progress/:progress_id
Delete a progress entry

#### POST /api/goals/:id/reminders
```json
{
  "reminder_time": "09:00:00",
  "days_of_week": [1, 2, 3, 4, 5],
  "message": "Time to record your weight!"
}
```

#### GET /api/goals/:id/reminders
Get goal reminders

#### PUT /api/goals/:id/reminders/:reminder_id
Update goal reminder

#### DELETE /api/goals/:id/reminders/:reminder_id
Delete goal reminder

#### GET /api/goals/categories
Get available goal categories

#### POST /api/goals/categories
```json
{
  "name": "Custom Habit",
  "description": "Personal habit tracking",
  "icon": "habit-icon",
  "color": "#FF6B6B"
}
```

#### GET /api/goals/analytics
Get goal analytics and insights
Query parameters: `period` (week, month, year)

### Dashboard Endpoints

#### GET /api/dashboard/patient
```json
{
  "upcoming_consultations": [],
  "recent_consultations": [],
  "total_consultations": 15,
  "pending_reviews": [],
  "active_goals": [],
  "goals_progress_summary": {
    "total_goals": 5,
    "completed_goals": 2,
    "on_track_goals": 2,
    "behind_schedule": 1
  },
  "recent_progress": []
}
```

#### GET /api/dashboard/doctor
```json
{
  "todays_appointments": [],
  "upcoming_appointments": [],
  "total_patients": 150,
  "rating": 4.8,
  "earnings_this_month": 2500.00,
  "patient_goals_overview": {
    "patients_with_goals": 45,
    "goals_prescribed_this_month": 12,
    "average_goal_completion_rate": 0.75
  }
}
```

## Real-time Features

### WebSocket Events

#### Connection
```javascript
// Connect to WebSocket
const socket = io('/consultations', {
  auth: { token: 'jwt_token' }
});
```

#### Booking Updates
```javascript
// Listen for booking status changes
socket.on('booking_updated', (data) => {
  // Handle booking status change
});

// Join booking room for real-time updates
socket.emit('join_booking', { booking_id: 'uuid' });
```

#### Video Call Events
```javascript
// Video call started
socket.on('call_started', (data) => {
  // Navigate to video call screen
});

// Participant joined/left
socket.on('participant_update', (data) => {
  // Update UI
});
```

#### Notifications
```javascript
// Real-time notifications
socket.on('new_notification', (notification) => {
  // Show notification to user
});
```

#### Goal Updates
```javascript
// Goal progress updates
socket.on('goal_progress_updated', (data) => {
  // Update goal progress in UI
});

// Goal reminders
socket.on('goal_reminder', (reminder) => {
  // Show goal reminder notification
});

// Goal achievement
socket.on('goal_achieved', (goal) => {
  // Celebrate goal completion
});
```

## Health Goal Tracking System

### Goal Management Features

#### Goal Types Support
- **Measurable Goals**: Weight loss, step count, water intake, sleep hours
- **Habit Goals**: Daily meditation, exercise routine, medication adherence
- **Binary Goals**: Yes/no completion tracking (did workout today?)
- **Custom Goals**: User-defined goals with flexible tracking

#### Progress Tracking
- **Visual Charts**: Line graphs, bar charts, progress circles
- **Streak Tracking**: Consecutive days of goal completion
- **Milestone Celebrations**: Automatic recognition of achievements
- **Progress Photos**: Before/after image comparison support

#### Smart Insights
- **Trend Analysis**: Weekly/monthly progress patterns
- **Predictive Analytics**: Goal completion probability
- **Personalized Recommendations**: Based on user behavior and doctor advice
- **Correlation Insights**: Link between different health metrics

#### Doctor Integration
- **Prescribed Goals**: Doctors can assign goals during consultations
- **Progress Monitoring**: Doctors can view patient goal progress
- **Goal Adjustments**: Modify goals based on consultation outcomes
- **Achievement Reports**: Automated reports for doctor review

### Goal Analytics Endpoints

#### GET /api/goals/insights/:user_id
```json
{
  "completion_rate": 78.5,
  "streak_info": {
    "current_streak": 12,
    "longest_streak": 45,
    "goal_id": "uuid"
  },
  "trends": {
    "weekly_improvement": 15.2,
    "most_successful_category": "fitness",
    "challenging_areas": ["nutrition"]
  },
  "predictions": {
    "likely_to_complete": ["goal_uuid_1", "goal_uuid_2"],
    "needs_attention": ["goal_uuid_3"]
  }
}
```

#### GET /api/goals/leaderboard
```json
{
  "top_performers": [
    {
      "user_id": "uuid",
      "username": "anonymous_user_1",
      "completion_rate": 95.0,
      "total_goals_completed": 25
    }
  ],
  "user_rank": 15,
  "total_participants": 150
}
```

#### POST /api/goals/share
```json
{
  "goal_id": "uuid",
  "share_type": "achievement",
  "platform": "social_feed",
  "message": "Just completed my 30-day meditation goal! 🧘‍♂️"
}
```

### Goal Gamification

#### Achievement System
```sql
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(100),
    badge_color VARCHAR(7),
    criteria JSONB, -- Achievement unlock criteria
    points INTEGER DEFAULT 0,
    rarity ENUM('common', 'rare', 'epic', 'legendary') DEFAULT 'common',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    achievement_id UUID REFERENCES achievements(id) ON DELETE CASCADE,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    related_goal_id UUID REFERENCES health_goals(id) ON DELETE SET NULL
);
```

#### Points and Rewards System
```sql
CREATE TABLE user_points (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    points INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    total_points_earned INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE point_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    points_change INTEGER NOT NULL, -- Can be positive or negative
    reason VARCHAR(255) NOT NULL,
    related_goal_id UUID REFERENCES health_goals(id) ON DELETE SET NULL,
    related_achievement_id UUID REFERENCES achievements(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Video Call Integration

### Agora Integration Requirements

#### Generate RTC Token
```
POST /api/video/generate-token
{
  "booking_id": "uuid",
  "user_id": "uuid",
  "role": "publisher" // or "subscriber"
}
```

#### Video Room Management
```
POST /api/video/create-room
{
  "booking_id": "uuid"
}

GET /api/video/room/:booking_id
DELETE /api/video/room/:booking_id
```

### Alternative: WebRTC Implementation
If not using Agora, implement WebRTC signaling server:
- Socket.io for signaling
- STUN/TURN servers for NAT traversal
- Recording capabilities for consultation records

## File Storage

### Requirements
- Profile images
- Prescription documents
- Medical records
- Consultation recordings (optional)

### Recommended Services
- AWS S3 / Google Cloud Storage
- Cloudinary for image optimization
- Local storage for development

### API Endpoints
```
POST /api/files/upload
GET /api/files/:id
DELETE /api/files/:id
```

## Push Notifications

### Firebase Cloud Messaging (FCM)
- Booking confirmations
- Appointment reminders
- Consultation start notifications
- Payment confirmations
- Goal reminder notifications
- Goal milestone achievements
- Progress update encouragements
- Goal deadline warnings

### Implementation Requirements
```
POST /api/notifications/register-device
{
  "fcm_token": "device_fcm_token",
  "platform": "ios" // or "android"
}
```

## Background Jobs

### Required Jobs
1. **Appointment Reminders**: Send notifications 1 hour and 15 minutes before consultation
2. **Slot Generation**: Generate available time slots for doctors
3. **Cleanup**: Remove expired video rooms and unused files
4. **Analytics**: Generate reports and statistics
5. **Payment Processing**: Handle failed payments and refunds
6. **Goal Reminders**: Send daily/weekly/monthly goal reminder notifications
7. **Goal Progress Tracking**: Calculate goal completion rates and send progress updates
8. **Goal Milestone Notifications**: Notify users when they reach significant milestones
9. **Overdue Goal Alerts**: Remind users about goals that haven't been updated
10. **Goal Analytics**: Generate insights and recommendations based on user progress

### Job Queue Implementation
Recommended: Redis + Bull Queue or similar

## API Security

### Authentication
- JWT tokens for API authentication
- Refresh token rotation
- Role-based access control (RBAC)

### Rate Limiting
```
- Login attempts: 5 per minute per IP
- Booking creation: 3 per minute per user
- General API: 100 requests per minute per user
```

### Data Validation
- Input sanitization
- SQL injection prevention
- XSS protection
- File upload validation

## Environment Configuration

### Required Environment Variables
```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/ayurvarta
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# File Storage
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_BUCKET_NAME=ayurvarta-files
AWS_REGION=us-east-1

# Payment Gateway
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=your_secret

# Video Service
AGORA_APP_ID=your_app_id
AGORA_APP_CERTIFICATE=your_certificate

# Notifications
FCM_SERVER_KEY=your_fcm_server_key

# Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

## API Response Format

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Operation successful",
  "timestamp": "2025-09-26T10:30:00Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": {
      "email": ["Email is required"],
      "password": ["Password must be at least 8 characters"]
    }
  },
  "timestamp": "2025-09-26T10:30:00Z"
}
```

### Pagination Response
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "current_page": 1,
    "per_page": 20,
    "total": 100,
    "total_pages": 5,
    "has_next": true,
    "has_prev": false
  }
}
```

## Testing Requirements

### Unit Tests
- Service layer methods
- Validation functions
- Utility functions

### Integration Tests
- API endpoint testing
- Database operations
- Payment gateway integration

### Load Testing
- Concurrent booking scenarios
- Video call capacity
- Database performance under load

## Deployment Considerations

### Infrastructure
- Load balancer for high availability
- Database replication for read scaling
- Redis cluster for session management
- CDN for static file delivery

### Monitoring
- Application performance monitoring (APM)
- Database performance metrics
- Error tracking (Sentry or similar)
- API response time monitoring

### Backup Strategy
- Daily database backups
- File storage backup
- Configuration backup

## Migration Strategy

### From Local Storage to Backend
1. **Phase 1**: Implement user authentication and basic booking APIs
2. **Phase 2**: Migrate existing bookings and user data
3. **Phase 3**: Add real-time features and notifications
4. **Phase 4**: Implement payment gateway and advanced features

### Data Migration Script
Create scripts to:
- Export existing SharedPreferences data
- Transform data format
- Import to backend database
- Validate data integrity
- Migrate existing goal data (if any)
- Set up default goal categories
- Initialize user goal preferences

---

## Next Steps for Implementation

1. **Set up development environment** with database and basic server
2. **Implement authentication system** with JWT tokens
3. **Create core booking APIs** with proper validation
4. **Set up WebSocket server** for real-time features
5. **Integrate payment gateway** for consultation fees
6. **Implement video call backend** with Agora or WebRTC
7. **Add push notifications** with FCM
8. **Create admin dashboard** for system management
9. **Set up monitoring and logging**
10. **Deploy to staging environment** for testing

This comprehensive backend specification will enable the Ayurvarta app to scale from local storage to a full-featured consultation platform with real-time capabilities, secure payments, and professional video calling features.