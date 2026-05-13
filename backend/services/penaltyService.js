const { Penalty, Payment, Member } = require('../models');

class PenaltyService {

    async addPenalty(memberId, amount, reason) {
        return await Penalty.create({
            MemberID: memberId,
            Amount: amount,
            Reason: reason,
            Status: 'Pending'
        });
    }

   async payPenalty(penaltyId, amount, librarianId) {

    if (!librarianId) throw new Error("LibrarianID is required");

    const penalty = await Penalty.findByPk(penaltyId);
    if (!penalty) throw new Error('Penalty not found');

    const payment = await Payment.create({
        PenaltyID: penaltyId,
        AmountPaid: amount,
        PaymentDate: new Date(),
        LibrarianID: librarianId
    });

    const remaining = parseFloat(penalty.Amount) - amount;

    if (remaining <= 0) {
        penalty.Status = 'Paid';
    }

    await penalty.save();

    return payment;
}


    async getMemberPenalties(memberId) {
        return await Penalty.findAll({
            where: { MemberID: memberId },
            include: [{
                model: Payment,
                as: 'payments',
                attributes: ['AmountPaid', 'PaymentDate']
            }]
        });
    }

    async waivePenalty(penaltyId) {
        const penalty = await Penalty.findByPk(penaltyId);
        if (!penalty) throw new Error('Penalty not found');

        penalty.Status = 'Waived';
        penalty.Amount = 0;
        await penalty.save();

        return penalty;
    }
}

module.exports = new PenaltyService();
