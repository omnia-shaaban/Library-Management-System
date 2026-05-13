'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Member extends Model {
    static associate(models) {
      Member.hasMany(models.Loan, {
        foreignKey: 'MemberID',
        as: 'loans'
      });

      Member.hasMany(models.Reservation, {
        foreignKey: 'MemberID',
        as: 'reservations'
      });

      Member.hasMany(models.Penalty, {
        foreignKey: 'MemberID',
        as: 'penalties'
      });
    }
  }

  Member.init({
    MemberID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    FullName: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    Username: {
      type: DataTypes.STRING(100),
      unique: true,
      allowNull: true       // ممكن تعمليها false لو لازم المستخدم يحط username
    },
    Password: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    Email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: { isEmail: true }
    },
    Phone: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    Address: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    RegistrationDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    Status: {
      type: DataTypes.ENUM('ACTIVE', 'SUSPENDED'),
      allowNull: false,
      defaultValue: 'ACTIVE'
    }
  }, {
    sequelize,
    modelName: 'Member',
    tableName: 'Member',
    timestamps: false
  });

  return Member;
};
