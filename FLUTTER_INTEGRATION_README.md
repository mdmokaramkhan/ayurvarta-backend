# Ayurvarta Backend API - Flutter Integration Guide

## Overview
Ayurvarta is a comprehensive healthcare backend API built with Node.js, Express, and MySQL. It provides endpoints for authentication, user management, doctor consultations, health goal tracking, and healthcare analytics.

## Base Configuration

### API Base URL
```
Production: https://your-production-domain.com/api
Development: http://localhost:3000/api
```

### Authentication
All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Core Features & Endpoints

### 1. Authentication (OTP-based)

#### Phone Number Authentication Flow
```dart
// Step 1: Request OTP
POST /api/auth/request-otp
{
  "phone_number": "+1234567890",
  "purpose": "login" // or "signup"
}

// Step 2: Verify OTP
POST /api/auth/verify-otp
{
  "phone_number": "+1234567890",
  "code": "123456",
  "purpose": "login"
}

// Step 3: Complete Signup (for new users)
POST /api/auth/complete-signup
{
  "phone_number": "+1234567890",
  "full_name": "John Doe",
  "email": "john@example.com" // optional
}
```

#### Token Management
```dart
// Refresh Token
POST /api/auth/refresh-token
{
  "refresh_token": "your_refresh_token"
}

// Logout
POST /api/auth/logout
{
  "refresh_token": "your_refresh_token"
}
```

### 2. User Profile Management

#### Get User Profile
```dart
GET /api/users/profile
// Returns: { "id", "email", "full_name", "phone_number", "role" }
```

#### Update User Profile
```dart
PUT /api/users/profile
{
  "full_name": "Updated Name",
  "phone_number": "+1234567890",
  "date_of_birth": "1990-01-01",
  "gender": "male"
}
```

#### Upload Avatar
```dart
POST /api/users/upload-avatar
// Multipart form-data with 'file' field
```

### 3. Patient Management

#### Get Patient Profile
```dart
GET /api/patients/me
// Returns current user's patient-specific data
```

#### Update Patient Profile
```dart
PUT /api/patients/me
{
  "doctor_id": "uuid",
  "weight_kg": 70.5,
  "height_cm": 175,
  "bmi": 23.0,
  "assessment_data": {},
  "allergies": ["peanuts", "shellfish"],
  "diseases": ["diabetes"],
  "diet_preferences": ["vegetarian"],
  "location": "City, State"
}
```

### 4. Doctor Directory

#### Search Doctors
```dart
GET /api/doctors?specialization=cardiology&search=john&page=1&limit=10
```

#### Get Doctor Details
```dart
GET /api/doctors/:id
```

#### Get Doctor Availability
```dart
GET /api/doctors/:id/availability?date=2025-09-27&days_ahead=7
```

#### Get Doctor Reviews
```dart
GET /api/doctors/:id/reviews?page=1&limit=10
```

### 5. Consultation Bookings

#### Create Booking
```dart
POST /api/bookings
{
  "doctor_id": "uuid",
  "consultation_type": "video", // or "audio", "chat"
  "scheduled_date": "2025-09-27",
  "scheduled_time": "10:30:00",
  "patient_notes": "Having chest pain since morning"
}
```

#### Get User Bookings
```dart
GET /api/bookings?status=confirmed&date_from=2025-09-01&date_to=2025-09-30&page=1&limit=10
```

#### Update/Cancel Booking
```dart
PUT /api/bookings/:id
{
  "scheduled_date": "2025-09-28",
  "scheduled_time": "11:00:00"
}

DELETE /api/bookings/:id
```

### 6. Health Goals System

#### Create Health Goal
```dart
POST /api/goals
{
  "title": "Lose 10kg weight",
  "category": "weight_management",
  "target_value": 70,
  "target_unit": "kg",
  "target_date": "2025-12-31",
  "priority": "high",
  "is_recurring": false
}
```

#### Get Goals
```dart
GET /api/goals?status=active&category=fitness&priority=high&page=1&limit=10
```

#### Track Progress
```dart
POST /api/goals/:id/progress
{
  "recorded_value": 72.5,
  "recorded_date": "2025-09-26",
  "notes": "Feeling good about progress",
  "mood_rating": 8
}
```

#### Set Reminders
```dart
POST /api/goals/:id/reminders
{
  "reminder_time": "08:00:00",
  "days_of_week": [1, 3, 5], // Monday, Wednesday, Friday
  "message": "Time for your morning walk!"
}
```

#### Get Analytics
```dart
GET /api/goals/insights/:user_id
GET /api/goals/leaderboard
```

### 7. Notifications

#### Get Notifications
```dart
GET /api/notifications?is_read=false&type=reminder&page=1&limit=20
```

#### Mark as Read
```dart
PUT /api/notifications/:id/read
```

### 8. Payment System

#### Create Payment Intent
```dart
POST /api/payments/create-intent
{
  "booking_id": "uuid",
  "amount": 500.00,
  "currency": "INR"
}
```

#### Confirm Payment
```dart
POST /api/payments/confirm
{
  "payment_intent_id": "stripe_payment_intent_id",
  "booking_id": "uuid"
}
```

#### Payment History
```dart
GET /api/payments/history?page=1&limit=10
```

## Data Models

### User Object
```dart
{
  "id": "uuid",
  "email": "user@example.com",
  "full_name": "John Doe",
  "phone_number": "+1234567890",
  "role": "patient", // or "doctor", "admin"
  "date_of_birth": "1990-01-01",
  "gender": "male",
  "created_at": "2025-09-26T10:00:00Z",
  "updated_at": "2025-09-26T10:00:00Z"
}
```

### Doctor Object
```dart
{
  "id": "uuid",
  "user_id": "uuid",
  "specialization": "cardiology",
  "license_number": "MED123456",
  "experience_years": 10,
  "qualification": "MD, MBBS",
  "consultation_fee": 500.00,
  "rating": 4.5,
  "bio": "Experienced cardiologist...",
  "is_available": true
}
```

### Booking Object
```dart
{
  "id": "uuid",
  "patient_id": "uuid",
  "doctor_id": "uuid",
  "consultation_type": "video",
  "status": "confirmed", // pending, confirmed, completed, cancelled
  "scheduled_date": "2025-09-27",
  "scheduled_time": "10:30:00",
  "duration_minutes": 30,
  "patient_notes": "...",
  "doctor_notes": "...",
  "amount": 500.00,
  "created_at": "2025-09-26T10:00:00Z"
}
```

### Health Goal Object
```dart
{
  "id": "uuid",
  "user_id": "uuid",
  "title": "Lose 10kg weight",
  "category": "weight_management",
  "status": "active", // active, completed, paused, cancelled
  "target_value": 70,
  "current_value": 75,
  "target_unit": "kg",
  "target_date": "2025-12-31",
  "priority": "high", // low, medium, high
  "is_recurring": false,
  "progress": [], // Array of progress entries
  "reminders": [] // Array of reminder objects
}
```

## Error Handling

### Standard Error Response
```dart
{
  "error": true,
  "message": "Error description",
  "code": "ERROR_CODE",
  "details": {} // Additional error details
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `422` - Validation Error
- `429` - Rate Limited
- `500` - Internal Server Error

## Flutter Implementation Tips

### 1. HTTP Client Setup
```dart
import 'package:dio/dio.dart';

class ApiClient {
  static const String baseUrl = 'http://your-api-domain.com/api';
  late Dio _dio;

  ApiClient() {
    _dio = Dio(BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: Duration(seconds: 30),
      receiveTimeout: Duration(seconds: 30),
    ));
    
    // Add interceptors for auth token
    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) {
        final token = getStoredToken();
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        handler.next(options);
      },
    ));
  }
}
```

### 2. Authentication State Management
```dart
class AuthService {
  Future<AuthResult> requestOtp(String phoneNumber, String purpose) async {
    final response = await _dio.post('/auth/request-otp', data: {
      'phone_number': phoneNumber,
      'purpose': purpose,
    });
    return AuthResult.fromJson(response.data);
  }

  Future<LoginResult> verifyOtp(String phoneNumber, String code, String purpose) async {
    final response = await _dio.post('/auth/verify-otp', data: {
      'phone_number': phoneNumber,
      'code': code,
      'purpose': purpose,
    });
    return LoginResult.fromJson(response.data);
  }
}
```

### 3. Pagination Helper
```dart
class PaginatedResponse<T> {
  final List<T> data;
  final int currentPage;
  final int totalPages;
  final int totalItems;
  final bool hasNextPage;

  PaginatedResponse({
    required this.data,
    required this.currentPage,
    required this.totalPages,
    required this.totalItems,
    required this.hasNextPage,
  });
}
```

### 4. Offline Support Recommendations
- Cache user profile and critical data locally
- Queue API calls when offline and sync when online
- Store JWT tokens securely using `flutter_secure_storage`
- Implement retry logic for failed requests

## Environment Variables Required

```env
# Database
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=ayurvarta

# JWT
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret

# WhatsApp (for OTP)
WHATSAPP_TOKEN=your_whatsapp_token
WHATSAPP_PHONE_ID=your_phone_id

# Others
NODE_ENV=production
PORT=3000
```

## Security Considerations

1. **Token Storage**: Store JWT tokens securely using encrypted storage
2. **API Key Protection**: Never expose API keys in client-side code
3. **Input Validation**: Validate all user inputs before sending to API
4. **Rate Limiting**: Handle rate limit responses gracefully
5. **HTTPS**: Always use HTTPS in production
6. **Biometric Auth**: Consider implementing biometric authentication for sensitive operations

## Support & Contact

For API-related issues or questions, please refer to the individual documentation files in the `/docs` folder or contact the development team.

---

**Last Updated**: September 26, 2025
**API Version**: 1.0.0