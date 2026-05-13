'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const process = require('process');
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';

// تحميل ملف .env أولاً
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// تحميل config
const configPath = path.join(__dirname, '..', 'config', 'config.js');
const config = require(configPath)[env];

const db = {};

let sequelize;
try {
  sequelize = new Sequelize(
    config.database || process.env.DB_NAME,
    config.username || process.env.DB_USER,
    config.password || process.env.DB_PASSWORD,
    {
      host: config.host || process.env.DB_HOST || 'localhost',
      dialect: config.dialect || process.env.DB_DIALECT || 'mysql',
      port: process.env.DB_PORT || 3306,
      logging: false, // هنا عطّلنا كل الـ logs
      pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
      define: { timestamps: true },
      timezone: '+02:00'
    }
  );
} catch (error) {
  console.error('Error creating Sequelize instance:', error.message);
  throw error;
}

// اختبار الاتصال مرة واحدة عند تشغيل السيرفر
(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error.message);
  }
})();

// تحميل الموديلات تلقائيًا
fs
  .readdirSync(__dirname)
  .filter(file => (
    file.indexOf('.') !== 0 &&
    file !== basename &&
    file.slice(-3) === '.js' &&
    file.indexOf('.test.js') === -1
  ))
  .forEach(file => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

// إعداد العلاقات بين الموديلات (بدون رسائل كثيرة)
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    try {
      db[modelName].associate(db);
    } catch (error) {
      console.error(`❌ Error setting associations for ${modelName}:`, error.message);
    }
  }
});

// لا نقوم بأي sync هنا، الداتا ستبقى كما هي

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
