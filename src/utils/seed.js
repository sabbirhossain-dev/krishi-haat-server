import { connectDB } from '../config/db.js';
import { auth, clientPromise } from '../config/auth.js';
import { User } from '../modules/user/user.model.js';
import { Crop } from '../modules/crop/crop.model.js';
import { Batch } from '../modules/batch/batch.model.js';
import { Order } from '../modules/order/order.model.js';
import { Payment } from '../modules/payment/payment.model.js';

async function ensureUser({ name, email, password, role, phone, district, address, farmName, isVerified }) {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    existing.role = role;
    existing.isVerified = isVerified;
    if (farmName) existing.farmName = farmName;
    await existing.save();
    return existing;
  }

  await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
      role: role === 'admin' ? 'user' : role,
      phone,
      district,
      address,
      farmName: farmName || '',
    },
  });

  const updated = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { $set: { role, isVerified, farmName: farmName || '' } },
    { new: true }
  );
  return updated;
}

function futureDate(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d;
}

function pastDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d;
}

async function seed() {
  try {
    await connectDB();
    await clientPromise;

    console.log('Seeding users...');
    await ensureUser({
      name: 'KrishiHaat Admin',
      email: 'admin@krishihaat.com',
      password: 'Admin123',
      role: 'admin',
      phone: '01700000001',
      district: 'Dhaka',
      address: 'Gulshan-2, Dhaka',
      isVerified: true,
    });

    const op1 = await ensureUser({
      name: 'Abdur Rahim',
      email: 'rahim.farm@krishihaat.com',
      password: 'Operator123',
      role: 'operator',
      phone: '01711111111',
      district: 'Rajshahi',
      address: 'Bagha, Rajshahi',
      farmName: 'Barind Mango Growers',
      isVerified: true,
    });

    const op2 = await ensureUser({
      name: 'Karim Uddin',
      email: 'karim.agro@krishihaat.com',
      password: 'Operator123',
      role: 'operator',
      phone: '01822222222',
      district: 'Dinajpur',
      address: 'Birol, Dinajpur',
      farmName: 'Padma Agro Cooperative',
      isVerified: true,
    });

    await ensureUser({
      name: 'Jamal Hossain',
      email: 'pending.farm@krishihaat.com',
      password: 'Operator123',
      role: 'operator',
      phone: '01933333333',
      district: 'Sylhet',
      address: 'Beanibazar, Sylhet',
      farmName: 'Surma Valley Farms',
      isVerified: false,
    });

    const buyer = await ensureUser({
      name: 'Nusrat Jahan',
      email: 'buyer@krishihaat.com',
      password: 'Buyer123',
      role: 'user',
      phone: '01755555555',
      district: 'Dhaka',
      address: 'Dhanmondi 27, Dhaka',
      isVerified: false,
    });

    console.log('Seeding crops...');
    const cropList = [
      {
        name: 'Himsagar Mango',
        category: 'Fruit',
        image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=800&q=80',
        season: 'May to July',
        description: 'Sweet, fiberless Rajshahi Himsagar mangoes ripened naturally on the tree.',
        isActive: true,
      },
      {
        name: 'Bombai Lychee',
        category: 'Fruit',
        image: 'https://images.unsplash.com/photo-1591616455264-b5e7f6d6c3e9?w=800&q=80',
        season: 'May to June',
        description: 'Juicy Dinajpur Bombai lychees handpicked at peak sweetness.',
        isActive: true,
      },
      {
        name: 'Chinigura Aromatic Rice',
        category: 'Rice & Grain',
        image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&q=80',
        season: 'November to January',
        description: 'Traditional short-grain aromatic rice ideal for polao and festive dishes.',
        isActive: true,
      },
      {
        name: 'Sundarbans Raw Honey',
        category: 'Honey & Dairy',
        image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&q=80',
        season: 'March to May',
        description: 'Unfiltered wildflower honey collected by traditional mouals.',
        isActive: true,
      },
      {
        name: 'Padma Hilsa Fish',
        category: 'Fish',
        image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&q=80',
        season: 'August to October',
        description: 'Fresh river-caught silver Hilsa packed in insulated ice boxes.',
        isActive: true,
      },
      {
        name: 'Bogura Red Chili',
        category: 'Spice',
        image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=800&q=80',
        season: 'February to April',
        description: 'Sun-dried aromatic red chilies grown along riverbanks.',
        isActive: true,
      },
      {
        name: 'Bitter Gourd & Winter Veg',
        category: 'Vegetable',
        image: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c12e8c?w=800&q=80',
        season: 'November to February',
        description: 'Pesticide-free seasonal farm vegetables harvested at dawn.',
        isActive: true,
      },
      {
        name: 'Black Seed Honey',
        category: 'Honey & Dairy',
        image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=800&q=80',
        season: 'February to April',
        description: 'Pure kalojira flower honey from Faridpur apiaries.',
        isActive: true,
      },
    ];

    const cropMap = {};
    for (const c of cropList) {
      const doc = await Crop.findOneAndUpdate(
        { name: c.name },
        { $set: c },
        { upsert: true, new: true }
      );
      cropMap[c.name] = doc;
    }

    const existingBatchesCount = await Batch.countDocuments();
    if (existingBatchesCount === 0) {
      console.log('Seeding batches...');
      const batchPayloads = [
        {
          crop: cropMap['Himsagar Mango'],
          title: 'Rajshahi Himsagar Mango - Early Harvest',
          description: 'Directly from Bagha orchards, carbide-free, packed in 10kg ventilated crates.',
          district: 'Rajshahi',
          harvestDate: futureDate(12),
          totalKg: 1000,
          availableKg: 820,
          pricePerKg: 120,
          minOrderKg: 5,
          deliveryCharge: 80,
          status: 'open',
          op: op1,
        },
        {
          crop: cropMap['Bombai Lychee'],
          title: 'Dinajpur Birol Bombai Lychee',
          description: 'Freshly plucked morning batch with stems intact for maximum shelf life.',
          district: 'Dinajpur',
          harvestDate: futureDate(8),
          totalKg: 500,
          availableKg: 350,
          pricePerKg: 260,
          minOrderKg: 3,
          deliveryCharge: 100,
          status: 'open',
          op: op2,
        },
        {
          crop: cropMap['Chinigura Aromatic Rice'],
          title: 'Dinajpur New-Season Chinigura Rice',
          description: 'Aromatic stone-milled Chinigura rice directly from farmer cooperative.',
          district: 'Dinajpur',
          harvestDate: futureDate(18),
          totalKg: 2000,
          availableKg: 1650,
          pricePerKg: 135,
          minOrderKg: 10,
          deliveryCharge: 90,
          status: 'open',
          op: op2,
        },
        {
          crop: cropMap['Sundarbans Raw Honey'],
          title: 'Satkhira Khalisha Flower Raw Honey',
          description: '100% pure, lab-checked raw honey harvested by licensed moual teams.',
          district: 'Satkhira',
          harvestDate: futureDate(15),
          totalKg: 300,
          availableKg: 210,
          pricePerKg: 750,
          minOrderKg: 2,
          deliveryCharge: 70,
          status: 'open',
          op: op1,
        },
        {
          crop: cropMap['Padma Hilsa Fish'],
          title: 'Chandpur Padma Silver Hilsa (1kg+)',
          description: 'Chilled directly on the boat, delivered in food-grade insulated boxes.',
          district: 'Chandpur',
          harvestDate: futureDate(5),
          totalKg: 400,
          availableKg: 280,
          pricePerKg: 1450,
          minOrderKg: 2,
          deliveryCharge: 150,
          status: 'open',
          op: op2,
        },
        {
          crop: cropMap['Bogura Red Chili'],
          title: 'Bogura Char Sun-Dried Red Chili',
          description: 'Vibrant natural color and rich aroma without artificial dyes.',
          district: 'Bogura',
          harvestDate: futureDate(22),
          totalKg: 600,
          availableKg: 540,
          pricePerKg: 320,
          minOrderKg: 3,
          deliveryCharge: 75,
          status: 'open',
          op: op1,
        },
        {
          crop: cropMap['Bitter Gourd & Winter Veg'],
          title: 'Jessore Fresh Pesticide-Free Vegetable Box',
          description: 'Assorted farm-fresh winter vegetables harvested before sunrise.',
          district: 'Jashore',
          harvestDate: futureDate(6),
          totalKg: 800,
          availableKg: 620,
          pricePerKg: 65,
          minOrderKg: 5,
          deliveryCharge: 60,
          status: 'open',
          op: op2,
        },
        {
          crop: cropMap['Black Seed Honey'],
          title: 'Faridpur Pure Kalojira Honey Batch',
          description: 'Dark, rich, medicinal-grade black seed honey from single-origin hives.',
          district: 'Faridpur',
          harvestDate: futureDate(20),
          totalKg: 250,
          availableKg: 190,
          pricePerKg: 850,
          minOrderKg: 2,
          deliveryCharge: 70,
          status: 'open',
          op: op1,
        },
        {
          crop: cropMap['Himsagar Mango'],
          title: 'Chapainawabganj Premium Himsagar (Sold Out)',
          description: 'First-pick export quality Himsagar mangoes.',
          district: 'Chapainawabganj',
          harvestDate: futureDate(10),
          totalKg: 400,
          availableKg: 0,
          pricePerKg: 140,
          minOrderKg: 5,
          deliveryCharge: 80,
          status: 'open',
          op: op1,
        },
        {
          crop: cropMap['Chinigura Aromatic Rice'],
          title: 'Naogaon Aged Chinigura Rice Batch',
          description: 'Dispatched batch currently on the way to Dhaka hub.',
          district: 'Naogaon',
          harvestDate: pastDate(1),
          totalKg: 500,
          availableKg: 100,
          pricePerKg: 130,
          minOrderKg: 10,
          deliveryCharge: 90,
          status: 'dispatched',
          op: op2,
        },
        {
          crop: cropMap['Bombai Lychee'],
          title: 'Rajshahi Early Lychee Harvest (Delivered)',
          description: 'Successfully harvested and delivered to all pre-order buyers.',
          district: 'Rajshahi',
          harvestDate: pastDate(5),
          totalKg: 300,
          availableKg: 50,
          pricePerKg: 240,
          minOrderKg: 3,
          deliveryCharge: 80,
          status: 'delivered',
          op: op1,
        },
      ];

      const createdBatches = await Batch.insertMany(
        batchPayloads.map((b) => ({
          cropId: b.crop._id,
          cropName: b.crop.name,
          category: b.crop.category,
          title: b.title,
          description: b.description,
          image: b.crop.image,
          district: b.district,
          harvestDate: b.harvestDate,
          totalKg: b.totalKg,
          availableKg: b.availableKg,
          pricePerKg: b.pricePerKg,
          minOrderKg: b.minOrderKg,
          deliveryCharge: b.deliveryCharge,
          status: b.status,
          operatorName: b.op.name,
          operatorEmail: b.op.email,
          farmName: b.op.farmName,
        }))
      );

      console.log('Seeding sample orders and payments...');
      const sampleOrders = [
        {
          batch: createdBatches[0],
          quantityKg: 10,
          status: 'confirmed',
          tranId: 'KH_SEED_001',
        },
        {
          batch: createdBatches[2],
          quantityKg: 20,
          status: 'confirmed',
          tranId: 'KH_SEED_002',
        },
        {
          batch: createdBatches[9],
          quantityKg: 15,
          status: 'dispatched',
          tranId: 'KH_SEED_003',
        },
        {
          batch: createdBatches[10],
          quantityKg: 5,
          status: 'delivered',
          tranId: 'KH_SEED_004',
        },
      ];

      for (const item of sampleOrders) {
        const totalAmount = item.quantityKg * item.batch.pricePerKg + item.batch.deliveryCharge;
        const order = await Order.create({
          batchId: item.batch._id,
          batchTitle: item.batch.title,
          cropName: item.batch.cropName,
          image: item.batch.image,
          harvestDate: item.batch.harvestDate,
          operatorEmail: item.batch.operatorEmail,
          farmName: item.batch.farmName,
          buyerName: buyer.name,
          buyerEmail: buyer.email,
          buyerPhone: buyer.phone,
          deliveryAddress: buyer.address,
          deliveryDistrict: buyer.district,
          quantityKg: item.quantityKg,
          pricePerKg: item.batch.pricePerKg,
          deliveryCharge: item.batch.deliveryCharge,
          totalAmount,
          status: item.status,
          paymentStatus: 'paid',
          tranId: item.tranId,
        });

        await Payment.create({
          orderId: order._id,
          batchId: item.batch._id,
          tranId: item.tranId,
          valId: `pi_seed_${item.tranId}`,
          amount: totalAmount,
          currency: 'BDT',
          status: 'VALID',
          cardType: 'Stripe Card',
          buyerEmail: buyer.email,
          operatorEmail: item.batch.operatorEmail,
          cropName: item.batch.cropName,
        });
      }
    }

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
