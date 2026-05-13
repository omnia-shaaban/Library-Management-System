const { Member, Loan, Penalty, Copy } = require('../models');

class MemberService {

   async registerMember(memberData) {
    return await Member.create({
        FullName: memberData.fullName,
        Username: memberData.username,
        Password: memberData.password, // هنسجلها زي ما هي – لو عايزة hashing قولي أعمله
        Email: memberData.email,
        Phone: memberData.phone,
        Address: memberData.address || 'Not provided'
    });
}

    async updateMember(memberId, updates) {
    const member = await Member.findByPk(memberId);
    if (!member) throw new Error('Member not found');

    const dbUpdates = {};

    if (updates.fullName || updates.name)
        dbUpdates.FullName = updates.fullName || updates.name;

    if (updates.username)
        dbUpdates.Username = updates.username;

    if (updates.password)
        dbUpdates.Password = updates.password;

    if (updates.email)
        dbUpdates.Email = updates.email;

    if (updates.phone)
        dbUpdates.Phone = updates.phone;

    if (updates.address)
        dbUpdates.Address = updates.address;

    await member.update(dbUpdates);
    return member;
}


async suspendMember(memberId) {
        const member = await Member.findByPk(memberId);
        if (!member) throw new Error('Member not found');
        
        // من الداتا بيز: Status ENUM('ACTIVE', 'SUSPENDED')
        member.status = 'SUSPENDED';
        await member.save();
        return member;
    }


    async activateMember(memberId) {
        const member = await Member.findByPk(memberId);
        if (!member) throw new Error('Member not found');

        member.Status = 'ACTIVE';
        await member.save();
        return member;
    }

    async getMemberDetails(memberId) {
        return await Member.findByPk(memberId, {
            include: [
                {
                    model: Loan,
                    as: 'loans',
                    attributes: ['LoanID', 'LoanDate', 'DueDate', 'ReturnDate']
                },
                {
                    model: Penalty,
                    as: 'penalties',
                    attributes: ['PenaltyID', 'Amount', 'Reason', 'IssuedDate']
                }
            ]
        });
    }

    async getMemberFines(memberId) {
        const penalties = await Penalty.findAll({
            where: { MemberID: memberId },
            raw: true
        });

        const total = penalties.reduce((sum, p) => sum + Number(p.Amount || 0), 0);

        return total;
    }

    async getMemberLoans(memberId) {
        return await Loan.findAll({
            where: { MemberID: memberId },
            include: [
                { model: Copy, as: 'copy' }
            ]
        });
    }
}

module.exports = new MemberService();
