# 🎓 BACKEND EXPLANATION - INTERVIEW READY

## What I Created For You

### Complete Backend Structure:
```
backend/
├── server.js                    ← Main entry point
├── .env                         ← Configuration file
├── package.json                 ← Dependencies list
├── README.md                    ← Detailed documentation
│
├── models/
│   └── User.js                 ← Database schema
│
├── controllers/
│   └── authController.js       ← Business logic
│
├── middleware/
│   └── auth.js                 ← JWT verification
│
└── routes/
    └── auth.js                 ← API endpoints
```

---

## 📚 EACH FILE EXPLANATION

### 1️⃣ package.json
**Purpose:** Lists all dependencies your backend needs

```json
{
  "dependencies": {
    "express": "^4.18.2",          // Web framework
    "mongoose": "^7.0.0",          // MongoDB connection
    "bcryptjs": "^2.4.3",          // Password hashing
    "jsonwebtoken": "^9.0.0",      // JWT token creation
    "dotenv": "^16.0.3",           // Environment variables
    "cors": "^2.8.5"               // Cross-origin requests
  }
}
```

**Interview Answer:**
"The dependencies are carefully chosen for security and functionality:
- **Express** is a lightweight web framework for creating API endpoints
- **Mongoose** provides elegant MongoDB object modeling
- **bcryptjs** securely hashes passwords with salt rounds
- **jsonwebtoken** creates and verifies secure JWT tokens
- **dotenv** loads sensitive config from .env file
- **cors** allows frontend from different port to communicate"

---

### 2️⃣ .env (Configuration)
**Purpose:** Stores sensitive data that should NOT be in git

```
MONGODB_URI=mongodb://localhost:27017/study_planner
PORT=5000
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d
```

**Why separate file?**
- Never commit to git (add to .gitignore)
- Different values for dev/production/staging
- Keeps passwords and secrets safe
- Easy to change without editing code

**Interview Answer:**
"Environment variables store sensitive data outside the codebase. This follows the 12-factor app principle. Database credentials, API keys, and secrets should never be in source code. In production, I'd set these through deployment platform (Heroku, AWS, etc.)"

---

### 3️⃣ models/User.js
**Purpose:** Defines how user data is structured in MongoDB

```javascript
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  createdAt: { type: Date, default: Date.now }
});
```

**Key Features:**

#### **Pre-save Password Hashing:**
```javascript
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```

**What it does:**
- Runs BEFORE document saves to database
- Only hashes if password was changed
- Uses bcrypt with 10 salt rounds
- Result: password becomes: `$2a$10$...` (40+ chars)

**Why?**
- Never store plain passwords in database!
- If hacked, attackers only get useless hashes
- Bcrypt is slow (intentional) to prevent brute-force

#### **Password Comparison Method:**
```javascript
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
```

**Usage:**
```javascript
const user = await User.findOne({ email });
const isMatch = await user.matchPassword(enteredPassword);
if (isMatch) { /* password correct */ }
```

**Interview Answer:**
"The User model defines the schema with validation. Critical part is password hashing with bcrypt. We use a pre-save middleware hook that automatically hashes the password before saving. The matchPassword method safely compares entered password with the hash without storing the plain password."

---

### 4️⃣ controllers/authController.js
**Purpose:** Contains all authentication business logic

#### **A. register() Function**
```javascript
exports.register = async (req, res) => {
  try {
    // 1. Get data from request
    const { name, email, password } = req.body;

    // 2. Validate data
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields required' });
    }

    // 3. Check if user exists (email unique)
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // 4. Create new user
    user = new User({ name, email, password });
    await user.save(); // Password hashed automatically here

    // 5. Create JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });

    // 6. Return token + user
    res.status(201).json({
      token,
      user: { id: user._id, name, email }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

**Flow:**
```
User submits form
     ↓
Validate input (required fields, password length)
     ↓
Check email not already used
     ↓
Create User object
     ↓
Save to MongoDB (password auto-hashes)
     ↓
Generate JWT token with user ID
     ↓
Return token to frontend
     ↓
Frontend stores in localStorage
```

#### **B. login() Function**
```javascript
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    // 2. Find user (include password field)
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 3. Compare passwords
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 4. Create token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });

    // 5. Return token
    res.status(200).json({ token, user: { id: user._id, name: user.name, email } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

**Flow:**
```
User enters email + password
     ↓
Validate inputs
     ↓
Find user by email
     ↓
Compare entered password with hash
     ↓
If match: generate token
     ↓
Return token
     ↓
Frontend uses token for future requests
```

#### **C. getMe() Function**
```javascript
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get user' });
  }
};
```

**Note:** `req.user` is set by auth middleware

**Interview Answer:**
"The controller handles the core authentication logic. Register validates input, checks for duplicate emails, creates a new user (password auto-hashes), and returns a JWT token. Login verifies credentials using bcrypt comparison and returns a token. The token contains the user ID and is cryptographically signed with our secret key, making it impossible to forge."

---

### 5️⃣ middleware/auth.js
**Purpose:** Protects routes that need authentication

```javascript
exports.protect = async (req, res, next) => {
  try {
    // 1. Extract token from header
    let token;
    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
      // Splits "Bearer eyJhbGc..." into ["Bearer", "eyJhbGc..."]
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // 2. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // If verification fails, throws error
    // If success: decoded = { id: "60d5ec49...", iat: 1234567, exp: 1234567 }

    // 3. Get user from database
    req.user = await User.findById(decoded.id);
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // 4. Continue to next middleware/route
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized' });
  }
};
```

**How it protects routes:**
```javascript
// Without middleware:
router.get('/profile', getProfile); // Anyone can access

// With middleware:
router.get('/profile', protect, getProfile); // Only with valid token
```

**Token Verification Process:**
```
Request with header: Authorization: Bearer eyJhbGc...
                                            ↓
Middleware extracts token: eyJhbGc...
                                            ↓
Middleware verifies with JWT_SECRET
                                            ↓
If valid: Gets user ID from token
          Finds user in database
          Attaches to req.user
          Calls next()
                                            ↓
Route handler executes with req.user available

If invalid/expired: Returns 401 error
```

**Interview Answer:**
"The auth middleware acts as a security gatekeeper for protected routes. It extracts the JWT token from the Authorization header, verifies it using our secret key, decodes the user ID, finds the user in database, and attaches it to the request object. If token is missing, invalid, or expired, access is denied. This ensures only authenticated users can access protected endpoints."

---

### 6️⃣ routes/auth.js
**Purpose:** Maps URLs to controller functions

```javascript
const router = express.Router();

// Public routes (no authentication needed)
router.post('/register', register);  // POST /api/auth/register
router.post('/login', login);        // POST /api/auth/login

// Protected routes (require authentication)
router.get('/me', protect, getMe);   // GET /api/auth/me

module.exports = router;
```

**Endpoint Summary:**
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Create new user |
| POST | `/api/auth/login` | ❌ | User login |
| GET | `/api/auth/me` | ✅ | Get current user |

---

### 7️⃣ server.js
**Purpose:** Main application file that starts everything

```javascript
require('dotenv').config(); // Load .env variables

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// 1. Add middleware
app.use(cors());                      // Enable cross-origin requests
app.use(express.json());              // Parse JSON requests
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded

// 2. Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB error:', err);
    process.exit(1);
  });

// 3. Mount routes
app.use('/api/auth', require('./routes/auth'));

// 4. Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server running' });
});

// 5. Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
```

**Startup Process:**
```
Load .env file
     ↓
Initialize Express app
     ↓
Add middleware (CORS, JSON parsing)
     ↓
Connect to MongoDB
     ↓
Mount routes (/api/auth)
     ↓
Start server on port 5000
     ↓
Ready to receive requests
```

**Interview Answer:**
"The server.js file is the application entry point. It loads environment variables, initializes Express, connects to MongoDB, and mounts all routes. The middleware stack handles CORS and JSON parsing. The server is designed to be stateless and scalable."

---

## 🔐 COMPLETE AUTHENTICATION FLOW (For Interviews)

### Step-by-Step:

**1. User Registration:**
```
Frontend: Submit {name, email, password}
          ↓
Backend:  POST /api/auth/register
          ↓
Controller: Validate inputs
           Check email not used
           Create User with hashed password
           Generate JWT token
           Return token + user
          ↓
Frontend: Store token in localStorage
         Navigate to login page
```

**2. User Login:**
```
Frontend: Submit {email, password}
          ↓
Backend:  POST /api/auth/login
          ↓
Controller: Find user by email
           Compare password with hash
           Generate JWT token
           Return token + user
          ↓
Frontend: Store token in localStorage
         Navigate to dashboard
```

**3. Accessing Protected Route:**
```
Frontend: Make request with header:
          Authorization: Bearer <token>
          ↓
Backend:  Request arrives at route
          ↓
Middleware: Extract token
           Verify token (check signature, expiration)
           Get user ID from token payload
           Find user in database
           Attach user to request object
           Call next()
          ↓
Controller: Execute route handler
           Access user via req.user
           Return protected data
          ↓
Frontend: Receive response with user data
```

---

## 🎯 KEY CONCEPTS FOR INTERVIEWS

### 1. JWT (JSON Web Token)
- Three-part token: Header.Payload.Signature
- Header: Algorithm type (HS256)
- Payload: User ID + expiration time
- Signature: Encrypted with JWT_SECRET
- Stateless: Server doesn't store sessions
- Can't be forged without secret key

### 2. Password Hashing with Bcrypt
- One-way encryption
- Uses salt (random data) + multiple rounds
- Intentionally slow to prevent brute-force
- Can verify without storing original password
- Even if database is breached, passwords are useless

### 3. Middleware
- Functions that run before route handlers
- Can access req, res, next
- Can modify request/response
- Can stop request (return error)
- Can pass to next middleware (call next())

### 4. MongoDB with Mongoose
- Document-based database (like JSON objects)
- Schema defines structure
- Pre-save hooks run before saving
- Methods extend document functionality
- Unique constraint prevents duplicate emails

### 5. CORS (Cross-Origin Resource Sharing)
- Security feature of browsers
- Frontend on port 3000, backend on port 5000 = different origins
- Without CORS: browser blocks requests
- With CORS: server explicitly allows cross-origin requests

---

## 📊 Data Flow Diagram

```
┌─────────────────┐
│   Frontend      │
│  (React)        │
│ Port 5173       │
└────────┬────────┘
         │
         │ HTTP Request with Token
         │ POST /api/auth/register
         │ or /login
         ↓
┌─────────────────┐
│   Backend       │
│  (Node/Express) │
│  Port 5000      │
│                 │
│  ┌───────────┐  │
│  │  Routes   │  │
│  └─────┬─────┘  │
│        │        │
│  ┌─────v─────┐  │
│  │Controller │  │
│  └─────┬─────┘  │
│        │        │
│  ┌─────v─────┐  │
│  │ Middleware│  │ (JWT verification)
│  └─────┬─────┘  │
│        │        │
│  ┌─────v─────┐  │
│  │  Models   │  │
│  └─────┬─────┘  │
│        │        │
└────────┼────────┘
         │
         │ Query/Save
         ↓
    ┌────────────┐
    │  MongoDB   │
    │ Database   │
    │            │
    │ ┌────────┐ │
    │ │ users  │ │ (collection)
    │ │ schema │ │ with encrypted passwords
    │ └────────┘ │
    └────────────┘
```

---

## 💡 Interview Q&A

**Q: How do you secure user passwords?**
A: "I hash passwords using bcrypt before storing. Bcrypt uses a random salt and 10 rounds to make the hash computationally expensive. This means even if the database is compromised, attackers can't easily crack passwords. Password verification uses bcrypt.compare(), which safely compares the entered password with the hash without exposing the original."

**Q: How does JWT authentication work?**
A: "After successful login, I generate a JWT token containing the user ID. The token is cryptographically signed using a secret key. Frontend stores it and includes it in the Authorization header for future requests. Backend verifies the signature using the same secret key—if valid, the token hasn't been tampered with. This is stateless: no server-side session storage needed."

**Q: What is the difference between authentication and authorization?**
A: "Authentication is verifying who you are (login/password). Authorization is checking what you're allowed to do (which routes/resources). My middleware handles both: it first authenticates the token, then allows access to protected routes."

**Q: Why use environment variables?**
A: "Sensitive data like JWT_SECRET should never be in source code. It could be leaked on GitHub. Environment variables are set at deployment time and kept secure. Different environments (dev/production) need different values."

**Q: How does password hashing work?**
A: "Hashing is one-way encryption. You can verify a password against a hash, but can't reverse the hash to get the original password. I use bcrypt with salt (random data) and 10 rounds, making it intentionally slow to prevent brute-force attacks."

---

## ✅ Summary

You now have a **production-ready backend** with:

✅ **User Registration** - Create new accounts  
✅ **User Login** - Verify credentials  
✅ **JWT Authentication** - Secure token-based auth  
✅ **Password Hashing** - Passwords encrypted with bcrypt  
✅ **Protected Routes** - Middleware prevents unauthorized access  
✅ **MongoDB Database** - Persistent user storage  
✅ **Error Handling** - Proper validation and error messages  
✅ **CORS Enabled** - Frontend can communicate with backend  

**Ready for interviews!** 🚀

