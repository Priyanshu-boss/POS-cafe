const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const Table = require('./models/Table');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/odoo-pos-cafe')
  .then(() => console.log('MongoDB Connected for Seeding'))
  .catch(err => console.error(err));

const seedProducts = [
  { name: 'Margherita Pizza', category: 'Pizza', price: 12 },
  { name: 'Pepperoni Pizza', category: 'Pizza', price: 14 },
  { name: 'Cheeseburger', category: 'Burger', price: 10 },
  { name: 'Fries', category: 'Sides', price: 4 },
  { name: 'Coca Cola', category: 'Beverage', price: 2 },
  { name: 'Water', category: 'Beverage', price: 1 },
];

const seedTables = [
  { tableNumber: 'T1', floor: 'Main', seats: 4 },
  { tableNumber: 'T2', floor: 'Main', seats: 2 },
  { tableNumber: 'T3', floor: 'Main', seats: 6 },
  { tableNumber: 'T4', floor: 'Patio', seats: 4 },
];

const seedData = async () => {
    try {
        await Product.deleteMany();
        await Table.deleteMany();

        await Product.insertMany(seedProducts);
        await Table.insertMany(seedTables);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error('Error importing data', error);
        process.exit(1);
    }
}

seedData();
