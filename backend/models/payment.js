'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Payment extends Model {
    static associate(models) {
      Payment.belongsTo(models.Penalty, {
        foreignKey: 'PenaltyID',
        as: 'penalty'
      });
      
      Payment.belongsTo(models.Librarian, {
        foreignKey: 'LibrarianID',
        as: 'librarian'
      });
    }
  }
  
  Payment.init({
    PaymentID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    PenaltyID: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    LibrarianID: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    AmountPaid: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    PaymentDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    Method: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: 'Cash'
    }
  }, {
    sequelize,
    modelName: 'Payment',
    tableName: 'Payment',
    timestamps: false
  });
  
  return Payment;
};