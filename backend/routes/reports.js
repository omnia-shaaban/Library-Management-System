const express = require('express');
const router = express.Router();
const reportService = require('../services/reportService');

// GET /reports/stats
router.get('/stats', async (req, res) => {
    try {
        const data = await reportService.getLibraryStats();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /reports/most-borrowed
router.get('/most-borrowed', async (req, res) => {
    try {
        const data = await reportService.getMostBorrowedBooks();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /reports/top-members
router.get('/top-members', async (req, res) => {
    try {
        const data = await reportService.getTopMembers();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /reports/overdue
router.get('/overdue', async (req, res) => {
    try {
        const data = await reportService.getOverdueReport();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /reports/full
router.get('/full', async (req, res) => {
    try {
        const stats = await reportService.getLibraryStats();
        const mostBorrowed = await reportService.getMostBorrowedBooks();
        const topMembers = await reportService.getTopMembers();

        res.json({
            success: true,
            data: {
                stats,
                mostBorrowed,
                topMembers
            }
        });

    } catch (err) {
        console.error("Report error:", err);
        res.status(500).json({ success: false, error: err.message });
    }
});


module.exports = router;
