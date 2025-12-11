const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Create Express app
const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Database initialization
const { sequelize } = require('./models');

// Routes
const authRoutes = require('./routes/auth');
const propertyRoutes = require('./routes/properties');
const interestRoutes = require('./routes/interests');
const chatRoutes = require('./routes/chats');
const messageRoutes = require('./routes/messages');
const adminRoutes = require('./routes/admin');

// Route middleware
app.use('/auth', authRoutes);
app.use('/properties', propertyRoutes);
app.use('/interests', interestRoutes);
app.use('/chats', chatRoutes);
app.use('/messages', messageRoutes);
app.use('/admin', adminRoutes);

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'Property Connect Hub API' });
});

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'Test endpoint working' });
});

// Database health check route
app.get('/health/database', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ status: 'OK', message: 'Database connection successful' });
  } catch (error) {
    res.status(503).json({ status: 'ERROR', message: 'Database connection failed', error: error.message });
  }
});

// Initialize database and start server
const initializeDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    // Sync models to database
    await sequelize.sync({alter:true});
    console.log('Database synchronized successfully.');
    
    // Start server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Health check endpoint: http://localhost:${PORT}/health/database`);
    });
  } catch (error) {
    console.error('Unable to start server:', JSON.stringify(error));
    process.exit(1);
  }
};

initializeDatabase();