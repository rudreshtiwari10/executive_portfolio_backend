# Admin Backend System Documentation

## Overview

This document explains the complete admin authentication and content management system built for Abhishek Singh's portfolio website. The system allows an admin to securely log in and manage all content sections of the portfolio without exposing login functionality to regular visitors.

---

## Table of Contents

1. [System Architecture](#system-architecture)
2. [How It Works](#how-it-works)
3. [Authentication Flow](#authentication-flow)
4. [API Endpoints](#api-endpoints)
5. [Content Management](#content-management)
6. [Setup Instructions](#setup-instructions)
7. [Testing the System](#testing-the-system)
8. [Security Features](#security-features)

---

## System Architecture

### Key Components

1. **Admin Model** (`models/Admin.js`)
   - Stores admin user credentials
   - Automatically hashes passwords using bcrypt
   - Validates email and username format

2. **Authentication Middleware** (`middleware/auth.js`)
   - Verifies JWT tokens on protected routes
   - Checks if admin is active
   - Attaches admin info to request object

3. **Auth Controller** (`controllers/authController.js`)
   - Handles login, logout, token verification
   - Manages password changes
   - Updates admin profile

4. **Content Models** (in `models/` folder)
   - HeroSection - Homepage hero content
   - AboutSection - Biography and education
   - Expertise - Skills and domains
   - Company - Business ventures
   - Achievement - Milestones
   - ContentSection - Flexible content sections

5. **Content Controller** (`controllers/contentController.js`)
   - CRUD operations for all content types
   - Separates public and admin access
   - Returns active content to frontend

---

## How It Works

### The Big Picture

```
┌─────────────────────────────────────────────────────────────┐
│                    Portfolio Website Flow                    │
└─────────────────────────────────────────────────────────────┘

1. Regular Visitors:
   Browser → Frontend (React) → Public API → Content Display
   - No login button visible
   - Can only VIEW content
   - Access: /api/content/public/*

2. Admin Access:
   Browser → Direct URL (/admin-login) → React Admin Panel
   ↓
   POST /api/admin/auth/login (with credentials)
   ↓
   Receives JWT Token
   ↓
   All future requests include: Authorization: Bearer <token>
   ↓
   Admin can CREATE, READ, UPDATE, DELETE all content
   - Access: /api/content/admin/*
```

---

## Authentication Flow

### Step-by-Step Process

#### 1. **Admin Login**

```javascript
// Admin visits: http://localhost:4006/api/admin/auth/login
// Or frontend login page (to be built)

POST /api/admin/auth/login
Body: {
  "username": "admin",
  "password": "admin123"
}

// Server Process:
1. Receives credentials
2. Finds admin in database
3. Compares password hash (bcrypt)
4. If valid → Generate JWT token
5. Return token + admin info

Response: {
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "username": "admin",
    "email": "abhishek.ceo@countryedu.com",
    "role": "superadmin"
  }
}
```

#### 2. **Token Storage**

```javascript
// Frontend (React) stores token in:
- localStorage.setItem('token', response.token)
// OR
- sessionStorage.setItem('token', response.token)
// OR
- Redux/Context state management
```

#### 3. **Making Authenticated Requests**

```javascript
// Every request to admin routes includes the token:
GET /api/content/admin/hero
Headers: {
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

// Server Process:
1. Middleware extracts token from header
2. Verifies token with JWT_SECRET
3. Decodes admin ID from token
4. Finds admin in database
5. Attaches admin to req.admin
6. Proceeds to route handler
```

#### 4. **Token Verification**

The `authenticate` middleware runs on every protected route:

```javascript
// middleware/auth.js
1. Check if Authorization header exists
2. Extract token (remove "Bearer " prefix)
3. Verify token signature with jwt.verify()
4. Check if token expired
5. Find admin by ID from token
6. Check if admin is active
7. If all checks pass → Allow access
8. If any check fails → Return 401 Unauthorized
```

#### 5. **Logout**

```javascript
POST /api/admin/auth/logout

// Frontend Process:
1. Remove token from storage
2. Clear admin state
3. Redirect to login page

// Server:
- Just acknowledges (JWT is stateless)
- Token becomes invalid when frontend removes it
```

---

## API Endpoints

### Authentication Routes

Base URL: `/api/admin/auth`

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/login` | No | Admin login |
| GET | `/verify` | Yes | Verify token validity |
| GET | `/profile` | Yes | Get admin profile |
| PUT | `/profile` | Yes | Update admin profile |
| PUT | `/change-password` | Yes | Change password |
| POST | `/logout` | Yes | Logout (client-side) |

### Content Management Routes

Base URL: `/api/content`

#### Public Routes (No Auth Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/public/hero` | Get active hero section |
| GET | `/public/all` | Get all active content |
| GET | `/public/expertises` | Get all expertises |
| GET | `/public/companies` | Get all companies |
| GET | `/public/achievements` | Get all achievements |

#### Admin Routes (Auth Required)

Pattern for each content type: `/admin/{type}`

**Available Types:**
- `hero` - Hero section
- `about` - About section
- `expertise` - Expertise items
- `company` - Company items
- `achievement` - Achievement items
- `section` - Flexible content sections

**CRUD Operations for Each Type:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/{type}` | Get all items |
| GET | `/admin/{type}/:id` | Get single item |
| POST | `/admin/{type}` | Create new item |
| PUT | `/admin/{type}/:id` | Update item |
| DELETE | `/admin/{type}/:id` | Delete item |

---

## Content Management

### Data Models

#### 1. Hero Section
```javascript
{
  name: "Abhishek Singh",
  primaryRole: "Founder & CEO",
  positioningLine: "...",
  companies: [
    { name: "CountryEdu", role: "Founder & CEO" }
  ],
  ctaButtons: [
    { text: "Work With Me", link: "/contact", type: "primary" }
  ],
  isActive: true
}
```

#### 2. About Section
```javascript
{
  title: "About",
  biography: "Full bio text...",
  education: [
    { degree: "M.Tech", field: "Cyber Security", institution: "...", year: "..." }
  ],
  highlights: ["Leadership", "Innovation"],
  profileImage: "url-to-image",
  isActive: true
}
```

#### 3. Expertise
```javascript
{
  title: "Cyber Security Strategy",
  description: "Expert in...",
  icon: "shield-icon",
  order: 1,
  isActive: true
}
```

#### 4. Company
```javascript
{
  name: "CountryEdu Private Limited",
  description: "...",
  services: ["EdTech", "Training"],
  websiteUrl: "https://countryedu.com",
  logo: "logo-url",
  geographicReach: ["UAE", "Canada", "Australia"],
  valueProposition: "...",
  order: 1,
  isActive: true
}
```

#### 5. Achievement
```javascript
{
  title: "Global Expansion",
  description: "...",
  category: "business",
  year: "2024",
  order: 1,
  isActive: true
}
```

### Example: Managing Hero Section

```javascript
// 1. Admin logs in and gets token
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...";

// 2. Get current hero section
GET /api/content/admin/hero
Headers: { "Authorization": "Bearer " + token }

// 3. Update hero section
PUT /api/content/admin/hero/507f1f77bcf86cd799439011
Headers: { "Authorization": "Bearer " + token }
Body: {
  "positioningLine": "New positioning statement",
  "ctaButtons": [
    { "text": "Get Started", "link": "/start", "type": "primary" }
  ]
}

// 4. Changes are immediately reflected on frontend
GET /api/content/public/hero (No auth needed)
```

---

## Setup Instructions

### 1. Install Dependencies
Already done when you ran:
```bash
npm install bcryptjs jsonwebtoken
```

### 2. Configure Environment Variables
Update `.env` file:
```env
JWT_SECRET=abhishek_portfolio_super_secret_key_2024_change_in_production
JWT_EXPIRE=7d
```

### 3. Start MongoDB
```bash
# macOS with Homebrew:
brew services start mongodb-community

# Or run manually:
mongod --config /usr/local/etc/mongod.conf
```

### 4. Create Admin User
```bash
cd backend
npm run create-admin
```

This creates an admin with:
- **Username:** admin
- **Password:** admin123
- **Email:** abhishek.ceo@countryedu.com
- **Role:** superadmin

### 5. Start Backend Server
```bash
npm run dev
```

Server runs on: http://localhost:4006

---

## Testing the System

### Test 1: Admin Login

```bash
curl -X POST http://localhost:4006/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "_id": "...",
    "username": "admin",
    "email": "abhishek.ceo@countryedu.com",
    "role": "superadmin"
  }
}
```

### Test 2: Verify Token

```bash
# Replace YOUR_TOKEN with the token from login response
curl -X GET http://localhost:4006/api/admin/auth/verify \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Test 3: Create Expertise (Protected Route)

```bash
curl -X POST http://localhost:4006/api/content/admin/expertise \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cyber Security Strategy",
    "description": "Expert in enterprise security",
    "icon": "shield",
    "order": 1
  }'
```

### Test 4: Get Public Content (No Auth)

```bash
curl -X GET http://localhost:4006/api/content/public/all
```

---

## Security Features

### 1. **Password Hashing**
- Uses bcryptjs with salt rounds of 10
- Passwords never stored in plain text
- Automatic hashing before saving to database

### 2. **JWT Token Security**
- Tokens expire after 7 days (configurable)
- Signed with secret key
- Contains only admin ID (no sensitive data)
- Verified on every request

### 3. **Protected Routes**
- Authentication middleware checks every protected route
- Returns 401 if token is missing, invalid, or expired
- Returns 403 if admin account is inactive

### 4. **Input Validation**
- Email format validation
- Username minimum length
- Password minimum length
- Mongoose schema validation

### 5. **CORS Protection**
- Only allows requests from configured frontend URL
- Credentials support for cookies (if needed)

### 6. **Hidden Admin Interface**
- No login button on public portfolio
- Admin must know the direct URL
- Can be `/admin-login` or any custom route

### 7. **Role-Based Access**
- Supports `admin` and `superadmin` roles
- `isSuperAdmin` middleware for sensitive operations
- Easy to extend with more roles

---

## How to Explain This to Others

### Simple Explanation:

"I built a secure admin system for the portfolio website. Regular visitors can only VIEW the content, but the admin (Abhishek) can LOGIN through a hidden URL and MANAGE everything - add new companies, update achievements, change the hero section, etc.

The login uses JWT (JSON Web Tokens) for security - when admin logs in, they get a special encrypted token that proves they're authenticated. Every request to change content must include this token, otherwise it's rejected.

All passwords are hashed (encrypted) in the database for security. The admin can manage content for different sections: Hero, About, Expertise, Companies, Achievements, and flexible content sections."

### Technical Explanation:

"The system implements JWT-based authentication with bcrypt password hashing. The architecture separates public content routes from protected admin routes using Express middleware.

The `authenticate` middleware verifies JWT tokens on protected routes, decodes the admin ID, and attaches the admin object to the request. Content models use Mongoose schemas with validation, and the content controller implements a CRUD factory pattern for consistency across all content types.

The frontend will store the JWT token in localStorage and include it in the Authorization header for all admin API calls. Token expiration is set to 7 days, after which the admin must re-login."

---

## Next Steps

1. **Build Frontend Admin Panel**
   - Login page at `/admin-login`
   - Dashboard showing all content sections
   - Forms to add/edit content
   - Use React + Axios

2. **Add Chat Feature** (Future)
   - Message model
   - Socket.io for real-time chat
   - Admin can see and respond to visitor messages

3. **Add File Upload**
   - For profile images, logos, etc.
   - Use multer middleware
   - Store in cloud (AWS S3, Cloudinary)

4. **Add More Security**
   - Rate limiting (express-rate-limit)
   - Refresh tokens
   - Two-factor authentication

---

## Support

For questions or issues:
- Check server logs: `npm run dev`
- Verify MongoDB is running
- Check .env configuration
- Ensure JWT_SECRET is set

**Admin Credentials (Default):**
- Username: admin
- Password: admin123
- **⚠️ Change password after first login!**
