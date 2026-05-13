const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db'); 
const Joi = require('joi');
require('dotenv').config();

// =========================
// Validation Schemas
// =========================
const registerSchema = Joi.object({
  FullName: Joi.string().min(3).max(255).required(),
  Username: Joi.string().min(3).max(100).required(),
  Password: Joi.string().min(6).required(),
  Email: Joi.string().email().required(),
  Phone: Joi.string().min(10).max(15).required(),
  Address: Joi.string().required()
});

const loginSchema = Joi.object({
  Username: Joi.string().required(),
  Password: Joi.string().required()
});

// =========================
// Register Member
// =========================
router.post('/register', async (req, res) => {
  try {
    const {
      FullName,
      Email,
      Phone,
      Username,
      Password,
      Address = "N/A"
    } = req.body;

    // 1️⃣ Check username in member
    const [memberCheck] = await pool.query(
      "SELECT * FROM member WHERE Username = ?",
      [Username]
    );

    // 2️⃣ Check username in librarian
    const [librarianCheck] = await pool.query(
      "SELECT * FROM librarian WHERE Username = ?",
      [Username]
    );

    if (memberCheck.length > 0 || librarianCheck.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Username already taken"
      });
    }

    // 3️⃣ Hash password
    const hashedPassword = await bcrypt.hash(Password, 10);

    // 4️⃣ Insert new member
    const [result] = await pool.query(
      `INSERT INTO member 
       (FullName, Email, Phone, Address, Username, Password, RegistrationDate, Status)
       VALUES (?, ?, ?, ?, ?, ?, NOW(), 'ACTIVE')`,
      [FullName, Email, Phone, Address, Username, hashedPassword]
    );

    res.json({
      success: true,
      message: "Member registered successfully",
      userId: result.insertId
    });

  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({
      success: false,
      message: "Registration failed",
      error: err.message
    });
  }
});



// =========================
// Login (Member / Librarian)
// =========================
router.post('/login', async (req, res) => {
  console.log('Login attempt received:', req.body);

  const { Username, Password } = req.body;

  try {
    console.log(`Looking for user: ${Username}`);

    // 1️⃣ ابحثي عن المستخدم أولاً في جدول الأعضاء (members)
    let [rows] = await pool.query(
      'SELECT * FROM member WHERE Username = ?',
      [Username]
    );

    let role = 'Member';
    let isAdmin = false;

    // 2️⃣ لو مش لاقياه… دوري في جدول الأدمن (librarian)
    if (rows.length === 0) {
      console.log('Not found in members, checking librarians…');
      [rows] = await pool.query(
        'SELECT * FROM librarian WHERE Username = ?',
        [Username]
      );
      role = 'Librarian';
      isAdmin = true;
    }

    // 3️⃣ لو برضه مش موجود → غلط
    if (rows.length === 0) {
      console.log('User not found');
      return res.status(400).json({
        success: false,
        message: 'Username or Password incorrect'
      });
    }

    const user = rows[0];
    console.log(`User found: ${user.Username}, Role: ${role}`);

    // 4️⃣ *** مقارنة الباسورد ***
    let isMatch = false;

    if (isAdmin) {
      // لو أدمن → الباسورد مش متشفر → قارن نص
      console.log("Admin detected → comparing plain text password");
      isMatch = (Password === user.Password);
    } else {
      // لو Member → الباسورد متشفر → bcrypt
      console.log("Member detected → comparing hashed password with bcrypt");
      isMatch = await bcrypt.compare(Password, user.Password);
    }

    console.log(`Password match: ${isMatch}`);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Username or Password incorrect'
      });
    }

    // 5️⃣ إنشاء التوكن
    const tokenPayload = {
      id: user.MemberID || user.LibrarianID,
      role: role,
      username: user.Username,
      name: user.FullName
    };

    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET || 'supersecretkey123',
      { expiresIn: '1d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token: token,
      user: {
        id: user.MemberID || user.LibrarianID,
        username: user.Username,
        role: role,
        name: user.FullName
      }
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({
      success: false,
      message: 'Database error',
      error: err.message
    });
  }
});


// =========================
// تسجيل الدخول السريع للاختبار (دون تشفير)
// =========================
router.post('/quick-login', async (req, res) => {
  const { Username, Password } = req.body;
  
  console.log('Quick login attempt:', { Username });
  
  try {
    // ابحثي مباشرة في librarian أولاً
    let [rows] = await pool.query(
      'SELECT * FROM librarian WHERE Username = ? AND Password = ?', 
      [Username, Password]
    );
    
    let role = 'Librarian';
    
    // إذا لم تجدي في librarian، ابحثي في member
    if (rows.length === 0) {
      console.log('Not found in librarian, checking members...');
      [rows] = await pool.query(
        'SELECT * FROM member WHERE Username = ? AND Password = ?', 
        [Username, Password]
      );
      role = 'Member';
    }
    
    // إذا لم تجدي في أي مكان
    if (rows.length === 0) {
      console.log('User not found in quick login');
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
    
    const user = rows[0];
    console.log(`Quick login user found: ${user.Username}, Role: ${role}`);
    
    // إنشاء التوكن
    const tokenPayload = {
      id: user.MemberID || user.LibrarianID,
      role: role,
      username: user.Username,
      name: user.FullName
    };

    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET || 'supersecretkey123',
      { expiresIn: '1d' }
    );
    
    res.json({ 
      success: true, 
      message: 'Login successful (quick)', 
      token: token,
      user: {
        id: user.MemberID || user.LibrarianID,
        username: user.Username,
        role: role,
        name: user.FullName,
        email: user.Email || null
      }
    });
  } catch (err) {
    console.error('Quick login error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Login failed', 
      error: err.message 
    });
  }
});

// =========================
// Test endpoint لفحص البيانات
// =========================
router.get('/test-users', async (req, res) => {
  try {
    const [librarians] = await pool.query('SELECT * FROM librarian');
    const [members] = await pool.query('SELECT * FROM member LIMIT 5');
    
    res.json({
      success: true,
      librarians: librarians,
      members: members.map(m => ({
        id: m.MemberID,
        username: m.Username,
        name: m.FullName,
        password: m.Password ? '********' : 'NULL'
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;