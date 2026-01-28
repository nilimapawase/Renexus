import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
    },
  });

  // Create regular user
  const userPassword = await bcrypt.hash('user123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'user@example.com',
      password: userPassword,
      firstName: 'Regular',
      lastName: 'User',
      role: 'MEMBER',
    },
  });

  // Create sample project
  const project = await prisma.project.create({
    data: {
      name: 'Sample Project',
      description: 'This is a sample project for testing',
      ownerId: admin.id,
      members: {
        connect: [{ id: admin.id }, { id: user.id }],
      },
    },
  });

  // Create sample tasks
  const tasks = await Promise.all([
    prisma.task.create({
      data: {
        title: 'Setup Development Environment',
        description: 'Set up the development environment for the project',
        status: 'DONE',
        priority: 'HIGH',
        projectId: project.id,
        creatorId: admin.id,
        assigneeId: user.id,
      },
    }),
    prisma.task.create({
      data: {
        title: 'Create Database Schema',
        description: 'Design and implement the database schema',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        projectId: project.id,
        creatorId: admin.id,
        assigneeId: admin.id,
      },
    }),
    prisma.task.create({
      data: {
        title: 'Implement Authentication',
        description: 'Implement user authentication and authorization',
        status: 'TODO',
        priority: 'MEDIUM',
        projectId: project.id,
        creatorId: admin.id,
        assigneeId: user.id,
      },
    }),
  ]);

  // Create sample comments
  await Promise.all([
    prisma.comment.create({
      data: {
        content: 'Environment setup completed successfully',
        taskId: tasks[0].id,
        userId: user.id,
      },
    }),
    prisma.comment.create({
      data: {
        content: 'Working on the database schema design',
        taskId: tasks[1].id,
        userId: admin.id,
      },
    }),
  ]);

  console.log('Seed data created successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 