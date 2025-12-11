const { Sequelize, DataTypes, Op } = require('sequelize');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// PostgreSQL database configuration
const sequelize = new Sequelize({
  dialect: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'property_connect_hub',
  logging: false, // Set to console.log to see SQL queries
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  retry: {
    max: 3
  }
});

// Test the database connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    return true;
  } catch (error) {
    console.error('Unable to connect to the database:', error.message);
    return false;
  }
};

// Define models
const User = sequelize.define('User', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('tenant', 'owner', 'admin'),
    allowNull: false
  },
  verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  // Add OTP fields for email verification
  otp: {
    type: DataTypes.STRING,
    allowNull: true
  },
  otpExpires: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: false
});

const Property = sequelize.define('Property', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  ownerId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  ownerName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  address: {
    type: DataTypes.STRING,
    allowNull: false
  },
  city: {
    type: DataTypes.STRING,
    allowNull: false
  },
  price: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  bedrooms: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  bathrooms: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  area: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  images: {
    type: DataTypes.TEXT, // Store as JSON string
    allowNull: true,
    get() {
      const rawValue = this.getDataValue('images');
      if (!rawValue) return [];
      try {
        return Array.isArray(rawValue) ? rawValue : JSON.parse(rawValue);
      } catch (e) {
        return [];
      }
    },
    set(value) {
      this.setDataValue('images', Array.isArray(value) ? JSON.stringify(value) : value);
    }
  },
  verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  verificationStatus: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  }
}, {
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: false
});

const Interest = sequelize.define('Interest', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  propertyId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: Property,
      key: 'id'
    }
  },
  tenantId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  tenantName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  tenantEmail: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ownerId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
    defaultValue: 'pending'
  }
}, {
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: false
});

const Chat = sequelize.define('Chat', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  propertyId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: Property,
      key: 'id'
    }
  },
  propertyTitle: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ownerId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  ownerName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  tenantId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  tenantName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false
  },
  extensionRequested: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  clientAccepted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  status: {
    type: DataTypes.ENUM('active', 'expired', 'closed'),
    defaultValue: 'active'
  }
}, {
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: false
});

const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  chatId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: Chat,
      key: 'id'
    }
  },
  senderId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  senderName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  // Add read status tracking
  isRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  readAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: false
});

// Add a model for chat closing requests
const ChatCloseRequest = sequelize.define('ChatCloseRequest', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  chatId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: Chat,
      key: 'id'
    }
  },
  requesterId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  requesterRole: {
    type: DataTypes.ENUM('owner', 'tenant'),
    allowNull: false
  },
  acceptedByOwnerId: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  acceptedByTenantId: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
    defaultValue: 'pending'
  }
}, {
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
});

// Define associations
User.hasMany(Property, { foreignKey: 'ownerId', as: 'ownedProperties' });
Property.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

User.hasMany(Interest, { foreignKey: 'tenantId', as: 'tenantInterests' });
Interest.belongsTo(User, { foreignKey: 'tenantId', as: 'tenant' });

User.hasMany(Interest, { foreignKey: 'ownerId', as: 'ownerInterests' });
Interest.belongsTo(User, { foreignKey: 'ownerId', as: 'propertyOwner' });

User.hasMany(Chat, { foreignKey: 'ownerId', as: 'ownedChats' });
User.hasMany(Chat, { foreignKey: 'tenantId', as: 'tenantChats' });
Chat.belongsTo(User, { foreignKey: 'ownerId', as: 'chatOwner' });
Chat.belongsTo(User, { foreignKey: 'tenantId', as: 'chatTenant' });

Property.hasMany(Interest, { foreignKey: 'propertyId', as: 'propertyInterests' });
Interest.belongsTo(Property, { foreignKey: 'propertyId', as: 'interestProperty' });

Property.hasMany(Chat, { foreignKey: 'propertyId', as: 'propertyChats' });
Chat.belongsTo(Property, { foreignKey: 'propertyId', as: 'chatProperty' });

Chat.hasMany(Message, { foreignKey: 'chatId', as: 'chatMessages' });
Message.belongsTo(Chat, { foreignKey: 'chatId', as: 'messageChat' });

// Add associations for the new models
Chat.hasMany(ChatCloseRequest, { foreignKey: 'chatId', as: 'closeRequests' });
ChatCloseRequest.belongsTo(Chat, { foreignKey: 'chatId', as: 'chat' });

User.hasMany(ChatCloseRequest, { foreignKey: 'requesterId', as: 'requestedClosures' });
ChatCloseRequest.belongsTo(User, { foreignKey: 'requesterId', as: 'requester' });

// Sync database
const syncDatabase = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('Database synchronized successfully.');
    return true;
  } catch (error) {
    console.error('Error synchronizing database:', error.message);
    return false;
  }
};

module.exports = {
  sequelize,
  User,
  Property,
  Interest,
  Chat,
  Message,
  ChatCloseRequest, // Export the new model
  testConnection,
  syncDatabase,
  Op // Export Op for consistent usage across controllers
};
