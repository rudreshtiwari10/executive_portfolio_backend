# API Reference - Quick Guide

## Base URL
```
http://localhost:4006/api
```

---

## Authentication

### Login
```http
POST /admin/auth/login

Request Body:
{
  "username": "admin",
  "password": "admin123"
}

Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": { ... }
}
```

### Verify Token
```http
GET /admin/auth/verify
Headers: Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Token is valid",
  "admin": { ... }
}
```

### Change Password
```http
PUT /admin/auth/change-password
Headers: Authorization: Bearer <token>

Request Body:
{
  "currentPassword": "admin123",
  "newPassword": "newpassword123"
}
```

---

## Public Content Routes (No Auth Required)

### Get All Active Content
```http
GET /content/public/all

Response:
{
  "success": true,
  "data": {
    "hero": { ... },
    "about": { ... },
    "expertises": [ ... ],
    "companies": [ ... ],
    "achievements": [ ... ],
    "contentSections": [ ... ]
  }
}
```

### Get Active Hero Section
```http
GET /content/public/hero
```

### Get All Expertises
```http
GET /content/public/expertises
```

### Get All Companies
```http
GET /content/public/companies
```

### Get All Achievements
```http
GET /content/public/achievements
```

---

## Admin Content Routes (Auth Required)

**All routes require:** `Authorization: Bearer <token>`

### Hero Section

#### Get All
```http
GET /content/admin/hero
```

#### Get By ID
```http
GET /content/admin/hero/:id
```

#### Create
```http
POST /content/admin/hero

Request Body:
{
  "name": "Abhishek Singh",
  "primaryRole": "Founder & CEO",
  "positioningLine": "Your positioning statement",
  "companies": [
    { "name": "CountryEdu", "role": "Founder & CEO" }
  ],
  "ctaButtons": [
    { "text": "Work With Me", "link": "/contact", "type": "primary" }
  ]
}
```

#### Update
```http
PUT /content/admin/hero/:id

Request Body: (any fields to update)
{
  "positioningLine": "Updated positioning"
}
```

#### Delete
```http
DELETE /content/admin/hero/:id
```

---

### About Section

Same pattern as Hero:
- `GET /content/admin/about`
- `GET /content/admin/about/:id`
- `POST /content/admin/about`
- `PUT /content/admin/about/:id`
- `DELETE /content/admin/about/:id`

**Example Create:**
```http
POST /content/admin/about

{
  "title": "About Abhishek Singh",
  "biography": "Full biography text...",
  "education": [
    {
      "degree": "M.Tech",
      "field": "Cyber Security",
      "institution": "...",
      "year": "2020"
    }
  ],
  "highlights": ["Leadership", "Innovation"],
  "profileImage": "https://example.com/image.jpg"
}
```

---

### Expertise

Same CRUD pattern:
- `GET /content/admin/expertise`
- `GET /content/admin/expertise/:id`
- `POST /content/admin/expertise`
- `PUT /content/admin/expertise/:id`
- `DELETE /content/admin/expertise/:id`

**Example Create:**
```http
POST /content/admin/expertise

{
  "title": "Cyber Security Strategy",
  "description": "Expert in enterprise security solutions",
  "icon": "shield",
  "order": 1
}
```

---

### Company

Same CRUD pattern:
- `GET /content/admin/company`
- `GET /content/admin/company/:id`
- `POST /content/admin/company`
- `PUT /content/admin/company/:id`
- `DELETE /content/admin/company/:id`

**Example Create:**
```http
POST /content/admin/company

{
  "name": "CountryEdu Private Limited",
  "description": "Leading EdTech company",
  "services": ["EdTech", "Training", "Consulting"],
  "websiteUrl": "https://countryedu.com",
  "logo": "https://example.com/logo.png",
  "geographicReach": ["UAE", "Canada", "Australia"],
  "valueProposition": "Empowering education globally",
  "order": 1
}
```

---

### Achievement

Same CRUD pattern:
- `GET /content/admin/achievement`
- `GET /content/admin/achievement/:id`
- `POST /content/admin/achievement`
- `PUT /content/admin/achievement/:id`
- `DELETE /content/admin/achievement/:id`

**Example Create:**
```http
POST /content/admin/achievement

{
  "title": "Global Expansion to 6 Countries",
  "description": "Successfully established operations...",
  "category": "business",
  "year": "2024",
  "order": 1
}
```

**Categories:** `business`, `technology`, `education`, `partnership`, `other`

---

### Content Section (Flexible)

Same CRUD pattern:
- `GET /content/admin/section`
- `GET /content/admin/section/:id`
- `POST /content/admin/section`
- `PUT /content/admin/section/:id`
- `DELETE /content/admin/section/:id`

**Example Create:**
```http
POST /content/admin/section

{
  "sectionKey": "leadership-philosophy",
  "title": "Leadership Philosophy",
  "subtitle": "My approach to leadership",
  "content": {
    "principles": [
      "Customer-centric innovation",
      "Data-driven decisions"
    ]
  },
  "order": 5
}
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (dev mode only)"
}
```

---

## HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (inactive admin)
- `404` - Not Found
- `500` - Server Error

---

## Testing with curl

### Login and Save Token
```bash
# Login
TOKEN=$(curl -X POST http://localhost:4006/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  | jq -r '.token')

# Use token in subsequent requests
curl -X GET http://localhost:4006/api/content/admin/hero \
  -H "Authorization: Bearer $TOKEN"
```

### Create Expertise
```bash
curl -X POST http://localhost:4006/api/content/admin/expertise \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Growth Hacking",
    "description": "Expert in viral marketing strategies",
    "icon": "trending-up",
    "order": 2
  }'
```

### Get Public Content
```bash
curl -X GET http://localhost:4006/api/content/public/all
```

---

## Testing with Postman

1. **Login:**
   - Method: POST
   - URL: `http://localhost:4006/api/admin/auth/login`
   - Body (JSON):
     ```json
     {
       "username": "admin",
       "password": "admin123"
     }
     ```
   - Copy the `token` from response

2. **Use Token:**
   - For any admin route
   - Go to Headers tab
   - Add: `Authorization: Bearer <paste-token-here>`

3. **Create Content:**
   - Method: POST
   - URL: `http://localhost:4006/api/content/admin/expertise`
   - Headers: `Authorization: Bearer <token>`
   - Body (JSON): Your content object

---

## Frontend Integration

### Login Example (React)
```javascript
import axios from 'axios';

const login = async (username, password) => {
  try {
    const response = await axios.post(
      'http://localhost:4006/api/admin/auth/login',
      { username, password }
    );

    // Save token
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('admin', JSON.stringify(response.data.admin));

    return response.data;
  } catch (error) {
    throw error.response.data;
  }
};
```

### Authenticated Request Example
```javascript
const getHeroContent = async () => {
  const token = localStorage.getItem('token');

  const response = await axios.get(
    'http://localhost:4006/api/content/admin/hero',
    {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );

  return response.data;
};
```

### Update Content Example
```javascript
const updateExpertise = async (id, data) => {
  const token = localStorage.getItem('token');

  const response = await axios.put(
    `http://localhost:4006/api/content/admin/expertise/${id}`,
    data,
    {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );

  return response.data;
};
```

---

## Common Issues

### 401 Unauthorized
- Token expired (login again)
- Token missing from header
- Invalid token format

### 403 Forbidden
- Admin account is inactive
- Insufficient permissions (superadmin required)

### 500 Server Error
- Check server logs
- MongoDB connection issue
- Validation error

---

## Quick Start Checklist

- [ ] MongoDB running
- [ ] Backend server running (`npm run dev`)
- [ ] Admin user created (`npm run create-admin`)
- [ ] Test login endpoint
- [ ] Save token from login
- [ ] Test protected route with token
- [ ] Test public route without token

---

**Default Admin Credentials:**
- Username: `admin`
- Password: `admin123`
- ⚠️ **Change after first login!**
