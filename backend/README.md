# AI Study Planner - Backend Documentation

## Overview
This is a Node.js/Express backend API for the AI Study Planner application. It handles user authentication (login/registration) and manages user data in MongoDB.

---

## 🏗️ Backend Architecture & Explanation

### **1. Folder Structure**
```
backend/
├── server.js                 # Main server entry point
├── .env                      # Environment variables (sensitive config)
├── package.json              # Project dependencies
│
├── models/
│   └── User.js              # MongoDB User schema & model
│
├── controllers/
│   └── authController.js    # Authentication business logic
│
├── middleware/
│   └── auth.js              # JWT token verification middleware
│
└── routes/
    └── auth.js              # API endpoint routes
```

---

## 📋 Detailed Component Explanation (For Interview)

### **1. package.json** - Project Dependencies
**What it does:** Lists all required packages and scripts

**Key Dependencies:**
- **express**: Web framework for creating API endpoints
- **mongoose**: MongoDB object modeling (database interaction)
- **bcryptjs**: Hashes passwords before storing (security)
- **jsonwebtoken (JWT)**: Creates secure tokens for authentication
- **dotenv**: Loads environment variables from .env file
- **cors**: Allows frontend to communicate with backend from different port

**Scripts:**
- `npm start`: Runs server in production
- `npm run dev`: Runs server with nodemon (auto-restart on file changes)

---

### **2. .env** - Environment Configuration
**What it does:** Stores sensitive configuration that should NOT be in git

**Variables:**
```
MONGODB_URI=mongodb://localhost:27017/study_planner
  → Connection string to MongoDB database

PORT=5000
  → Server port number

JWT_SECRET=your_jwt_secret_key...
  → Secret key to encrypt/decrypt JWT tokens (keep this SECURE!)

JWT_EXPIRE=7d
  → How long token is valid (7 days)
```

**Why separate file?**
- Never commit to git (add to .gitignore)
- Different values for dev/production
- Keeps secrets safe

---

### **3. models/User.js** - Database Schema
**What it does:** Defines how user data is structured in MongoDB

**User Schema Fields:**
```javascript
name: String           → User's full name (required)
email: String         → Unique email (required, must be valid format)
password: String      → User password (required, min 6 chars)
createdAt: Date       → When user registered
```

**Special Features:**

#### **Pre-save Middleware** (Password Hashing)
```javascript
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```

**What it does:**
- Runs BEFORE saving user to database
- Uses bcrypt with salt (10 rounds) to hash password
- One-way encryption: password can't be reversed
- Only hashes if password was changed (not on every save)

**Why?** 
- Never store plain text passwords! 
- If database is hacked, hackers get useless hashed data
- Interview Answer: "This is a security best practice. We use bcrypt because it's intentionally slow to prevent brute-force attacks"

#### **matchPassword Method**
```javascript
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
```

**What it does:**
- Compares entered password with stored hashed password
- Returns true/false
- Used during login to verify credentials

---

### **4. controllers/authController.js** - Business Logic

This is where the actual authentication logic lives.

#### **A. register() - User Registration**
```javascript
1. Validates input (name, email, password required)
2. Checks password length (min 6 chars)
3. Checks if user already exists (email unique)
4. Creates new User object
5. Saves to database (password auto-hashes via pre-save middleware)
6. Generates JWT token
7. Returns token + user data to frontend
```

**API Endpoint:** `POST /api/auth/register`
**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGc...",
  "user": {
    "id": "60d5ec49...",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### **B. login() - User Login**
```javascript
1. Validates input (email, password required)
2. Finds user by email (includes password field)
3. Compares entered password with stored hash
4. If match: generates JWT token
5. Returns token + user data to frontend
```

**API Endpoint:** `POST /api/auth/login`
**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "id": "60d5ec49...",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### **C. getMe() - Get Current User**
```javascript
1. Requires valid JWT token (protected route)
2. Extracts user ID from token
3. Returns user information
```

**API Endpoint:** `GET /api/auth/me` (requires token)

---

### **5. middleware/auth.js** - JWT Authentication Middleware

**What it does:** Protects routes that need authentication

```javascript
exports.protect = async (req, res, next) => {
  1. Extracts JWT token from Authorization header
     Format: "Bearer <token>"
  
  2. Verifies token using JWT_SECRET
     → If valid: decoded token gives us user ID
     → If invalid/expired: returns 401 error
  
  3. Finds user in database using ID from token
  
  4. Attaches user object to request (req.user)
  
  5. Calls next() to continue to protected route
}
```

**Flow:**
```
Frontend Request with Token
        ↓
middleware checks "Authorization: Bearer token"
        ↓
Verifies token with JWT_SECRET
        ↓
Gets user ID from token
        ↓
Finds user in database
        ↓
Attaches to req.user
        ↓
Route handler can access req.user
```

**Interview Answer:** "This middleware acts as a security gatekeeper. Only requests with valid JWT tokens can access protected routes. The token is encrypted with a secret key, so only we can verify it. If token is missing/invalid/expired, request is rejected."

---

### **6. routes/auth.js** - API Endpoints

Connects URLs to controller functions:

```javascript
POST   /api/auth/register → register()      (public)
POST   /api/auth/login    → login()         (public)
GET    /api/auth/me       → getMe()         (protected)
```

---

### **7. server.js** - Main Application File

**Startup Flow:**
```javascript
1. Load environment variables from .env
2. Initialize Express app
3. Add middleware:
   - CORS (allow frontend to connect)
   - JSON parsing
   - URL parsing
4. Connect to MongoDB
5. Mount routes
6. Add health check endpoint
7. Start server on PORT 5000
```

---

## 🔐 JWT Authentication Flow (Interview Explanation)

### **What is JWT?**
JSON Web Token - a secure way to pass information between frontend and backend

### **How it works:**

**Registration:**
```
User enters: name, email, password
        ↓
Backend validates + hashes password
        ↓
Saves to database
        ↓
Creates JWT token with user ID
        ↓
Returns token to frontend
        ↓
Frontend stores token in localStorage
```

**Login:**
```
User enters: email, password
        ↓
Backend verifies credentials
        ↓
Creates JWT token
        ↓
Returns token to frontend
        ↓
Frontend stores token in localStorage
```

**Using Token (Protected Routes):**
```
Frontend sends request with header:
Authorization: Bearer <token>
        ↓
Middleware extracts + verifies token
        ↓
Gets user ID from token
        ↓
Finds user in database
        ↓
Allows request to proceed
```

**Token Structure:**
```
JWT = Header.Payload.Signature

Header: { alg: "HS256", typ: "JWT" }
Payload: { id: "60d5ec49...", iat: 1234567, exp: 1234567 }
Signature: encrypted with JWT_SECRET
```

**Why JWT?**
- Stateless: server doesn't need to store sessions
- Secure: cryptographically signed
- Scalable: works across multiple servers
- Mobile-friendly: easy for apps to store and send

---

## 🗄️ MongoDB Connection

**What it does:** Connects backend to MongoDB database

```javascript
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err))
```

**Connection String Breakdown:**
```
mongodb://localhost:27017/study_planner
         ↑        ↑       ↑
      protocol  host    database_name
```

**Database Structure:**
```
MongoDB
└── study_planner (database)
    └── users (collection)
        ├── Document 1: {_id, name, email, password, createdAt}
        ├── Document 2: {_id, name, email, password, createdAt}
        └── Document 3: {_id, name, email, password, createdAt}
```

---

## 🔒 Security Features Implemented

1. **Password Hashing (bcrypt)**
   - Never stores plain passwords
   - Uses salt + multiple rounds
   - Intentionally slow to prevent brute-force

2. **JWT Tokens**
   - Secure cryptographic signature
   - Expiration time (7 days)
   - Can't be forged without secret key

3. **Validation**
   - Email format validation
   - Password minimum length
   - Required field checks
   - Unique email constraint

4. **Environment Variables**
   - Sensitive data not in code
   - Different configs per environment
   - Secret key not hardcoded

5. **CORS**
   - Controlled access from frontend
   - Prevents unauthorized requests

---

## 📊 Data Flow Diagram

```
Frontend (Port 3000)          Backend (Port 5000)         Database (MongoDB)
       ↓                              ↓                           ↓
User Registration Form       authController.register()    Stores hashed password
       ↓                              ↓                           ↓
Sends email, password        Validates + hashes          Creates user document
       ↓                              ↓                           ↓
                             Generates JWT token
       ↓                              ↓
Frontend stores token ←------ Returns token + user
       ↓                              ↓
       │
       └──→ Later: API request with token header
              ↓
              middleware/auth.js verifies token
              ↓
              Allows access to protected routes
```

---

## 🚀 How to Run

### **Install MongoDB (First Time Only)**
Download from: https://www.mongodb.com/try/download/community

### **Start MongoDB**
```bash
# If installed as service, it auto-starts
# Or run mongod manually:
mongod
```

### **Install Backend Dependencies**
```bash
cd backend
npm install
```

### **Start Backend Server**
```bash
npm run dev    # Development mode (auto-restart)
npm start      # Production mode
```

Server will run on: `http://localhost:5000`

### **Check Backend is Working**
```bash
curl http://localhost:5000/api/health
Response: { "message": "Server is running" }
```

---

## 📝 Interview Questions & Answers

**Q1: How do you secure passwords?**
A: "We use bcrypt to hash passwords with a salt before storing. This ensures even if database is compromised, hackers get useless hashed data, not plain passwords. Bcrypt is intentionally slow to prevent brute-force attacks."

**Q2: What is JWT and why use it?**
A: "JWT (JSON Web Token) is a secure token that contains encoded user information. Frontend sends it with each request, backend verifies it using a secret key. Benefits: stateless (no server sessions), secure, scalable across servers, works with mobile apps."

**Q3: How does authentication flow work?**
A: "User provides email/password → Server verifies credentials → Creates JWT token with user ID → Returns token → Frontend stores it → Uses it in requests → Middleware verifies token on protected routes"

**Q4: What is the middleware for?**
A: "Middleware protects routes that need authentication. It checks Authorization header, verifies JWT token, extracts user ID, finds user in database, then allows request to proceed. If token is missing/invalid, request is rejected."

**Q5: Why use environment variables?**
A: "To keep sensitive data (JWT_SECRET, database credentials) out of source code. Different environments (dev/production) need different values. Never commit .env to git."

**Q6: How does password verification work during login?**
A: "We use bcrypt.compare() which compares entered password with stored hash. Even though we don't have the original password, bcrypt can verify the hash matches. This is one-way: we can verify but can't reverse."

**Q7: What about CORS?**
A: "CORS (Cross-Origin Resource Sharing) allows frontend from different domain/port to communicate with backend. Without it, browser blocks requests for security reasons."

---

## 🐛 Common Issues & Solutions

**Issue: "Cannot connect to MongoDB"**
- Make sure MongoDB is running (`mongod` command)
- Check MONGODB_URI in .env matches your setup
- Default: mongodb://localhost:27017/study_planner

**Issue: "Port 5000 already in use"**
- Change PORT in .env
- Or kill process using port: `lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill -9`

**Issue: "Invalid token" on protected routes**
- Check token is sent in Authorization header
- Format: `Authorization: Bearer <token>`
- Make sure JWT_SECRET in .env hasn't changed

---

