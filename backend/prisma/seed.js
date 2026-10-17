import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Müdür hesabı kontrol ediliyor ve oluşturuluyor...');

  // İstediğin kullanıcı adı ve şifreyi buraya yaz (Örn: 220101001 / AnCar2026!)
  const studentId = '24453432';
  const password = '1313.Talha';

  const passwordHash = await bcrypt.hash(password, 10);

  // Varsa eskileri temizle
  await prisma.user.deleteMany({
    where: { studentId: studentId }
  });

  // Yeni müdür kaydı oluştur
  const manager = await prisma.user.create({
    data: {
      role: 'MANAGER',
      studentId: studentId,
      fullName: 'Muhammed Talha Karadaş',
      passwordHash: passwordHash,
      isActive: true
    }
  });

  console.log('✅ Müdür hesabı hazır:');
  console.log('Kullanıcı Adı :', manager.studentId);
  console.log('Şifre         :', password);
}

main()
  .catch((e) => {
    console.error('Hata oluştu:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });