const { Reservation, Book, Copy, Member } = require('../models');

class ReservationService {

    async reserveBook(memberId, bookId) {
        // Check if book has available copies
        const availableCopies = await Copy.count({
            where: {
                BookID: bookId,
                Status: 'Available'
            }
        });

        if (availableCopies === 0) {
            throw new Error('No available copies for reservation');
        }

        // Check if member already has pending reservation
        const existingReservation = await Reservation.findOne({
            where: {
                MemberID: memberId,
                BookID: bookId,
                Status: 'Pending'
            }
        });

        if (existingReservation) {
            throw new Error('Member already has a pending reservation for this book');
        }

        // Create reservation
        return await Reservation.create({
            MemberID: memberId,
            BookID: bookId,
            Status: 'Pending'
        });
    }

    async cancelReservation(reservationId) {
        const reservation = await Reservation.findByPk(reservationId);
        if (!reservation) throw new Error('Reservation not found');

        reservation.Status = 'Cancelled';
        await reservation.save();
        
        return reservation;
    }

    async processNextReservation(bookId) {
        const nextReservation = await Reservation.findOne({
            where: {
                BookID: bookId,
                Status: 'Pending'
            },
            order: [['ReservationDate', 'ASC']]
        });

        if (!nextReservation) {
            return null;
        }

        // Mark as completed
        nextReservation.Status = 'Completed';
        await nextReservation.save();

        return nextReservation;
    }
}

module.exports = new ReservationService();
