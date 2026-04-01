import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const main = async () => {
  console.log('🌱 Seeding database...\n');

  // Admin user
  const adminEmail = 'admin@zorvyn.com';
  let admin = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (!admin) {
    admin = await prisma.user.create({
      data: { name: 'Admin', email: adminEmail, password: await bcrypt.hash('admin123', 12), role: 'admin', status: 'active' },
    });
    console.log(`✅ Admin user created: ${admin.email}`);
  } else {
    console.log(`⏩ Admin user already exists: ${admin.email}`);
  }

  // Categories
  const categoryNames = ['Salary', 'Freelance', 'Investment', 'Rent', 'Utilities', 'Groceries', 'Transportation', 'Entertainment', 'Healthcare', 'Education', 'Other'];
  const categories = {};

  for (const name of categoryNames) {
    categories[name] = await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }
  console.log(`✅ ${categoryNames.length} categories seeded`);

  // Sample records
  if ((await prisma.record.count()) === 0) {
    const samples = [
      { amount: 5000, type: 'income', categoryId: categories['Salary'].id, date: new Date('2026-01-15'), notes: 'January salary' },
      { amount: 1200, type: 'expense', categoryId: categories['Rent'].id, date: new Date('2026-01-01'), notes: 'Monthly rent' },
      { amount: 150, type: 'expense', categoryId: categories['Utilities'].id, date: new Date('2026-01-05'), notes: 'Electricity bill' },
      { amount: 800, type: 'income', categoryId: categories['Freelance'].id, date: new Date('2026-02-10'), notes: 'Logo design project' },
      { amount: 300, type: 'expense', categoryId: categories['Groceries'].id, date: new Date('2026-02-12'), notes: 'Weekly groceries' },
      { amount: 5000, type: 'income', categoryId: categories['Salary'].id, date: new Date('2026-02-15'), notes: 'February salary' },
      { amount: 200, type: 'expense', categoryId: categories['Entertainment'].id, date: new Date('2026-02-20'), notes: 'Movie tickets' },
      { amount: 2500, type: 'income', categoryId: categories['Investment'].id, date: new Date('2026-03-01'), notes: 'Stock dividends' },
      { amount: 1200, type: 'expense', categoryId: categories['Rent'].id, date: new Date('2026-03-01'), notes: 'Monthly rent' },
      { amount: 75, type: 'expense', categoryId: categories['Transportation'].id, date: new Date('2026-03-10'), notes: 'Metro pass' },
    ];

    for (const record of samples) {
      await prisma.record.create({ data: { ...record, userId: admin.id } });
    }
    console.log(`✅ ${samples.length} sample records seeded`);
  } else {
    console.log('⏩ Records already exist, skipping seed');
  }

  console.log('\n🎉 Seeding complete!');
};

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
