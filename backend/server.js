require('dotenv').config({ path: './.env' });
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;

// استخدمي models فقط
require('./models');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/books', require('./routes/books'));
app.use('/api/members', require('./routes/members'));
app.use('/api/loans', require('./routes/loan'));
app.use('/api/penalties', require('./routes/penalty'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/reports', require('./routes/reports'));

// إضافة routes أساسية للمشروع
app.get('/api/members', async (req, res) => {
    try {
        const pool = require('./db');
        const [members] = await pool.query(`
            SELECT m.*, 
                   COUNT(DISTINCT l.LoanID) as Loans,
                   COALESCE(SUM(p.Amount - p.AmountPaid), 0) as Fines
            FROM member m
            LEFT JOIN loan l ON m.MemberID = l.MemberID AND l.ReturnDate IS NULL
            LEFT JOIN penalty p ON m.MemberID = p.MemberID AND p.Status = 'Unpaid'
            GROUP BY m.MemberID
            ORDER BY m.RegistrationDate DESC
        `);
        res.json({ success: true, data: members });
    } catch (error) {
        console.error('Error fetching members:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Route لتغيير حالة العضو
app.put('/api/members/:id/toggle', async (req, res) => {
    try {
        const pool = require('./db');
        const { id } = req.params;
        
        // الحصول على الحالة الحالية
        const [current] = await pool.query(
            'SELECT Status FROM member WHERE MemberID = ?',
            [id]
        );
        
        if (current.length === 0) {
            return res.status(404).json({ success: false, message: 'Member not found' });
        }
        
        const newStatus = current[0].Status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        
        await pool.query(
            'UPDATE member SET Status = ? WHERE MemberID = ?',
            [newStatus, id]
        );
        
        res.json({ 
            success: true, 
            message: 'Member status updated',
            newStatus: newStatus
        });
    } catch (error) {
        console.error('Error toggling member status:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Route للإحصائيات
app.get('/api/reports/stats', async (req, res) => {
    try {
        const pool = require('./db');
        
        // إجمالي الكتب
        const [booksResult] = await pool.query('SELECT COUNT(*) as count FROM book');
        const totalBooks = booksResult[0].count;
        
        // إجمالي الأعضاء
        const [membersResult] = await pool.query('SELECT COUNT(*) as count FROM member WHERE Status = "ACTIVE"');
        const totalMembers = membersResult[0].count;
        
        // الكتب المستعارة حالياً
        const [loansResult] = await pool.query(`
            SELECT COUNT(*) as count 
            FROM loan 
            WHERE ReturnDate IS NULL
        `);
        const borrowedBooks = loansResult[0].count;
        
        // الكتب المتأخرة
        const [overdueResult] = await pool.query(`
            SELECT COUNT(*) as count 
            FROM loan 
            WHERE ReturnDate IS NULL AND DueDate < CURDATE()
        `);
        const overdueBooks = overdueResult[0].count;
        
        res.json({
            success: true,
            data: {
                totalBooks,
                totalMembers,
                borrowedBooks,
                overdueBooks
            }
        });
    } catch (err) {
        console.error('Error fetching stats:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// Route للكتب المتاحة
app.get('/api/books/available', async (req, res) => {
    try {
        const pool = require('./db');
        const [books] = await pool.query(`
            SELECT b.*, 
                   COUNT(c.CopyID) as available_copies
            FROM book b
            JOIN copy c ON b.BookID = c.BookID
            WHERE c.Status = 'Available'
            GROUP BY b.BookID
            HAVING available_copies > 0
            ORDER BY b.Title
        `);
        res.json({ success: true, data: books });
    } catch (error) {
        console.error('Error fetching available books:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Route للأعضاء النشطين
app.get('/api/members/active', async (req, res) => {
    try {
        const pool = require('./db');
        const [members] = await pool.query(`
            SELECT * FROM member 
            WHERE Status = 'ACTIVE'
            ORDER BY FullName
        `);
        res.json({ success: true, data: members });
    } catch (error) {
        console.error('Error fetching active members:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Route للإعارات النشطة
app.get('/api/loans/active', async (req, res) => {
    try {
        const pool = require('./db');
        const [loans] = await pool.query(`
            SELECT l.*, 
                   m.FullName as member_name,
                   b.Title as book_title
            FROM loan l
            JOIN member m ON l.MemberID = m.MemberID
            JOIN copy c ON l.CopyID = c.CopyID
            JOIN book b ON c.BookID = b.BookID
            WHERE l.ReturnDate IS NULL
            ORDER BY l.DueDate ASC
        `);
        res.json({ success: true, data: loans });
    } catch (error) {
        console.error('Error fetching active loans:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});
// في server.js بعد express.json()
app.use(express.json({ 
    limit: '10mb',
    verify: (req, res, buf) => {
        try {
            JSON.parse(buf);
        } catch (e) {
            console.error('Invalid JSON received:', e.message);
            res.status(400).json({ 
                success: false, 
                error: 'Invalid JSON format' 
            });
        }
    }
}));

// Routes بسيطة
app.get('/', (req, res) => {
    res.send('Library API is running...');
});

app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📚 Available APIs:`);
    console.log(`   POST /api/auth/login`);
    console.log(`   POST /api/auth/register`);
    console.log(`   GET  /api/books`);
    console.log(`   GET  /api/members`);
    console.log(`   GET  /api/loans/active`);
    console.log(`   GET  /api/reports/stats`);
});