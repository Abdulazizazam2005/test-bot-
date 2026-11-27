const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const ws = require('ws');
const { neonConfig } = require('@neondatabase/serverless');
const { PrismaNeon } = require('@prisma/adapter-neon');
const { PrismaClient } = require('@prisma/client');

// Neon bilan WebSocket (443-port) orqali ulanamiz — 5432-port yopiq tarmoqlarda ham ishlaydi
neonConfig.webSocketConstructor = ws;

function createClient() {
  const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

const prisma = global.__prisma || createClient();
if (process.env.NODE_ENV !== 'production') global.__prisma = prisma;

module.exports = prisma;
