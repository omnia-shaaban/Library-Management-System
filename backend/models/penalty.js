'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Penalty extends Model {
    static associate(models) {
      Penalty.belongsTo(models.Member, {
        foreignKey: 'MemberID',
        as: 'member'
      });
      
      Penalty.hasMany(models.Payment, {
        foreignKey: 'PenaltyID',
        as: 'payments'
      });
    }
  }
  
  Penalty.init({
    PenaltyID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    MemberID: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    Amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    Reason: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    IssuedDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    Status: {
      type: DataTypes.ENUM('Pending', 'Paid', 'Waived'),
      allowNull: false,
      defaultValue: 'Pending'
    }
},
   {
    sequelize,
    modelName: 'Penalty',
    tableName: 'Penalty',
    timestamps: false
  });
  
  return Penalty;
};