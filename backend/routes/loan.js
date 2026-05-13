const express = require('express');
const router = express.Router();
const loanService = require('../services/loanService');

const { Loan, Member, Copy, Book, Librarian } = require('../models');
const { Op } = require('sequelize');

/* -----------------------------------------------------
     Borrow Book
----------------------------------------------------- */
router.post('/borrow', async (req, res) => {
    try {
        const { MemberID, BookID, LibrarianID } = req.body;

        const loan = await loanService.borrowBook(
            MemberID,
            BookID,
            LibrarianID || 1
        );

        res.json({ success: true, data: loan });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});


/* -----------------------------------------------------
     Get ALL Active Loans
----------------------------------------------------- */
router.get('/active', async (req, res) => {
    try {
        const loans = await Loan.findAll({
            where: { ReturnDate: null },
            include: [
                {
                    model: Member,
                    as: 'member',
                    attributes: ['MemberID', 'FullName', 'Email']
                },
                {
                    model: Copy,
                    as: 'copy',
                    include: [
                        {
                            model: Book,
                            as: 'book',
                            attributes: ['BookID', 'Title', 'ISBN']
                        }
                    ]
                },
                {
                    model: Librarian,
                    as: 'librarian',
                    attributes: ['LibrarianID', 'FullName']
                }
            ],
            order: [['DueDate', 'ASC']]
        });

        res.json({ success: true, data: loans });

    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});


/* -----------------------------------------------------
     Get Active Loans For Specific Member
----------------------------------------------------- */
router.get('/active/:memberId', async (req, res) => {
    try {
        const loans = await loanService.getActiveLoans(req.params.memberId);
        res.json({ success: true, data: loans });

    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});


/* -----------------------------------------------------
     Get Loans By Status (active / returned)
----------------------------------------------------- */
router.get('/status/:status', async (req, res) => {
    try {
        const { status } = req.params;
        let whereClause = {};

        if (status === 'active') whereClause.ReturnDate = null;
        else if (status === 'returned') whereClause.ReturnDate = { [Op.not]: null };

        const loans = await Loan.findAll({
            where: whereClause,
            include: [
                {
                    model: Member,
                    as: 'member',
                    attributes: ['MemberID', 'FullName', 'Email']
                },
                {
                    model: Copy,
                    as: 'copy',
                    include: [
                        {
                            model: Book,
                            as: 'book',
                            attributes: ['BookID', 'Title']
                        }
                    ]
                }
            ],
            order: [['LoanDate', 'DESC']]
        });

        res.json({ success: true, data: loans });

    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});


/* -----------------------------------------------------
     Return Book
----------------------------------------------------- */
router.post('/return/:loanId', async (req, res) => {
    try {
        const result = await loanService.returnBook(req.params.loanId);
        res.json({ success: true, data: result });

    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});


/* -----------------------------------------------------
     Renew Loan
----------------------------------------------------- */
router.post('/renew/:loanId', async (req, res) => {
    try {
        const loan = await loanService.renewLoan(req.params.loanId);
        res.json({ success: true, data: loan });

    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});

module.exports = router;
