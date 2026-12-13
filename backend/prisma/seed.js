import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  // Müdür bilgileri koddan değil .env dosyasından okunur
  const studentId = process.env.MANAGER_STUDENT_ID;
  const password = process.env.MANAGER_PASSWORD;
  const fullName = process.env.MANAGER_FULLNAME || 'AnCar Müdür';

  if (!studentId || !password) {
    throw new Error('.env içinde MANAGER_STUDENT_ID ve MANAGER_PASSWORD tanımlı olmalı.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // Hesap varsa şifresini günceller, yoksa oluşturur
  const manager = await prisma.user.upsert({
    where: { studentId },
    update: { passwordHash, fullName, isActive: true },
    create: { role: 'MANAGER', studentId, fullName, passwordHash, isActive: true }
  });

  console.log('Müdür hesabı hazır:', manager.studentId);
}

main()
  .catch((e) => {
    console.error('Hata oluştu:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
