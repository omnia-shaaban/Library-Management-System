const express = require('express');
const router = express.Router();
const memberService = require('../services/memberService');
const { Member, Loan, Penalty } = require('../models'); // تأكد أسماء الموديلات صح

// --------------------
// Get all members
// --------------------
router.get('/', async (req, res) => {
  try {
    const members = await Member.findAll({
      include: [
        {
          model: Loan,
          as: 'loans',
          attributes: ['LoanID', 'CopyID'],
          required: false
        },
        {
          model: Penalty,
          as: 'penalties',
          attributes: ['Amount'],
          required: false
        }
      ]
    });

    const mapped = members.map(member => ({
      MemberID: member.MemberID,
      FullName: member.FullName,
      Email: member.Email,
      Phone: member.Phone || 'N/A',
      RegistrationDate: member.RegistrationDate,
      Loans: member.loans ? member.loans.length : 0,
      Fines: member.penalties ? member.penalties.reduce((sum, p) => sum + Number(p.Amount), 0) : 0,
      Status: member.Status
    }));

    

    res.json({ success: true, data: mapped });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to fetch members' });
  }
});
/////////////////////////////////////////////////////

// Get active members only
router.get('/active', async (req, res) => {
    try {
        const members = await Member.findAll({
            where: { Status: 'ACTIVE' },
            attributes: ['MemberID', 'FullName', 'Email', 'Phone', 'RegistrationDate'],
            order: [['FullName', 'ASC']]
        });
        
        res.json({ success: true, data: members });
    } catch (err) {
        console.error('Get active members error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// --------------------
// Toggle member status (Active / Suspended)
// --------------------
router.put('/:id/toggle', async (req, res) => {
  try {
    const member = await Member.findByPk(req.params.id);
    if (!member) return res.status(404).json({ success: false, error: 'Member not found' });

    member.Status = member.Status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    await member.save();

    res.json({ success: true, newStatus: member.Status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to update status' });
  }
});

// --------------------
// Get member fines
// --------------------
router.get('/:id/fines', async (req, res) => {
  try {
    const total = await memberService.getMemberFines(req.params.id);
    res.json({ success: true, total });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// --------------------
// Get member loans
// --------------------
router.get('/:id/loans', async (req, res) => {
  try {
    const loans = await memberService.getMemberLoans(req.params.id);
    res.json({ success: true, data: loans });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// --------------------
// Register new member
// --------------------
router.post('/', async (req, res) => {
  try {
    const member = await memberService.registerMember(req.body);
    res.json({ success: true, data: member });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// --------------------
// Update member info
// --------------------
router.put('/:id', async (req, res) => {
  try {
    const member = await memberService.updateMember(req.params.id, req.body);
    res.json({ success: true, data: member });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;
