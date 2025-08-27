import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const roles = await prisma.role.findMany({
      include: {
        permissions: true
      }
    });

    const permissions = await prisma.permission.findMany();

    return NextResponse.json({ roles, permissions });
  } catch (error) {
    console.error('Error fetching roles and permissions:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}