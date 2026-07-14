// ══════════════════════════════════════════════
// SEED FILE — Run once to setup initial data
// Command: node seed.js
// ══════════════════════════════════════════════
const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const User     = require('./models/User');
const Property = require('./models/Property');

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected for seeding...');

    // ── Clear existing data ──
    await User.deleteMany({});
    await Property.deleteMany({});
    console.log('🗑️  Cleared existing data.');

    // ── Create Admin ──
    const admin = await User.create({
      firstName: 'John',
      lastName:  'Singh',
      email:     process.env.ADMIN_EMAIL || 'admin@unicornvistarealty.com',
      phone:     '+919876543210',
      password:  process.env.ADMIN_PASSWORD || 'Admin@UVR2025',
      role:      'admin',
      isApproved: true,
    });
    console.log(`👑  Admin created: ${admin.email}`);

    // ── Create Sample Agent ──
    const agent = await User.create({
      firstName:   'Ramesh',
      lastName:    'Gupta',
      email:       'ramesh@unicornvistarealty.com',
      phone:       '+919123456789',
      password:    'Agent@123',
      role:        'agent',
      isApproved:  true,
      agencyName:  'Gupta Real Estate',
      reraLicense: 'RERA12345',
      experience:  7,
      primaryArea: 'Vasai West',
    });
    console.log(`🏢  Agent created: ${agent.email}`);

    // ── Create Sample Visitor ──
    await User.create({
      firstName: 'Rahul',
      lastName:  'Sharma',
      email:     'rahul@example.com',
      phone:     '+919876543210',
      password:  'Visitor@123',
      role:      'visitor',
    });
    console.log('👤  Visitor created: rahul@example.com');

    // ── Create Sample Properties ──
    const properties = await Property.insertMany([
      {
        title:        'Spacious 2 BHK Flat – Vasai West',
        description:  'Well-maintained 2 BHK flat near Vasai railway station. Society with 24hr security, lift, and parking. RERA approved. Ideal for families.',
        listingType:  'buy',
        propertyType: 'flat',
        price:        4200000,
        priceUnit:    'total',
        area:         850,
        bhk:          2,
        bedrooms:     2,
        bathrooms:    2,
        floor:        '5th',
        totalFloors:  10,
        facing:       'East',
        parking:      1,
        locality:     'Vasai West',
        address:      'Silver Park Society, Near Railway Station, Vasai West',
        landmark:     'Near Vasai Railway Station',
        amenities:    ['Car Parking', 'Vaastu Compliant', 'School', 'Power Backup', 'Lift Available', 'Children\'s play area', 'Intercom', '24 Hour Borewell Water', 'Gated Community', 'Landscape Garden'],
        reraNumber:   'P99000012345',
        isReraApproved: true,
        possession:   'ready',
        possessionDate: 'Nov 16',
        totalUnits:   48,
        floorPlanImage: 'https://images.unsplash.com/photo-1524813686514-a57563d77965?w=800',
        nearbyPlaces: [
          { type: 'School', name: 'St. Xavier\'s High School', distance: '1.2 km' },
          { type: 'Hospital', name: 'Ravi Hospital', distance: '0.8 km' },
          { type: 'Mall', name: 'Vasai Central Mall', distance: '2.5 km' }
        ],
        agent:        agent._id,
        status:       'active',
        isFeatured:   true,
        images:       [{ url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800', publicId: 'sample1' }],
      },
      {
        title:        'Modern 3 BHK Apartment – Virar East',
        description:  'Beautifully designed 3 BHK apartment in Virar East. Spacious living room, modular kitchen, covered parking. Close to schools and market.',
        listingType:  'rent',
        propertyType: 'flat',
        price:        14000,
        priceUnit:    'perMonth',
        area:         1100,
        bhk:          3,
        bedrooms:     3,
        bathrooms:    2,
        floor:        '3rd',
        totalFloors:  7,
        parking:      1,
        locality:     'Virar East',
        address:      'Yashwant Nagar, Virar East',
        amenities:    ['security', 'lift', 'parking', 'water', 'power', 'garden'],
        possession:   'ready',
        agent:        agent._id,
        status:       'active',
        isFeatured:   true,
        images:       [{ url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800', publicId: 'sample2' }],
      },
      {
        title:        'KDMC Approved Residential Plot – Nalasopara East',
        description:  'Prime residential plot in Nalasopara East. RERA & KDMC approved. All documents clear. Ideal for construction.',
        listingType:  'sell',
        propertyType: 'plot',
        price:        2800000,
        priceUnit:    'total',
        area:         1200,
        bhk:          0,
        locality:     'Nalasopara East',
        address:      'Main Road, Nalasopara East',
        reraNumber:   'P99000054321',
        isReraApproved: true,
        possession:   'ready',
        agent:        agent._id,
        status:       'active',
        images:       [{ url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800', publicId: 'sample3' }],
      },
      {
        title:        'Cozy 1 BHK Flat – Nalasopara West',
        description:  'Affordable 1 BHK flat perfect for bachelors and small families. Well-ventilated with good natural light. Close to local market.',
        listingType:  'buy',
        propertyType: 'flat',
        price:        2500000,
        priceUnit:    'total',
        area:         520,
        bhk:          1,
        bedrooms:     1,
        bathrooms:    1,
        floor:        '2nd',
        totalFloors:  5,
        parking:      0,
        locality:     'Nalasopara West',
        address:      'Shanti Nagar, Nalasopara West',
        amenities:    ['water', 'power', 'security'],
        possession:   'ready',
        agent:        agent._id,
        status:       'active',
        isFeatured:   false,
        images:       [{ url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', publicId: 'sample4' }],
      },
      {
        title:        'Premium 3 BHK Row House – Vasai East',
        description:  'Luxurious row house with private garden in gated community. Premium finishes, modular kitchen, 2-car parking.',
        listingType:  'buy',
        propertyType: 'rowhouse',
        price:        6800000,
        priceUnit:    'total',
        area:         1450,
        bhk:          3,
        bedrooms:     3,
        bathrooms:    3,
        parking:      2,
        locality:     'Vasai East',
        address:      'Silver Park, Vasai East',
        amenities:    ['security', 'parking', 'water', 'power', 'garden', 'cctv'],
        isReraApproved: true,
        possession:   'ready',
        agent:        agent._id,
        status:       'active',
        isFeatured:   true,
        images:       [{ url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800', publicId: 'sample5' }],
      },
    ]);

    console.log(`🏠  ${properties.length} sample properties created.`);
    console.log('');
    console.log('🎉 ════════════════════════════════════════');
    console.log('   SEED COMPLETE! Login credentials:');
    console.log('🎉 ════════════════════════════════════════');
    console.log(`👑  Admin:   ${admin.email} / Admin@UVR2025`);
    console.log(`🏢  Agent:   ramesh@unicornvistarealty.com / Agent@123`);
    console.log(`👤  Visitor: rahul@example.com / Visitor@123`);
    console.log('🎉 ════════════════════════════════════════');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed Error:', err.message);
    process.exit(1);
  }
};

seed();
