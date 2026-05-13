const { Librarian, Member } = require('../models');

class AuthService {
  /**
   * Authenticate librarian
   */
  async loginLibrarian(username, password) {
    const librarian = await Librarian.findOne({ 
      where: { 
        Username: username, 
        Password: password 
      } 
    });

    if (!librarian) {
      throw new Error('Invalid credentials');
    }

    return {
      id: librarian.LibrarianID,
      username: librarian.Username,
      name: librarian.FullName,
      role: 'admin'
    };
  }

  /**
   * Register new member
   */
  async registerMember(memberData) {
    const { fullName, email, phone, address } = memberData;

    // Check if email exists
    const existing = await Member.findOne({ where: { Email: email } });
    if (existing) {
      throw new Error('Email already registered');
    }

    const member = await Member.create({
      FullName: fullName,
      Email: email,
      Phone: phone,
      Address: address
    });

    return member;
  }

  /**
   * Validate member credentials (if needed for member login)
   */
  async validateMember(email) {
    const member = await Member.findOne({ 
      where: { Email: email } 
    });

    if (!member) {
      throw new Error('Member not found');
    }

    if (member.Status === 'SUSPENDED') {
      throw new Error('Account is suspended');
    }

    return member;
  }
}

module.exports = new AuthService();