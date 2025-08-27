import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create initial admin
  const hashedPassword = await bcrypt.hash('adminpassword', 12);

  const admin = await prisma.admin.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: hashedPassword,
    },
  });

  // Create permissions
  const permissionsData = [
    { name: 'CREATE_USER', description: 'Create new users' },
    { name: 'DELETE_USER', description: 'Delete users' },
    { name: 'MANAGE_ROLES', description: 'Manage roles and permissions' },
  ];

  const permissions = [];
  for (const perm of permissionsData) {
    const permission = await prisma.permission.upsert({
      where: { name: perm.name },
      update: {},
      create: perm,
    });
    permissions.push(permission);
  }

  // Create SUPER_ADMIN role with permissions
  const adminRole = await prisma.role.upsert({
    where: { name: 'SUPER_ADMIN' },
    update: {},
    create: {
      name: 'SUPER_ADMIN',
      description: 'Full system access',
      permissions: {
        connect: permissions.map((p) => ({ id: p.id })),
      },
    },
  });

  // Assign role to admin
  await prisma.adminRole.upsert({
    where: { adminId_roleId: { adminId: admin.id, roleId: adminRole.id } },
    update: {},
    create: {
      adminId: admin.id,
      roleId: adminRole.id,
    },
  });

  console.log('✅ Database seeded successfully');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });