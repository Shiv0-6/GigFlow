/**
 * Seed script — populates the DB with demo users and leads
 * Run: npx ts-node src/seed.ts
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gigflow';

// ─── Schemas (inline to keep seed self-contained) ────────────────────────────

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  password: String,
  role: { type: String, enum: ['admin', 'sales'], default: 'sales' },
}, { timestamps: true });

const leadSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  company: String,
  status: { type: String, enum: ['New', 'Contacted', 'Qualified', 'Lost'] },
  source: { type: String, enum: ['Website', 'Instagram', 'Referral'] },
  notes: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Lead = mongoose.model('Lead', leadSchema);

// ─── Seed data ────────────────────────────────────────────────────────────────

const LEADS_DATA = [
  { name: 'Priya Sharma', email: 'priya@techcorp.in', phone: '+91 98765 43210', company: 'TechCorp India', status: 'Qualified', source: 'Website', notes: 'Interested in enterprise plan' },
  { name: 'Rahul Gupta', email: 'rahul@startup.io', phone: '+91 87654 32109', company: 'Startup.io', status: 'Contacted', source: 'Instagram', notes: 'Following up next week' },
  { name: 'Ananya Patel', email: 'ananya@creative.co', company: 'Creative Co.', status: 'New', source: 'Referral' },
  { name: 'Vikram Singh', email: 'vikram@enterprise.com', phone: '+91 76543 21098', company: 'Enterprise Ltd', status: 'Lost', source: 'Website', notes: 'Budget constraints for Q1' },
  { name: 'Sneha Joshi', email: 'sneha@digital.in', company: 'Digital Agency', status: 'Qualified', source: 'Instagram' },
  { name: 'Arjun Mehta', email: 'arjun@saas.co', phone: '+91 65432 10987', company: 'SaaS Co.', status: 'Contacted', source: 'Website' },
  { name: 'Kavita Nair', email: 'kavita@consulting.biz', company: 'KN Consulting', status: 'New', source: 'Referral', notes: 'Referred by Priya Sharma' },
  { name: 'Deepak Rao', email: 'deepak@fintech.io', phone: '+91 54321 09876', company: 'FinTech IO', status: 'Qualified', source: 'Website' },
  { name: 'Meera Iyer', email: 'meera@ecommerce.in', company: 'Shop Fast', status: 'New', source: 'Instagram' },
  { name: 'Rohan Das', email: 'rohan@media.co', phone: '+91 43210 98765', company: 'Media Co.', status: 'Contacted', source: 'Referral' },
  { name: 'Pooja Verma', email: 'pooja@healthtech.in', company: 'HealthTech', status: 'Lost', source: 'Website', notes: 'Chose a competitor' },
  { name: 'Amit Choudhary', email: 'amit@logistics.co', phone: '+91 32109 87654', company: 'Logistics Plus', status: 'Qualified', source: 'Instagram' },
];

// ─── Main ─────────────────────────────────────────────────────────────────────

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await Lead.deleteMany({});
  console.log('🗑  Cleared existing data');

  // Create users
  const hashedAdmin = await bcrypt.hash('Admin@123', 12);
  const hashedSales = await bcrypt.hash('Sales@123', 12);

  const [admin, sales] = await User.insertMany([
    { name: 'Admin User', email: 'admin@gigflow.dev', password: hashedAdmin, role: 'admin' },
    { name: 'Sales User', email: 'sales@gigflow.dev', password: hashedSales, role: 'sales' },
  ]);

  console.log('👥 Created users: admin@gigflow.dev / sales@gigflow.dev');

  // Create leads — half from admin, half from sales
  const leadsWithOwner = LEADS_DATA.map((lead, i) => ({
    ...lead,
    createdBy: i < 6 ? admin._id : sales._id,
  }));

  await Lead.insertMany(leadsWithOwner);
  console.log(`📋 Created ${LEADS_DATA.length} leads`);

  console.log('\n🎉 Seed complete!');
  console.log('   Admin:  admin@gigflow.dev  / Admin@123');
  console.log('   Sales:  sales@gigflow.dev  / Sales@123');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
