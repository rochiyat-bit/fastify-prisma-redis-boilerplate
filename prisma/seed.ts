import { PrismaClient, Role, Priority } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.todo.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();

  console.log('✅ Cleared existing data');

  // Create tags
  const tags = await Promise.all([
    prisma.tag.create({ data: { name: 'work' } }),
    prisma.tag.create({ data: { name: 'personal' } }),
    prisma.tag.create({ data: { name: 'urgent' } }),
    prisma.tag.create({ data: { name: 'important' } }),
    prisma.tag.create({ data: { name: 'shopping' } }),
    prisma.tag.create({ data: { name: 'health' } }),
    prisma.tag.create({ data: { name: 'learning' } }),
    prisma.tag.create({ data: { name: 'finance' } }),
    prisma.tag.create({ data: { name: 'family' } }),
    prisma.tag.create({ data: { name: 'hobby' } }),
  ]);

  console.log(`✅ Created ${tags.length} tags`);

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: adminPassword,
      name: 'Admin User',
      role: Role.ADMIN,
    },
  });

  console.log('✅ Created admin user (admin@example.com / admin123)');

  // Create demo users
  const demoUsers = await Promise.all([
    prisma.user.create({
      data: {
        email: 'john.doe@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'John Doe',
        role: Role.USER,
      },
    }),
    prisma.user.create({
      data: {
        email: 'jane.smith@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Jane Smith',
        role: Role.USER,
      },
    }),
    prisma.user.create({
      data: {
        email: 'bob.johnson@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Bob Johnson',
        role: Role.USER,
      },
    }),
    prisma.user.create({
      data: {
        email: 'alice.williams@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Alice Williams',
        role: Role.USER,
      },
    }),
    prisma.user.create({
      data: {
        email: 'charlie.brown@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Charlie Brown',
        role: Role.USER,
      },
    }),
  ]);

  console.log(`✅ Created ${demoUsers.length} demo users`);

  // Create sample todos
  const allUsers = [admin, ...demoUsers];
  const todoData = [
    {
      title: 'Complete project documentation',
      description: 'Write comprehensive documentation for the new API',
      priority: Priority.HIGH,
      completed: false,
      tagNames: ['work', 'important'],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    },
    {
      title: 'Review pull requests',
      description: 'Review and merge pending pull requests',
      priority: Priority.MEDIUM,
      completed: false,
      tagNames: ['work'],
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Buy groceries',
      description: 'Milk, eggs, bread, vegetables',
      priority: Priority.LOW,
      completed: false,
      tagNames: ['personal', 'shopping'],
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Gym workout',
      description: 'Chest and triceps day',
      priority: Priority.MEDIUM,
      completed: true,
      tagNames: ['health', 'personal'],
      dueDate: null,
    },
    {
      title: 'Learn TypeScript advanced patterns',
      description: 'Study generics and conditional types',
      priority: Priority.MEDIUM,
      completed: false,
      tagNames: ['learning', 'work'],
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Pay electricity bill',
      description: 'Monthly electricity bill payment',
      priority: Priority.HIGH,
      completed: false,
      tagNames: ['finance', 'urgent'],
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Family dinner',
      description: 'Organize family dinner at favorite restaurant',
      priority: Priority.MEDIUM,
      completed: false,
      tagNames: ['family', 'personal'],
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Fix authentication bug',
      description: 'Investigate and fix token refresh issue',
      priority: Priority.HIGH,
      completed: true,
      tagNames: ['work', 'urgent'],
      dueDate: null,
    },
    {
      title: 'Practice guitar',
      description: 'Learn new chord progressions',
      priority: Priority.LOW,
      completed: false,
      tagNames: ['hobby', 'personal'],
      dueDate: null,
    },
    {
      title: 'Prepare presentation',
      description: 'Create slides for quarterly meeting',
      priority: Priority.HIGH,
      completed: false,
      tagNames: ['work', 'important'],
      dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Schedule dentist appointment',
      description: 'Regular checkup and cleaning',
      priority: Priority.MEDIUM,
      completed: false,
      tagNames: ['health', 'personal'],
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Update dependencies',
      description: 'Update npm packages to latest versions',
      priority: Priority.LOW,
      completed: false,
      tagNames: ['work'],
      dueDate: null,
    },
    {
      title: 'Read book chapter',
      description: 'Finish chapter 5 of Clean Code',
      priority: Priority.LOW,
      completed: true,
      tagNames: ['learning', 'personal'],
      dueDate: null,
    },
    {
      title: 'Setup CI/CD pipeline',
      description: 'Configure GitHub Actions for automated deployment',
      priority: Priority.HIGH,
      completed: false,
      tagNames: ['work', 'important'],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Car maintenance',
      description: 'Oil change and tire rotation',
      priority: Priority.MEDIUM,
      completed: false,
      tagNames: ['personal'],
      dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Write unit tests',
      description: 'Increase test coverage to 80%',
      priority: Priority.HIGH,
      completed: false,
      tagNames: ['work', 'important'],
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Plan vacation',
      description: 'Research and book summer vacation',
      priority: Priority.LOW,
      completed: false,
      tagNames: ['personal', 'family'],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Refactor database queries',
      description: 'Optimize slow queries and add indexes',
      priority: Priority.MEDIUM,
      completed: false,
      tagNames: ['work'],
      dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Submit tax documents',
      description: 'Gather and submit annual tax documents',
      priority: Priority.HIGH,
      completed: false,
      tagNames: ['finance', 'urgent'],
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Meditation practice',
      description: 'Daily 15-minute meditation session',
      priority: Priority.LOW,
      completed: true,
      tagNames: ['health', 'personal'],
      dueDate: null,
    },
  ];

  let todoCount = 0;
  for (const data of todoData) {
    const user = allUsers[Math.floor(Math.random() * allUsers.length)];
    const todoTags = tags.filter((tag) => data.tagNames.includes(tag.name));

    await prisma.todo.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        completed: data.completed,
        dueDate: data.dueDate,
        userId: user.id,
        tags: {
          connect: todoTags.map((tag) => ({ id: tag.id })),
        },
      },
    });
    todoCount++;
  }

  console.log(`✅ Created ${todoCount} sample todos`);

  console.log('🎉 Seed completed successfully!');
  console.log('\n📋 Summary:');
  console.log(`  - Admin: admin@example.com / admin123`);
  console.log(`  - Demo users: 5 users (password123)`);
  console.log(`  - Tags: ${tags.length}`);
  console.log(`  - Todos: ${todoCount}`);
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
