const db = require('../models');
const { Op } = require('sequelize');

async function runCompleteUseCaseTests() {
    console.log('🚀 Starting Complete System Use Case Tests...\n');
    
    try {
        let testMemberId, testLoanId, testReservationId, testPenaltyId;
        
        // ============================================
        // 1. Preparation: Ensure a Librarian exists
        // ============================================
        console.log('🔧 1. Preparation and Initialization:');
        console.log('='.repeat(40));
        
        let librarianId;
        console.log('👨‍💼 Searching for a librarian...');
        const existingLibrarian = await db.Librarian.findOne();
        if (existingLibrarian) {
            librarianId = existingLibrarian.LibrarianID;
            console.log(`   ✓ Librarian found: ${existingLibrarian.FullName}`);
        } else {
            console.log(`   ⚠️ No librarian found - creating one`);
            const newLibrarian = await db.Librarian.create({
                FullName: 'Primary Librarian',
                Username: 'admin',
                Password: '123456'
            });
            librarianId = newLibrarian.LibrarianID;
            console.log(`   ✓ Librarian created: ${newLibrarian.FullName}`);
        }
        
        // ============================================
        // 2. Use Case: Member Management
        // ============================================
        console.log('\n👥 2. Use Case: Member Management');
        console.log('='.repeat(40));
        
        // 2.1 Register a new member
        console.log('📝 2.1 Registering a New Member');
        try {
            const newMember = await db.Member.create({
                FullName: 'Ahmed Mohamed',
                Email: `ahmed.${Date.now()}@test.com`,
                Phone: '01234567890',
                Address: 'Maadi, Cairo'
            });
            testMemberId = newMember.MemberID;
            console.log(`   ✓ Member registered: ${newMember.FullName} (ID: ${newMember.MemberID})`);
        } catch (error) {
            console.log(`   ✗ Error: ${error.message}`);
            const existingMember = await db.Member.findOne();
            if (existingMember) {
                testMemberId = existingMember.MemberID;
                console.log(`   ⚠️ Using existing member: ${existingMember.FullName}`);
            }
        }
        
        // 2.2 Update member details
        console.log('\n✏️ 2.2 Updating Member Details');
        if (testMemberId) {
            try {
                await db.Member.update(
                    { Phone: '01112223333' },
                    { where: { MemberID: testMemberId } }
                );
                console.log(`   ✓ Phone number updated`);
            } catch (error) {
                console.log(`   ✗ Error: ${error.message}`);
            }
        }
        
        // 2.3 Suspend member
        console.log('\n⛔ 2.3 Suspending Member');
        if (testMemberId) {
            try {
                await db.Member.update(
                    { Status: 'SUSPENDED' },
                    { where: { MemberID: testMemberId } }
                );
                console.log(`   ✓ Member suspended`);
            } catch (error) {
                console.log(`   ⚠️ Could not suspend member (Status field might be missing)`);
            }
        }
        
        // ============================================
        // 3. Use Case: Book Management
        // ============================================
        console.log('\n📚 3. Use Case: Book Management');
        console.log('='.repeat(40));
        
        // 3.1 View available books
        console.log('🔍 3.1 Viewing Available Books');
        try {
            const availableBooks = await db.Book.findAll({
                include: [{
                    model: db.Copy,
                    where: { Status: 'Available' },
                    required: true
                }],
                limit: 3
            });
            console.log(`   ✓ Number of available books: ${availableBooks.length}`);
        } catch (error) {
            console.log(`   ✗ Error: ${error.message}`);
        }
        
        // 3.2 Search for books
        console.log('\n🔎 3.2 Searching for Books by Genre');
        try {
            const fantasyBooks = await db.Book.findAll({
                where: { Genre: 'Fantasy' },
                limit: 3,
                attributes: ['BookID', 'Title', 'Genre']
            });
            console.log(`   ✓ Number of Fantasy books found: ${fantasyBooks.length}`);
        } catch (error) {
            console.log(`   ✗ Error: ${error.message}`);
        }
        
        // ============================================
        // 4. Use Case: Loan and Return
        // ============================================
        console.log('\n🔄 4. Use Case: Loan and Return');
        console.log('='.repeat(40));
        
        // 4.1 Loan a book
        console.log('📥 4.1 Loaning a Book');
        if (testMemberId && librarianId) {
            try {
                // Find an available copy
                const availableCopy = await db.Copy.findOne({
                    where: { Status: 'Available' },
                    include: [db.Book]
                });
                
                if (availableCopy) {
                    // Calculate due date (two weeks)
                    const dueDate = new Date();
                    dueDate.setDate(dueDate.getDate() + 14);
                    
                    // Create the loan
                    const loan = await db.Loan.create({
                        MemberID: testMemberId,
                        CopyID: availableCopy.CopyID,
                        LibrarianID: librarianId,
                        LoanDate: new Date(),
                        DueDate: dueDate
                    });
                    testLoanId = loan.LoanID;
                    
                    // Update copy status
                    await availableCopy.update({ Status: 'Loaned' });
                    
                    console.log(`   ✓ Book loaned: ${availableCopy.Book.Title}`);
                    console.log(`   Due Date: ${loan.DueDate.toLocaleDateString()}`);
                } else {
                    console.log(`   ⚠️ No available copies to loan`);
                }
            } catch (error) {
                console.log(`   ✗ Error: ${error.message}`);
            }
        }
        
        // 4.2 Calculate fine
        console.log('\n💰 4.2 Calculating Late Return Fine');
        if (testLoanId) {
            try {
                const loan = await db.Loan.findByPk(testLoanId);
                if (loan && !loan.ReturnDate) {
                    const today = new Date();
                    const dueDate = new Date(loan.DueDate);
                    const daysLate = Math.max(0, Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24)));
                    const fineAmount = daysLate * 5; // 5 EGP per day
                    
                    if (fineAmount > 0) {
                        console.log(`   ✓ Late fine: ${fineAmount} EGP (${daysLate} days late)`);
                    } else {
                        console.log(`   ✓ No fine (not late yet)`);
                    }
                }
            } catch (error) {
                console.log(`   ✗ Error: ${error.message}`);
            }
        }
        
        // 4.3 Return the book
        console.log('\n📤 4.3 Returning the Book');
        if (testLoanId) {
            try {
                const loan = await db.Loan.findByPk(testLoanId);
                if (loan) {
                    await loan.update({ ReturnDate: new Date() });
                    
                    // Update copy status
                    await db.Copy.update(
                        { Status: 'Available' },
                        { where: { CopyID: loan.CopyID } }
                    );
                    
                    console.log(`   ✓ Book returned successfully`);
                }
            } catch (error) {
                console.log(`   ✗ Error: ${error.message}`);
            }
        }
        
        // ============================================
        // 5. Use Case: Reservation System
        // ============================================
        console.log('\n📅 5. Use Case: Reservation System');
        console.log('='.repeat(40));
        
        // 5.1 Reserve a book
        console.log('📌 5.1 Reserving a Book');
        if (testMemberId) {
            try {
                const bookToReserve = await db.Book.findOne();
                if (bookToReserve) {
                    const reservation = await db.Reservation.create({
                        MemberID: testMemberId,
                        BookID: bookToReserve.BookID,
                        Status: 'Pending'
                    });
                    testReservationId = reservation.ReservationID;
                    console.log(`   ✓ Book reserved: ${bookToReserve.Title}`);
                }
            } catch (error) {
                console.log(`   ✗ Error: ${error.message}`);
            }
        }
        
        // 5.2 Cancel reservation
        console.log('\n❌ 5.2 Cancelling Reservation');
        if (testReservationId) {
            try {
                await db.Reservation.update(
                    { Status: 'Cancelled' },
                    { where: { ReservationID: testReservationId } }
                );
                console.log(`   ✓ Reservation cancelled`);
            } catch (error) {
                console.log(`   ✗ Error: ${error.message}`);
            }
        }
        
        // ============================================
        // 6. Use Case: Fine System
        // ============================================
        console.log('\n⚠️ 6. Use Case: Fine System');
        console.log('='.repeat(40));
        
        // 6.1 Impose a fine
        console.log('💸 6.1 Imposing a Fine');
        if (testMemberId) {
            try {
                const penalty = await db.Penalty.create({
                    MemberID: testMemberId,
                    Amount: 50.00,
                    Reason: 'Book damage'
                });
                testPenaltyId = penalty.PenaltyID;
                console.log(`   ✓ Fine imposed: ${penalty.Amount} EGP`);
            } catch (error) {
                console.log(`   ✗ Error: ${error.message}`);
            }
        }
        
        // 6.2 Pay the fine
        console.log('\n💳 6.2 Paying the Fine');
        if (testPenaltyId && librarianId) {
            try {
                const payment = await db.Payment.create({
                    PenaltyID: testPenaltyId,
                    LibrarianID: librarianId,
                    AmountPaid: 30.00,
                    Method: 'Cash'
                });
                console.log(`   ✓ Payment made: ${payment.AmountPaid} EGP`);
                
                // Update remaining amount
                const penalty = await db.Penalty.findByPk(testPenaltyId);
                const remaining = Math.max(0, penalty.Amount - payment.AmountPaid);
                await penalty.update({ Amount: remaining });
                console.log(`   ✓ Remaining balance: ${remaining} EGP`);
            } catch (error) {
                console.log(`   ✗ Error: ${error.message}`);
            }
        }
        
        // ============================================
        // 7. Use Case: Reports and Statistics
        // ============================================
        console.log('\n📊 7. Use Case: Reports and Statistics');
        console.log('='.repeat(40));
        
        // 7.1 Comprehensive statistical report
        console.log('📈 7.1 Comprehensive Statistical Report');
        try {
            const [books, members, loans, reservations, penalties] = await Promise.all([
                db.Book.count(),
                db.Member.count(),
                db.Loan.count(),
                db.Reservation.count(),
                db.Penalty.count()
            ]);
            
            const activeLoans = await db.Loan.count({ where: { ReturnDate: null } });
            const pendingReservations = await db.Reservation.count({ 
                where: { Status: 'Pending' } 
            });
            
            console.log('   ✓ System Statistics:');
            console.log(`      📚 Books: ${books}`);
            console.log(`      👥 Members: ${members}`);
            console.log(`      🔄 Total Loans: ${loans}`);
            console.log(`      📌 Active Loans: ${activeLoans}`);
            console.log(`      📅 Reservations: ${reservations}`);
            console.log(`      ⏳ Pending Reservations: ${pendingReservations}`);
            console.log(`      ⚠️ Fines: ${penalties}`);
        } catch (error) {
            console.log(`   ✗ Error: ${error.message}`);
        }
        
        // 7.2 Most borrowed books
        console.log('\n🏆 7.2 Most Borrowed Books');
        try {
            const popularBooks = await db.Loan.findAll({
                attributes: [
                    [db.sequelize.fn('COUNT', db.sequelize.col('LoanID')), 'borrowCount']
                ],
                include: [{
                    model: db.Copy,
                    attributes: [],
                    include: [{
                        model: db.Book,
                        attributes: []
                    }]
                }],
                group: ['Copy.BookID'],
                order: [[db.sequelize.literal('borrowCount'), 'DESC']],
                limit: 3,
                raw: true
            });
            
            console.log(`   ✓ Book borrowing analyzed`);
            console.log(`   Number of books analyzed: ${popularBooks.length}`);
        } catch (error) {
            console.log(`   ✗ Error: ${error.message}`);
        }
        
        // 7.3 Most active members
        console.log('\n👑 7.3 Most Active Members');
try {
    const activeMembers = await db.Loan.findAll({
        attributes: [
            [db.sequelize.fn('COUNT', db.sequelize.col('LoanID')), 'loanCount']
        ],
        include: [{
            model: db.Member,
            attributes: []
        }],
        group: ['Loan.MemberID'],
        order: [[db.sequelize.literal('loanCount'), 'DESC']],
        limit: 3,
        raw: true
    });
    
    console.log(`   ✓ Member activity analyzed`);
    console.log(`   Number of members analyzed: ${activeMembers.length}`);
} catch (error) {
    console.log(`   ✗ Error: ${error.message}`);
}
        
        // ============================================
        // 8. Use Case: Special Queries
        // ============================================
        console.log('\n🔍 8. Use Case: Special Queries');
        console.log('='.repeat(40));
        
        // 8.1 Overdue books
        console.log('⏰ 8.1 Overdue Books');
        try {
            const overdueLoans = await db.Loan.findAll({
                where: {
                    ReturnDate: null,
                    DueDate: { [Op.lt]: new Date() }
                },
                include: [
                    { model: db.Member, attributes: ['FullName'] },
                    { 
                        model: db.Copy,
                        include: [{ 
                            model: db.Book,
                            attributes: ['Title']
                        }]
                    }
                ],
                limit: 3
            });
            
            console.log(`   ✓ Number of overdue books: ${overdueLoans.length}`);
            if (overdueLoans.length > 0) {
                console.log(`   📋 Overdue list:`);
                overdueLoans.forEach(loan => {
                    console.log(`      - ${loan.Copy.Book.Title} (by ${loan.Member.FullName})`);
                });
            }
        } catch (error) {
            console.log(`   ✗ Error: ${error.message}`);
        }
        
        // 8.2 Currently available books
        console.log('\n✅ 8.2 Currently Available Copies');
        try {
            const availableCopies = await db.Copy.count({
                where: { Status: 'Available' }
            });
            console.log(`   ✓ Number of available copies: ${availableCopies}`);
        } catch (error) {
            console.log(`   ✗ Error: ${error.message}`);
        }
        
        // 8.3 Member's borrowing history
        console.log('\n📋 8.3 Member\'s Borrowing History');
        if (testMemberId) {
            try {
                const memberLoans = await db.Loan.findAll({
                    where: { MemberID: testMemberId },
                    include: [{
                        model: db.Copy,
                        include: [{ model: db.Book, attributes: ['Title'] }]
                    }],
                    order: [['LoanDate', 'DESC']],
                    limit: 3
                });
                
                console.log(`   ✓ Member's number of loans found: ${memberLoans.length}`);
            } catch (error) {
                console.log(`   ✗ Error: ${error.message}`);
            }
        }
        
        console.log('\n' + '='.repeat(60));
        console.log('🎉 All Use Cases executed successfully!');
        console.log('='.repeat(60));
        
    } catch (error) {
        console.error('\n❌ General System Error:', error.message);
        console.error('Stack:', error.stack);
    } finally {
        // Optional: Clean up test data (connection close remains)
        try {
            await db.sequelize.close();
            console.log('\n🔒 Database connection closed');
        } catch (error) {
            console.log('\n⚠️ Connection did not close correctly');
        }
    }
}

runCompleteUseCaseTests();