'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Reservation extends Model {
    static associate(models) {
      Reservation.belongsTo(models.Member, {
        foreignKey: 'MemberID',
        as: 'member'
      });
      
      Reservation.belongsTo(models.Book, {
        foreignKey: 'BookID',
        as: 'book'
      });
    }
  }
  
  Reservation.init({
    ReservationID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    MemberID: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    BookID: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    ReservationDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    Status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'Pending',
      validate: {
        isIn: [['Pending', 'Completed', 'Cancelled']]
      }
    }
  }, {
    sequelize,
    modelName: 'Reservation',
    tableName: 'Reservation',
    timestamps: false
  });
  
  return Reservation;
};