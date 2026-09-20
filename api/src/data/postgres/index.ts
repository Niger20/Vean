import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { envs } from '../../config/envs';

const adapter = new PrismaPg({ connectionString: envs.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });
