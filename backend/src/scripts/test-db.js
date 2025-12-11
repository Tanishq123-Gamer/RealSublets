const { sequelize } = require('../models');

const testDatabaseConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    // Get database information
    const databaseName = sequelize.config.database;
    const username = sequelize.config.username;
    const host = sequelize.config.host;
    const port = sequelize.config.port;
    const dialect = sequelize.config.dialect;
    
    console.log(`Connected to ${dialect} database:`);
    console.log(`  Database: ${databaseName}`);
    console.log(`  Username: ${username}`);
    console.log(`  Host: ${host}`);
    console.log(`  Port: ${port}`);
    
    // List all tables
    const tables = await sequelize.getQueryInterface().showAllTables();
    console.log(`Tables in database: ${tables.join(', ')}`);
    
    await sequelize.close();
    console.log('Database connection closed.');
  } catch (error) {
    console.error('Unable to connect to the database:', error.message);
    
    // Provide troubleshooting tips
    console.log('\nTroubleshooting tips:');
    console.log('1. Make sure PostgreSQL is installed and running');
    console.log('2. Check your database credentials in the .env file');
    console.log('3. Ensure the database exists and the user has access');
    console.log('4. Check if the PostgreSQL port (usually 5432) is correct');
  }
};

testDatabaseConnection();