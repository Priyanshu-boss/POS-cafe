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

        // Automatically seed dummy data if empty database
        const Product = require('./models/Product');
        const Table = require('./models/Table');
        const productCount = await Product.countDocuments();
        
        if (productCount === 0) {
            console.log('Seeding initial mock data...');
            await Product.insertMany([
                { name: 'Margherita Pizza', category: 'Pizza', price: 12, image: '/images/pizza.png' },
                { name: 'Pepperoni Pizza', category: 'Pizza', price: 14, image: '/images/pizza.png' },
                { name: 'Double Cheeseburger', category: 'Burger', price: 10, image: '/images/burger.png' },
                { name: 'Vegan Burger', category: 'Burger', price: 11, image: '/images/burger.png' },
                { name: 'French Fries', category: 'Sides', price: 4, image: '/images/fries.png' },
                { name: 'Coca Cola', category: 'Beverage', price: 2 },
                { name: 'Mineral Water', category: 'Beverage', price: 1 }
            ]);
            await Table.insertMany([
                { tableNumber: 'T1', floor: 'Main', seats: 4 },
                { tableNumber: 'T2', floor: 'Main', seats: 2 },
                { tableNumber: 'T3', floor: 'Main', seats: 6 },
                { tableNumber: 'T4', floor: 'Patio', seats: 4 }
            ]);
            console.log('Mock Data Seeded!');
        }

        server.listen(PORT, () => {
          console.log(`Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error('Failed to start server:', err);
    }
};

startServer();
