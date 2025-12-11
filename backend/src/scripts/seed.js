const { User, Property } = require('../models');
const { hashPassword } = require('../utils/auth');

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.destroy({ where: {} });
    await Property.destroy({ where: {} });
    
    // Create sample users
    const users = [
      {
        id: 'owner-1',
        email: 'owner@example.com',
        name: 'John Smith',
        role: 'owner',
        password: await hashPassword('password123'),
        verified: true // Make owner verified
      },
      {
        id: 'tenant-1',
        email: 'tenant@example.com',
        name: 'Sarah Johnson',
        role: 'tenant',
        password: await hashPassword('password123')
      },
      {
        id: 'admin-1',
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'admin',
        password: await hashPassword('password123'),
        verified: true // Make admin verified by default
      }
    ];
    
    await User.bulkCreate(users);
    console.log('Users seeded successfully');
    
    // Create sample properties
    const properties = [
      {
        id: 'prop-1',
        ownerId: 'owner-1',
        ownerName: 'John Smith',
        title: 'Modern Downtown Apartment',
        description: 'Stunning 2-bedroom apartment in the heart of downtown. Features floor-to-ceiling windows, modern kitchen with stainless steel appliances, and access to building amenities including gym and rooftop terrace.',
        address: '123 Main Street, Apt 4B',
        city: 'New York',
        price: 2500,
        bedrooms: 2,
        bathrooms: 2,
        area: 1200,
        images: [
          'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'
        ],
        verified: true,
        verificationStatus: 'approved'
      },
      {
        id: 'prop-2',
        ownerId: 'owner-1',
        ownerName: 'John Smith',
        title: 'Cozy Studio Near Park',
        description: 'Charming studio apartment with park views. Recently renovated with new flooring and updated bathroom. Walking distance to public transit and local shops.',
        address: '456 Park Avenue, Unit 2A',
        city: 'New York',
        price: 1800,
        bedrooms: 0,
        bathrooms: 1,
        area: 500,
        images: [
          'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=800',
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'
        ],
        verified: false,
        verificationStatus: 'pending'
      },
      {
        id: 'prop-3',
        ownerId: 'owner-1',
        ownerName: 'John Smith',
        title: 'Spacious Family Home',
        description: 'Beautiful 4-bedroom house with large backyard. Perfect for families. Features include a modern kitchen, two-car garage, and quiet neighborhood with excellent schools nearby.',
        address: '789 Oak Lane',
        city: 'Brooklyn',
        price: 4500,
        bedrooms: 4,
        bathrooms: 3,
        area: 2800,
        images: [
          'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800',
          'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800'
        ],
        verified: true,
        verificationStatus: 'approved'
      }
    ];

    console.log('Creating properties...');
    for (const propertyData of properties) {
      await Property.create(propertyData);
    }
    
    console.log(`Properties created: ${properties.length}`);
    console.log('Properties seeded successfully');
    console.log('Database seeding completed!');
  } catch (error) {
    console.error('Seeding failed:', error);
  }
};

// Run the seed function if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;