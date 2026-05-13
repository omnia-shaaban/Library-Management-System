const { Loan, Copy, Member, Book, Penalty, Librarian, sequelize } = require('../models');
const { Op } = require('sequelize');

class LoanService {

    // services/loanService.js (تعديل داخل الكلاس LoanService)
async borrowBook(memberId, bookId, librarianId = 1) {
  const transaction = await sequelize.transaction();
  try {
    const availableCopy = await Copy.findOne({
      where: { BookID: bookId, Status: 'Available' },
      transaction
    });

    if (!availableCopy) throw new Error('No available copies');

    const member = await Member.findByPk(memberId, { transaction });
    if (!member) throw new Error('Member not found');
    if (member.Status === 'SUSPENDED') throw new Error('Member is suspended');

    const due = new Date();
    due.setDate(due.getDate() + 14);

    const loan = await Loan.create({
      MemberID: memberId,
      CopyID: availableCopy.CopyID,
      LibrarianID: librarianId,
      DueDate: due.toISOString().split('T')[0]
    }, { transaction });

    await availableCopy.update({ Status: 'Loaned' }, { transaction });

    await transaction.commit();

    // بعد الـ commit نجيب الـ loan مع العلاقات عشان نردها للفرونت
    const loanWithRelations = await Loan.findByPk(loan.LoanID, {
      include: [
        { model: Copy, as: 'copy', include: [{ model: Book, as: 'book' }] },
        { model: Member, as: 'member' }
      ]
    });

    return loanWithRelations;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}

// جلب كل القروض النشطة (جميع الأعضاء)
async getAllActiveLoans() {
  return await Loan.findAll({
    where: { ReturnDate: null },
    include: [
      { model: Copy, as: 'copy', include: [{ model: Book, as: 'book', attributes: ['Title'] }] },
      { model: Member, as: 'member', attributes: ['FullName', 'MemberID'] }
    ],
    order: [['LoanDate', 'DESC']]
  });
}


    async returnBook(loanId) {
        const transaction = await sequelize.transaction();

        try {
            const loan = await Loan.findByPk(loanId, {
                include: [{ model: Copy, as: 'copy' }],
                transaction
            });

            if (!loan) throw new Error('Loan not found');
            if (loan.ReturnDate) throw new Error('Already returned');

            // تاريخ الإرجاع
            const today = new Date().toISOString().split('T')[0];
            await loan.update({ ReturnDate: today }, { transaction });

            // اجعل النسخة Available
            await loan.copy.update({ Status: 'Available' }, { transaction });

            // غرامة التأخير
            const fee = await this.calculateLateFee(loanId);

            if (fee > 0) {
                await Penalty.create({
                    MemberID: loan.MemberID,
                    Amount: fee,
                    Reason: `Late return for loan ${loanId}`
                }, { transaction });
            }

            await transaction.commit();
            return { success: true, lateFee: fee };

        } catch (err) {
            await transaction.rollback();
            throw err;
        }
    }


    async calculateLateFee(loanId) {
        const loan = await Loan.findByPk(loanId);
        if (!loan) throw new Error('Loan not found');

        const due = new Date(loan.DueDate);
        const returned = new Date(loan.ReturnDate || new Date());

        const diff = Math.floor((returned - due) / (1000 * 60 * 60 * 24));
        return diff > 0 ? diff * 5 : 0;
    }


    async getActiveLoans(memberId) {
        return Loan.findAll({
            where: {
                MemberID: memberId,
                ReturnDate: null
            },
            include: [
                {
                    model: Copy,
                    as: 'copy',
                    include: [
                        {
                            model: Book,
                            as: 'book',   // لازم
                            attributes: ['Title']
                        }
                    ]

                }
            ]
        });
    }

    async renewLoan(loanId) {
        const loan = await Loan.findByPk(loanId);
        if (!loan) throw new Error('Loan not found');

        const newDate = new Date(loan.DueDate);
        newDate.setDate(newDate.getDate() + 14);

        loan.DueDate = newDate.toISOString().split('T')[0];
        return loan.save();
    }
}

module.exports = new LoanService();
