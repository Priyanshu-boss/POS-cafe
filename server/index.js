const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');

dotenv.config();
const PORT = process.env.PORT || 5000;
let MONGODB_URI = process.env.MONGODB_URI;

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});
require('./sockets/index')(io);
app.set('io', io); 

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/tables', require('./routes/tableRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));

app.get('/', (req, res) => res.send('API running'));

const startServer = async () => {
    try {
        if (!MONGODB_URI) {
            console.log('No MONGODB_URI found. Starting MongoDB Memory Server...');
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create();
            MONGODB_URI = mongoServer.getUri();
        }
        
        await mongoose.connect(MONGODB_URI);
        console.log(`MongoDB Connected: ${MONGODB_URI}`);

        // Automatically seed dummy data if missing
        const Product = require('./models/Product');
        const Table = require('./models/Table');
        const productCount = await Product.countDocuments();
        
        if (productCount < 25) {
            console.log('Clearing old data and seeding 25 complete items with local images...');
            await Product.deleteMany({});
            
            await Product.insertMany([
                { name: 'Espresso', category: 'Cafe', price: 100, image: '/images/espresso.jpg' },
                { name: 'Cappuccino', category: 'Cafe', price: 150, image: '/images/cappuccino.jpg' },
                { name: 'Masala Chai', category: 'Cafe', price: 40, image: '/images/masala_chai.jpg' },
                { name: 'Cold Coffee', category: 'Cafe', price: 180, image: '/images/cold_coffee.jpg' },
                { name: 'Hot Chocolate', category: 'Cafe', price: 200, image: '/images/hot_chocolate.jpg' },
                
                { name: 'Veg Sandwich', category: 'Cafe', price: 120, image: '/images/veg_sandwich.jpg' },
                { name: 'Veg Burger', category: 'Cafe', price: 150, image: '/images/veg_burger.jpg' },
                { name: 'French Fries', category: 'Cafe', price: 90, image: '/images/french_fries.jpg' },
                { name: 'Margherita Pizza', category: 'Cafe', price: 250, image: '/images/margherita_pizza.jpg' },
                { name: 'Pancakes', category: 'Cafe', price: 180, image: '/images/pancakes.jpg' },
                
                { name: 'Samosa', category: 'Indian', price: 20, image: '/images/samosa.jpg' },
                { name: 'Chole Bhature', category: 'Indian', price: 140, image: '/images/chole_bhature.jpg' },
                { name: 'Paneer Tikka', category: 'Indian', price: 220, image: '/images/paneer_tikka.jpg' },
                { name: 'Butter Chicken', category: 'Indian', price: 320, image: '/images/butter_chicken.jpg' },
                { name: 'Chicken Biryani', category: 'Indian', price: 280, image: '/images/chicken_biryani.jpg' },
                
                { name: 'Paneer Butter Masala', category: 'Indian', price: 240, image: '/images/paneer_butter_masala.jpg' },
                { name: 'Chicken Tikka Masala', category: 'Indian', price: 340, image: '/images/chicken_tikka_masala.jpg' },
                { name: 'Dal Makhani', category: 'Indian', price: 190, image: '/images/dal_makhani.jpg' },
                { name: 'Garlic Naan', category: 'Indian', price: 50, image: '/images/garlic_naan.jpg' },
                { name: 'Tandoori Roti', category: 'Indian', price: 25, image: '/images/tandoori_roti.jpg' },
                
                { name: 'Gulab Jamun', category: 'Dessert', price: 60, image: '/images/gulab_jamun.jpg' },
                { name: 'Rasmalai', category: 'Dessert', price: 80, image: '/images/rasmalai.jpg' },
                { name: 'Pani Puri', category: 'Indian', price: 40, image: '/images/pani_puri.jpg' },
                { name: 'Pav Bhaji', category: 'Indian', price: 120, image: '/images/pav_bhaji.jpg' },
                { name: 'Masala Dosa', category: 'Indian', price: 130, image: '/images/masala_dosa.jpg' }
            ]);
            console.log('Mock Data Seeded!');
        }

        const tableCount = await Table.countDocuments();
        if (tableCount < 8) {
            console.log('Seeding initial tables for Ground Floor and Floor 1...');
            await Table.deleteMany({});
            await Table.insertMany([
                { tableNumber: 'T1', floor: 'Ground Floor', seats: 4 },
                { tableNumber: 'T2', floor: 'Ground Floor', seats: 2 },
                { tableNumber: 'T3', floor: 'Ground Floor', seats: 6 },
                { tableNumber: 'T4', floor: 'Ground Floor', seats: 4 },
                { tableNumber: 'T5', floor: 'Floor 1', seats: 4 },
                { tableNumber: 'T6', floor: 'Floor 1', seats: 2 },
                { tableNumber: 'T7', floor: 'Floor 1', seats: 6 },
                { tableNumber: 'T8', floor: 'Floor 1', seats: 4 }
            ]);
        }

        server.listen(PORT, () => {
          console.log(`Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error('Failed to start server:', err);
    }
};

startServer();
