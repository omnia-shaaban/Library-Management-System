'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Author extends Model {
    static associate(models) {
      // Many-to-Many with Book through BookAuthor
      Author.belongsToMany(models.Book, {
        through: models.BookAuthor,
        foreignKey: 'AuthorID',
        otherKey: 'BookID',
        as: 'books'
      });
    }
  }
  
  Author.init({
    AuthorID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    FullName: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    Nationality: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Author',
    tableName: 'Author',
    timestamps: false
  });
  
  return Author;
};