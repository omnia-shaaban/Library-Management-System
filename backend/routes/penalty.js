const express = require('express');
const router = express.Router();
const penaltyService = require('../services/penaltyService');

// Add penalty
router.post('/', async (req, res) => {
    try {
        const { memberId, amount, reason } = req.body;
        const penalty = await penaltyService.addPenalty(memberId, amount, reason);
        res.json(penalty);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Pay penalty
router.post('/:penaltyId/pay', async (req, res) => {
    try {
        const { amount, librarianId } = req.body;
        const payment = await penaltyService.payPenalty(
            req.params.penaltyId,
            amount,
            librarianId
        );
        res.json(payment);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});


// Waive penalty
router.post('/:penaltyId/waive', async (req, res) => {
    try {
        const result = await penaltyService.waivePenalty(req.params.penaltyId);
        res.json(result);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Get member penalties
router.get('/member/:memberId', async (req, res) => {
    try {
        const penalties = await penaltyService.getMemberPenalties(req.params.memberId);
        res.json(penalties);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;
