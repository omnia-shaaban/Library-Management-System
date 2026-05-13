const bookService = require('./bookService');
const memberService = require('./memberService');
const loanService = require('./loanService');
const reservationService = require('./reservationService');
const penaltyService = require('./penaltyService');
const reportService = require('./reportService');

module.exports = {
    // Book Use Cases
    searchBooks: bookService.searchBooks,
    addBook: bookService.addBook,
    updateBook: bookService.updateBook,
    getBookDetails: bookService.getBookDetails,
    addBookCopy: bookService.addBookCopy,

    // Member Use Cases
    registerMember: memberService.registerMember,
    updateMember: memberService.updateMember,
    suspendMember: memberService.suspendMember,
    activateMember: memberService.activateMember,
    getMemberDetails: memberService.getMemberDetails,
    getMemberFines: memberService.getMemberFines,

    // Loan Use Cases
    borrowBook: loanService.borrowBook,
    returnBook: loanService.returnBook,
    calculateLateFee: loanService.calculateLateFee,
    renewLoan: loanService.renewLoan,
    getOverdueLoans: loanService.getOverdueLoans,

    // Reservation Use Cases
    reserveBook: reservationService.reserveBook,
    cancelReservation: reservationService.cancelReservation,
    processNextReservation: reservationService.processNextReservation,

    // Penalty Use Cases
    addPenalty: penaltyService.addPenalty,
    payPenalty: penaltyService.payPenalty,
    getMemberPenalties: penaltyService.getMemberPenalties,
    waivePenalty: penaltyService.waivePenalty,

    // Report Use Cases
    getLibraryStats: reportService.getLibraryStats,
    getMostBorrowedBooks: reportService.getMostBorrowedBooks,
    getTopMembers: reportService.getTopMembers,
    getOverdueReport: reportService.getOverdueReport
};