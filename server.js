require('dotenv').config()

const express = require('express');
const app = express();
const connectToDB = require('./database/db');
const authRoutes = require('./routes/auth-routes');
const homeRoutes = require('./routes/home-routes');
const adminRoutes = require('./routes/admin-routes');
const uploadImageRoutes = require('./routes/image-routes');

// call back func to connect to the database
connectToDB();

// MiddleWares
app.use(express.json());

// Routers
app.use('/v1', authRoutes);

app.use('/v1', homeRoutes);

app.use('/v1', adminRoutes);

app.use('/v1', uploadImageRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Listening to the port...");
});

