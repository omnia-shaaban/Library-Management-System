'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Copy extends Model {
    static associate(models) {
      // Many-to-One with Book
      Copy.belongsTo(models.Book, {
        foreignKey: 'BookID',
        as: 'book'
      });
      
      // One-to-Many with Loan
      Copy.hasMany(models.Loan, {
        foreignKey: 'CopyID',
        as: 'loans'
      });
    }
  }
  
  Copy.init({
    CopyID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    BookID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Book',
        key: 'BookID'
      }
    },
    Status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'Unavailable',
      validate: {
        isIn: [['Available', 'Loaned', 'Reserved', 'Lost', 'Unavailable']]
      }
    }
  }, {
    sequelize,
    modelName: 'Copy',
    tableName: 'Copy',
    timestamps: false
  });
  
  return Copy;
};