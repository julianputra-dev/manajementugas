import 'dotenv/config';
import { PrismaClient, TaskLogAction, TaskPriority, TaskStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Memulai proses seeding database...');

  // 1. Buat atau perbarui 1 akun contoh untuk pengujian awal
  const demoEmail = 'demo@tasktracker.local';
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      name: 'Pengguna Demo',
      email: demoEmail,
      passwordHash,
    },
  });

  console.log(`Akun contoh siap: ${user.email}`);

  // 2. Buat 3 kategori contoh (Kuliah, Proyek, Pribadi)
  const categoryData = [
    { name: 'Kuliah', color: '#3B82F6' },
    { name: 'Proyek', color: '#10B981' },
    { name: 'Pribadi', color: '#F59E0B' },
  ];

  const categories = await Promise.all(
    categoryData.map((category) =>
      prisma.category.upsert({
        where: {
          userId_name: {
            userId: user.id,
            name: category.name,
          },
        },
        update: { color: category.color },
        create: {
          userId: user.id,
          name: category.name,
          color: category.color,
        },
      })
    )
  );

  const kuliahCategory = categories.find((c) => c.name === 'Kuliah');
  const proyekCategory = categories.find((c) => c.name === 'Proyek');

  console.log(`Kategori contoh siap: ${categories.map((c) => c.name).join(', ')}`);

  // 3. Buat 2 tugas contoh beserta task_logs awalnya (hanya jika belum ada tugas untuk akun demo)
  const existingTaskCount = await prisma.task.count({
    where: { userId: user.id },
  });

  if (existingTaskCount === 0) {
    const threeDaysLater = new Date();
    threeDaysLater.setDate(threeDaysLater.getDate() + 3);

    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);

    // Tugas 1: status TODO dengan log awal CREATED
    await prisma.task.create({
      data: {
        userId: user.id,
        categoryId: proyekCategory?.id ?? null,
        title: 'Menyelesaikan arsitektur backend Task Tracker',
        description:
          'Menyiapkan skema Prisma di Supabase PostgreSQL, middleware autentikasi JWT, dan validasi Zod.',
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
        dueDate: threeDaysLater,
        logs: {
          create: {
            userId: user.id,
            action: TaskLogAction.CREATED,
            previousStatus: null,
            newStatus: TaskStatus.TODO,
          },
        },
      },
    });

    // Tugas 2: status IN_PROGRESS dengan log CREATED dan STATUS_CHANGED
    await prisma.task.create({
      data: {
        userId: user.id,
        categoryId: kuliahCategory?.id ?? null,
        title: 'Merangkum materi Basis Data Relasional',
        description:
          'Mempelajari normalisasi tabel, foreign key constraint, dan strategi indexing untuk query cepat.',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.MEDIUM,
        dueDate: sevenDaysLater,
        logs: {
          create: [
            {
              userId: user.id,
              action: TaskLogAction.CREATED,
              previousStatus: null,
              newStatus: TaskStatus.TODO,
            },
            {
              userId: user.id,
              action: TaskLogAction.STATUS_CHANGED,
              previousStatus: TaskStatus.TODO,
              newStatus: TaskStatus.IN_PROGRESS,
            },
          ],
        },
      },
    });

    console.log('2 tugas contoh beserta task_logs awalnya berhasil dibuat.');
  } else {
    console.log('Tugas contoh sudah tersedia, melewati pembuatan tugas duplikat.');
  }

  console.log('Seeding database selesai.');
}

main()
  .catch((error) => {
    console.error('Terjadi kesalahan saat menjalankan seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
