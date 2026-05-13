'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Book extends Model {
    static associate(models) {
      // Many-to-Many with Author through BookAuthor
      Book.belongsToMany(models.Author, {
        through: models.BookAuthor,
        foreignKey: 'BookID',
        otherKey: 'AuthorID',
        as: 'authors'
      });
      
      // One-to-Many with Copy
      Book.hasMany(models.Copy, {
        foreignKey: 'BookID',
        as: 'copies'
      });
      
      // One-to-Many with Reservation
      Book.hasMany(models.Reservation, {
        foreignKey: 'BookID',
        as: 'reservations'
      });
    }
  }
  
  Book.init({
    BookID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    Title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    ISBN: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    Genre: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    Publisher: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    PublishedYear: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Book',
    tableName: 'Book',
    timestamps: false
  });
  
  return Book;
};