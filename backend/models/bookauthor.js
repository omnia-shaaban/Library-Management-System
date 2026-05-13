'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class BookAuthor extends Model {
    static associate(models) {
      // This is a junction table, associations are handled in Book and Author models
    }
  }
  
  BookAuthor.init({
    BookID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
      references: {
        model: 'Book',
        key: 'BookID'
      }
    },
    AuthorID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
      references: {
        model: 'Author',
        key: 'AuthorID'
      }
    }
  }, {
    sequelize,
    modelName: 'BookAuthor',
    tableName: 'BookAuthor',
    timestamps: false
  });
  
  return BookAuthor;
};