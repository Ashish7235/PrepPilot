# ✅ BACKEND SETUP COMPLETE!

## 📁 Project Structure Created

```
AI study planner/
├── study-planner/                    ← Frontend (React - already exists)
│   ├── src/
│   ├── package.json
│   ├── index.html
│   └── (port 5173)
│
├── backend/                          ← Backend (Node.js - NEWLY CREATED)
│   ├── server.js                     ← Main entry point
│   ├── .env                          ← Configuration
│   ├── package.json                  ← Dependencies (INSTALLED)
│   ├── README.md                     ← Detailed docs
│   ├── models/
│   │   └── User.js                  ← Database schema
│   ├── controllers/
│   │   └── authController.js        ← Business logic
│   ├── middleware/
│   │   └── auth.js                  ← JWT verification
│   ├── routes/
│   │   └── auth.js                  ← API endpoints
│   ├── node_modules/                ← Dependencies installed
│   └── (port 5000)
│
├── SETUP_GUIDE.md                    ← How to run everything
├── BACKEND_INTERVIEW_GUIDE.md        ← Interview explanations
└── BACKEND_COMPLETE_GUIDE.md         ← This file
```

---

## 🎯 What Each File Does (Quick Reference)

| File | Purpose | Lines |
|------|---------|-------|
| **server.js** | Starts app, connects DB, mounts routes | ~35 |
| **.env** | Configuration (sensitive data) | ~6 |
| **package.json** | Dependencies list | ~20 |
| **User.js** | Database schema + password hashing | ~40 |
| **authController.js** | Register, Login, GetMe functions | ~110 |
| **auth.js** | JWT token verification middleware | ~35 |
| **auth.js** (routes) | Maps endpoints to functions | ~12 |

---

## 🚀 HOW TO RUN (3 STEPS)

### Step 1: Install MongoDB
```bash
# Download from: https://www.mongodb.com/try/download/community
# Install as service (auto-starts)
# Verify: mongosh
```

### Step 2: Start Backend
```bash
cd "c:\Users\ASUS\OneDrive\Desktop\AI study planner\backend"
npm run dev

# Should show:
# ✅ MongoDB connected
# 🚀 Server running on http://localhost:5000
```

### Step 3: Start Frontend (Already running from earlier)
```bash
# Leave the backend terminal running
# Open NEW terminal:
cd "c:\Users\ASUS\OneDrive\Desktop\AI study planner\study-planner"
npm run dev

# Should show:
# ➜  Local:   http://localhost:5173/
```

### Test in Browser:
Go to: http://localhost:5173/

Register → Login → Dashboard ✅

---

## 📖 COMPLETE ARCHITECTURE EXPLANATION

### **1. User Registration Flow**

```
┌──────────────────────────────────────────────────────────┐
│ Frontend (React)                                         │
│                                                          │
│ User fills form:                                        │
│ - Name: "John Doe"                                      │
│ - Email: "john@example.com"                             │
│ - Password: "password123"                               │
│                                                          │
│ Clicks "Create Account"                                 │
└────────────────────┬─────────────────────────────────────┘
                     │
                     │ POST /api/auth/register
                     │ {name, email, password}
                     ↓
┌──────────────────────────────────────────────────────────┐
│ Backend (Express Server - Port 5000)                     │
│                                                          │
│ Route: POST /api/auth/register                          │
│   ↓                                                      │
│ authController.register()                              │
│   ├─ Validate: name, email, password required          │
│   ├─ Validate: password minimum 6 chars                │
│   ├─ Check: email not already used in database         │
│   └─ If OK → Create new User object                    │
│                                                          │
│ await user.save()                                       │
│   ↓                                                      │
│ Pre-save Middleware (User.js):                          │
│   ├─ Detect password changed                           │
│   ├─ Generate salt (random data)                       │
│   ├─ Hash password with bcrypt (10 rounds)             │
│   └─ Store hashed password, not original!              │
│                                                          │
│ Generate JWT Token:                                     │
│   - Header: {alg: "HS256"}                             │
│   - Payload: {id: "60d5ec49...", exp: 1234567}        │
│   - Signature: Encrypted with JWT_SECRET               │
│   - Result: "eyJhbGc...eyJpZCI...xyz123..."           │
│                                                          │
│ Return Response:                                        │
│ {                                                       │
│   "token": "eyJhbGc...",                              │
│   "user": {id, name, email}                           │
│ }                                                       │
└────────────────────┬─────────────────────────────────────┘
                     │
                     │ JWT Token
                     ↓
┌──────────────────────────────────────────────────────────┐
│ Frontend (React)                                         │
│                                                          │
│ Store in localStorage:                                  │
│ localStorage.setItem('token', token)                   │
│                                                          │
│ Redirect to login page                                 │
└──────────────────────────────────────────────────────────┘
```

**Database After Registration:**
```
MongoDB → study_planner → users (collection)
{
  "_id": ObjectId("60d5ec49..."),
  "name": "John Doe",
  "email": "john@example.com",
  "password": "$2a$10$AbCdEfGhIjKlMnOpQrStUvWxYz1234567890...", ← Hashed!
  "createdAt": 2024-06-11T10:00:00Z
}
```

---

### **2. User Login Flow**

```
┌──────────────────────────────────────────────────────────┐
│ Frontend (React)                                         │
│                                                          │
│ User fills form:                                        │
│ - Email: "john@example.com"                             │
│ - Password: "password123"                               │
│                                                          │
│ Clicks "Sign In"                                        │
└────────────────────┬─────────────────────────────────────┘
                     │
                     │ POST /api/auth/login
                     │ {email, password}
                     ↓
┌──────────────────────────────────────────────────────────┐
│ Backend (Express Server)                                 │
│                                                          │
│ Route: POST /api/auth/login                            │
│   ↓                                                      │
│ authController.login()                                 │
│   ├─ Validate: email and password provided             │
│   ├─ Query DB: Find user by email                      │
│   ├─ User found? If not → return "Invalid credentials" │
│   └─ If found → Compare passwords                      │
│                                                          │
│ Password Comparison:                                    │
│   - Entered: "password123" (plain text)                │
│   - Stored:  "$2a$10$..." (hashed)                    │
│   - Use bcrypt.compare()                               │
│   - Returns: true if match, false if not               │
│                                                          │
│ If password matches:                                    │
│   ├─ Generate JWT token (same as register)            │
│   ├─ Return token + user info                         │
│   │                                                      │
│   └─ Token contains: {id: "60d5ec49...", exp: ...}   │
│                                                          │
│ Return Response:                                        │
│ {                                                       │
│   "token": "eyJhbGc...",                              │
│   "user": {id, name, email}                           │
│ }                                                       │
└────────────────────┬─────────────────────────────────────┘
                     │
                     │ JWT Token
                     ↓
┌──────────────────────────────────────────────────────────┐
│ Frontend (React)                                         │
│                                                          │
│ Store token in localStorage                             │
│ Redirect to dashboard                                  │
└──────────────────────────────────────────────────────────┘
```

---

### **3. Protected Route Access Flow**

```
┌──────────────────────────────────────────────────────────┐
│ Frontend (React)                                         │
│                                                          │
│ Make API request to protected route:                    │
│                                                          │
│ GET /api/auth/me                                       │
│                                                          │
│ Headers:                                                │
│ Authorization: Bearer eyJhbGc...                       │
│ (Token from localStorage)                               │
└────────────────────┬─────────────────────────────────────┘
                     │
                     │ Request arrives at backend
                     ↓
┌──────────────────────────────────────────────────────────┐
│ Backend (Express)                                        │
│                                                          │
│ Route: GET /api/auth/me                                │
│   ↓                                                      │
│ Middleware: protect() runs FIRST                       │
│   │                                                      │
│   ├─ Step 1: Extract token from header                 │
│   │   Authorization: Bearer eyJhbGc...                │
│   │   Split → ["Bearer", "eyJhbGc..."]               │
│   │   Extract → "eyJhbGc..."                         │
│   │                                                      │
│   ├─ Step 2: Verify token                             │
│   │   jwt.verify(token, JWT_SECRET)                   │
│   │   If invalid/expired → return 401 error           │
│   │   If valid → decode to get {id, exp}             │
│   │                                                      │
│   ├─ Step 3: Find user in database                    │
│   │   User.findById(decoded.id)                       │
│   │   If not found → return 401 error                 │
│   │   If found → attach to req.user                   │
│   │                                                      │
│   └─ Step 4: Call next()                              │
│       Proceed to route handler                        │
│                                                          │
│   ↓                                                      │
│ authController.getMe()                                │
│   ├─ Access req.user (set by middleware)              │
│   ├─ Return user information                          │
│   └─ Response: {user: {id, name, email}}              │
│                                                          │
└────────────────────┬─────────────────────────────────────┘
                     │
                     │ User data
                     ↓
┌──────────────────────────────────────────────────────────┐
│ Frontend (React)                                         │
│                                                          │
│ Receive user data                                       │
│ Display in dashboard                                   │
└──────────────────────────────────────────────────────────┘
```

---

## 🔐 Security Measures Implemented

| Feature | Why | How |
|---------|-----|-----|
| **Password Hashing** | Never store plain passwords | bcrypt with 10 salt rounds |
| **JWT Tokens** | Stateless auth, can't be forged | Cryptographically signed with secret |
| **Token Expiration** | Limits token usage window | Expires in 7 days |
| **Email Validation** | Prevent invalid emails | Regex pattern match |
| **Password Min Length** | Prevent weak passwords | Minimum 6 characters |
| **Unique Emails** | Prevent duplicate accounts | MongoDB unique constraint |
| **CORS** | Prevent unauthorized requests | Allow only frontend origin |
| **.env Secrets** | Protect sensitive data | Never commit to git |
| **Middleware** | Verify auth before processing | Token validation layer |

---

## 🎓 Interview Answers

### **Q1: What is the purpose of bcryptjs?**
**A:** "Bcryptjs is used to hash passwords before storing them in the database. It uses a salt (random data) and multiple rounds to make the hash computationally expensive to crack. During login, bcrypt.compare() safely verifies if the entered password matches the stored hash without needing the original password. This is critical for security—if the database is breached, attackers only get useless hashes."

### **Q2: How does JWT authentication work in your backend?**
**A:** "After successful login, I generate a JWT token containing the user's ID. The token is cryptographically signed using a secret key stored in .env. The frontend stores this token and includes it in the Authorization header for future requests. My middleware extracts and verifies the token using the same secret key. If valid, I extract the user ID, fetch the user from the database, and attach them to the request object. This is stateless—no server-side session storage needed."

### **Q3: What is the difference between pre-save middleware and regular middleware?**
**A:** "Pre-save middleware (userSchema.pre('save')) runs before saving a document to MongoDB. It intercepts the save operation to hash the password. Regular middleware (like the protect middleware) runs during HTTP request/response cycle to verify JWT tokens and authenticate users. Both are hooks into different layers of the application."

### **Q4: Why use environment variables?**
**A:** "Environment variables store sensitive data like JWT_SECRET and database credentials outside the source code. This is a security best practice. Never commit .env to git. Different environments (dev/production) can have different values. This follows the 12-factor app principle."

### **Q5: How do you prevent duplicate user registrations?**
**A:** "The email field in the User schema has unique: true constraint in MongoDB. If a registration attempt uses an existing email, MongoDB rejects it. Additionally, I query the database before creating a new user to check if the email already exists and return a user-friendly error message."

### **Q6: What happens if the JWT token expires?**
**A:** "The JWT has an expiration time (7 days in this case). When the frontend sends an expired token, jwt.verify() throws an error. The middleware catches this and returns a 401 Unauthorized error. The frontend should then redirect the user to login to get a new token."

### **Q7: How does CORS work in your backend?**
**A:** "CORS (Cross-Origin Resource Sharing) is a browser security feature. Since my frontend runs on port 5173 and backend on port 5000, they have different origins. Without CORS, the browser blocks cross-origin requests. I enable CORS using the cors middleware, which sets appropriate headers allowing the frontend to communicate with the backend."

---

## 📊 Technology Stack

```
Frontend
├── React (UI library)
├── React Router (routing)
├── Axios (HTTP requests)
└── Tailwind CSS (styling)

Backend
├── Node.js (runtime)
├── Express (web framework)
├── MongoDB (database)
├── Mongoose (ODM)
├── bcryptjs (password hashing)
├── jsonwebtoken (JWT)
└── CORS (cross-origin requests)

Database
└── MongoDB (NoSQL document store)
```

---

## ✅ Checklist Before Running

- [ ] MongoDB installed and running (`mongosh` shows prompt)
- [ ] Backend folder created with all files
- [ ] `npm install` completed in backend folder
- [ ] .env file has correct values
- [ ] Frontend running on port 5173
- [ ] Backend ready to start on port 5000
- [ ] No other process using ports 5173 or 5000

---

## 🎉 You Now Have

✅ **Frontend** (React) - User interface  
✅ **Backend** (Node.js/Express) - API server  
✅ **Database** (MongoDB) - Data storage  
✅ **Authentication** (JWT + bcrypt) - Secure login/register  
✅ **Documentation** - Interview-ready explanations  
✅ **Production-ready code** - Best practices implemented  

**Ready for interviews!** 🚀

