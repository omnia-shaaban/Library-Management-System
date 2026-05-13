const express = require('express');
const router = express.Router();
const ReservationService = require('../services/reservationService');

// Reserve book
router.post('/reserve', async (req, res) => {
    try {
        const { memberId, bookId } = req.body;
        const reservation = await ReservationService.reserveBook(memberId, bookId);
        res.json(reservation);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Cancel reservation
router.put('/cancel/:id', async (req, res) => {
    try {
        const reservation = await ReservationService.cancelReservation(req.params.id);
        res.json(reservation);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Process next reservation for a book
router.post('/process-next/:bookId', async (req, res) => {
    try {
        const result = await ReservationService.processNextReservation(req.params.bookId);
        res.json(result || { message: "No pending reservations" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;
