'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Librarian extends Model {
    static associate(models) {
      // One-to-Many with Loan
      Librarian.hasMany(models.Loan, {
        foreignKey: 'LibrarianID',
        as: 'loans'
      });
      
      // One-to-Many with Payment
      Librarian.hasMany(models.Payment, {
        foreignKey: 'LibrarianID',
        as: 'payments'
      });
    }
  }
  
  Librarian.init({
    LibrarianID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    FullName: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    Username: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true
    },
    Password: {
      type: DataTypes.STRING(255),
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Librarian',
    tableName: 'Librarian',
    timestamps: false
  });
  
  return Librarian;
};