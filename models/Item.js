const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const Order = require('./Order');

const Item = sequelize.define('Item', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  productId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  orderId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: Order,
      key: 'orderId'
    }
  }
}, {
  tableName: 'Items',
  timestamps: false
});

// Relacionamento: Um pedido tem muitos itens
Order.hasMany(Item, { foreignKey: 'orderId', onDelete: 'CASCADE' });
Item.belongsTo(Order, { foreignKey: 'orderId' });

module.exports = Item;
