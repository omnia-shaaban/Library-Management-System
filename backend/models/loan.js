'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Loan extends Model {
    static associate(models) {
      // Many-to-One with Member
      Loan.belongsTo(models.Member, {
        foreignKey: 'MemberID',
        as: 'member'
      });
      
      // Many-to-One with Copy
      Loan.belongsTo(models.Copy, {
        foreignKey: 'CopyID',
        as: 'copy'
      });
      
      // Many-to-One with Librarian
      Loan.belongsTo(models.Librarian, {
        foreignKey: 'LibrarianID',
        as: 'librarian'
      });
    }
  }
  
  Loan.init({
    LoanID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    MemberID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Member',
        key: 'MemberID'
      }
    },
    CopyID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Copy',
        key: 'CopyID'
      }
    },
    LibrarianID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Librarian',
        key: 'LibrarianID'
      }
    },
    LoanDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    DueDate: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    ReturnDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Loan',
    tableName: 'Loan',
    timestamps: false
  });
  
  return Loan;
};