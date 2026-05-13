const { Book, Member, Loan, Copy, sequelize } = require('../models');
const { Op } = require('sequelize');

class ReportService {

    // 📌 1) إحصائيات عامة
    async getLibraryStats() {
        const totalBooks = await Book.count();
        const totalMembers = await Member.count();
        const borrowedBooks = await Loan.count({ where: { ReturnDate: null } });
        const overdueBooks = await Loan.count({
            where: {
                ReturnDate: null,
                DueDate: { [Op.lt]: new Date() }
            }
        });

        return {
            totalBooks,
            totalMembers,
            borrowedBooks,
            overdueBooks
        };
    }

    // 📌 2) أكثر الكتب استعارة
    async getMostBorrowedBooks(limit = 10) {
        return await Book.findAll({
            attributes: [
                'BookID',
                'Title',
                // count loans through copies
                [sequelize.literal('COUNT(`copies->loans`.`LoanID`)'), 'borrowCount']
            ],
            include: [
                {
                    model: Copy,
                    as: 'copies',
                    attributes: [],
                    include: [
                        {
                            model: Loan,
                            as: 'loans',
                            attributes: []
                        }
                    ]
                }
            ],
            group: ['Book.BookID'],
            order: [[sequelize.literal('borrowCount'), 'DESC']],
            limit,
            subQuery: false
        });
    }

    // 📌 3) أكثر الأعضاء استعارة
    async getTopMembers(limit = 10) {
        return await Member.findAll({
            attributes: [
                'MemberID',
                'FullName',
                // count member loans
                [sequelize.literal('COUNT(`loans`.`LoanID`)'), 'loanCount']
            ],
            include: [
                {
                    model: Loan,
                    as: 'loans',
                    attributes: []
                }
            ],
            group: ['Member.MemberID'],
            order: [[sequelize.literal('loanCount'), 'DESC']],
            limit,
            subQuery: false
        });
    }

    // 📌 4) تقرير الكتب المتأخرة
    async getOverdueReport() {
        return await Loan.findAll({
            where: {
                ReturnDate: null,
                DueDate: { [Op.lt]: new Date() }
            },
            include: [
                {
                    model: Member,
                    as: 'member',
                    attributes: ['FullName', 'Email']
                },
                {
                    model: Copy,
                    as: 'copy',
                    include: [
                        {
                            model: Book,
                            as: 'book',
                            attributes: ['Title']
                        }
                    ]
                }
            ],
            order: [['DueDate', 'ASC']]
        });
    }
}

module.exports = new ReportService();
