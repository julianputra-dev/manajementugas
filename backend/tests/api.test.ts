import request from 'supertest';
import app from '../src/server';
import { prisma } from '../src/utils/prisma';

/**
 * Integration Test untuk REST API Task & Activity Tracker.
 * Menguji alur Autentikasi, validasi payload, CRUD Tugas + Activity Log otomatis,
 * serta proteksi kepemilikan resource (Anti-IDOR 403 Forbidden).
 */
describe('Task & Activity Tracker API Integration Tests', () => {
  // Gunakan email unik berbasis timestamp agar pengujian selalu bersih dan tidak bentrok
  const timestamp = Date.now();
  const userAEmail = `test-user-a-${timestamp}@tasktracker.test`;
  const userBEmail = `test-user-b-${timestamp}@tasktracker.test`;
  const testPassword = 'Password123!';

  // Supertest agent menyimpan HTTP-Only Cookie secara otomatis seperti browser
  const agentA = request.agent(app);
  const agentB = request.agent(app);

  // Pastikan koneksi ke Supabase PostgreSQL sudah siap sebelum pengujian berjalan
  beforeAll(async () => {
    await prisma.$connect();
  });

  // Bersihkan seluruh akun uji (beserta tugas & task_logs lewat ON DELETE CASCADE) setelah test selesai
  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [userAEmail, userBEmail],
        },
      },
    });
    await prisma.$disconnect();
  });

  // Skenario 1: Akses endpoint privat tanpa cookie wajib ditolak (401 Unauthorized)
  test('GET /api/auth/me tanpa cookie harus mengembalikan 401 Unauthorized', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  // Skenario 2a: Register gagal (400 Bad Request) dengan error per-field saat input tidak valid
  test('POST /api/auth/register gagal (400) saat email tidak valid atau field kosong', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'format-email-salah',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors.name).toBeDefined();
    expect(res.body.errors.email).toBeDefined();
    expect(res.body.errors.password).toBeDefined();
  });

  // Skenario 2b: Register akun baru berhasil (201 Created) saat data valid
  test('POST /api/auth/register berhasil (201) saat data valid', async () => {
    const res = await agentA.post('/api/auth/register').send({
      name: 'Akun Uji A',
      email: userAEmail,
      password: testPassword,
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe(userAEmail);
    expect(res.body.data.passwordHash).toBeUndefined();
  });

  // Skenario 3: Login berhasil (200 OK) dan mengembalikan header Set-Cookie HTTP-Only JWT
  test('POST /api/auth/login berhasil (200) dan mengembalikan header Set-Cookie', async () => {
    const res = await agentA.post('/api/auth/login').send({
      email: userAEmail,
      password: testPassword,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe(userAEmail);

    const setCookieHeader = res.headers['set-cookie'];
    expect(setCookieHeader).toBeDefined();
    const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : [String(setCookieHeader)];
    expect(cookies.some((cookie) => cookie.startsWith('token=') && cookie.includes('HttpOnly'))).toBe(
      true
    );
  });

  // Skenario 4: Siklus penuh CRUD tugas + pencatatan otomatis Activity Log (CREATED & STATUS_CHANGED)
  test('Siklus penuh CRUD tugas: buat (201), ubah status (200), cek logs (CREATED & STATUS_CHANGED), dan hapus (200)', async () => {
    // 1. Buat tugas baru
    const createRes = await agentA.post('/api/tasks').send({
      title: 'Tugas Integration Test',
      description: 'Menguji pencatatan activity log otomatis',
      status: 'TODO',
      priority: 'HIGH',
    });

    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    const createdTaskId: string = createRes.body.data.id;
    expect(createdTaskId).toBeDefined();

    // 2. Ubah status dari TODO ke IN_PROGRESS
    const updateRes = await agentA.patch(`/api/tasks/${createdTaskId}`).send({
      status: 'IN_PROGRESS',
    });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.success).toBe(true);
    expect(updateRes.body.data.status).toBe('IN_PROGRESS');

    // 3. Cek detail tugas beserta logs (harus berisi CREATED dan STATUS_CHANGED)
    const detailRes = await agentA.get(`/api/tasks/${createdTaskId}`);

    expect(detailRes.status).toBe(200);
    expect(detailRes.body.success).toBe(true);
    expect(Array.isArray(detailRes.body.data.logs)).toBe(true);

    const actions = detailRes.body.data.logs.map((log: { action: string }) => log.action);
    expect(actions).toContain('CREATED');
    expect(actions).toContain('STATUS_CHANGED');

    // 4. Hapus tugas secara permanen
    const deleteRes = await agentA.delete(`/api/tasks/${createdTaskId}`);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.success).toBe(true);

    // Pastikan tugas sudah benar-benar hilang (404 Not Found)
    const afterDeleteRes = await agentA.get(`/api/tasks/${createdTaskId}`);
    expect(afterDeleteRes.status).toBe(404);
  });

  // Skenario 5: Uji Anti-IDOR — Akun B ditolak (403 Forbidden) mengakses/mengubah/menghapus tugas Akun A
  test('Anti-IDOR: Akun B ditolak dengan 403 Forbidden saat melihat, mengubah, atau menghapus tugas Akun A', async () => {
    // Akun A membuat satu tugas privat
    const taskARes = await agentA.post('/api/tasks').send({
      title: 'Tugas Privat Milik Akun A',
      priority: 'MEDIUM',
    });
    expect(taskARes.status).toBe(201);
    const taskAId: string = taskARes.body.data.id;

    // Daftarkan Akun B (agentB otomatis menyimpan cookie JWT milik Akun B)
    const registerBRes = await agentB.post('/api/auth/register').send({
      name: 'Akun Uji B',
      email: userBEmail,
      password: testPassword,
    });
    expect(registerBRes.status).toBe(201);

    // Akun B mencoba melihat detail tugas Akun A -> 403 Forbidden
    const getForbiddenRes = await agentB.get(`/api/tasks/${taskAId}`);
    expect(getForbiddenRes.status).toBe(403);
    expect(getForbiddenRes.body.success).toBe(false);

    // Akun B mencoba mengubah tugas Akun A -> 403 Forbidden
    const patchForbiddenRes = await agentB.patch(`/api/tasks/${taskAId}`).send({
      title: 'Mencoba Membajak Tugas Akun A',
    });
    expect(patchForbiddenRes.status).toBe(403);
    expect(patchForbiddenRes.body.success).toBe(false);

    // Akun B mencoba menghapus tugas Akun A -> 403 Forbidden
    const deleteForbiddenRes = await agentB.delete(`/api/tasks/${taskAId}`);
    expect(deleteForbiddenRes.status).toBe(403);
    expect(deleteForbiddenRes.body.success).toBe(false);
  });
});
