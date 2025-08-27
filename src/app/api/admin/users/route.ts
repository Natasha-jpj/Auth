import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const { email, password, roles, permissions, adminId } = await req.json();

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create or connect permissions
    const permissionConnectOrCreate = permissions.map((name: string) => ({
      where: { name },
      create: { name },
    }));

    // Create or connect roles, and attach permissions
    const roleConnectOrCreate = roles.map((name: string) => ({
      where: { name },
      create: {
        name,
        permissions: {
          connectOrCreate: permissionConnectOrCreate,
        },
      },
    }));

    // Create user and assign roles
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        createdById: adminId,
        roles: {
          create: roles.map((roleName: string) => ({
            role: {
              connectOrCreate: {
                where: { name: roleName },
                create: {
                  name: roleName,
                  permissions: {
                    connectOrCreate: permissionConnectOrCreate,
                  },
                },
              },
            },
          })),
        },
      },
    });

    return NextResponse.json({ message: 'User created successfully', user }, { status: 201 });
  } catch (error: any) {
    console.error('User creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}