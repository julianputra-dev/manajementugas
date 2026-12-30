import { z } from 'zod';

const taskStatusValues = ['TODO', 'IN_PROGRESS', 'DONE'] as const;
const taskPriorityValues = ['LOW', 'MEDIUM', 'HIGH'] as const;
const taskSortByValues = ['dueDate', 'priority', 'createdAt'] as const;
const sortOrderValues = ['asc', 'desc'] as const;

const emailField = z
  .string({ required_error: 'Email wajib diisi', invalid_type_error: 'Email harus berupa teks' })
  .trim()
  .toLowerCase()
  .email('Format email tidak valid');

const hexColorField = z
  .string({ invalid_type_error: 'Warna kategori harus berupa teks' })
  .trim()
  .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, 'Format warna harus berupa kode hex yang valid (contoh: #3B82F6)');

const dueDateField = z
  .string({ invalid_type_error: 'Tanggal tenggat harus berupa teks tanggal yang valid' })
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Format tanggal tenggat tidak valid',
  });

const statusEnumField = z.enum(taskStatusValues, {
  errorMap: () => ({ message: 'Status tugas harus salah satu dari TODO, IN_PROGRESS, atau DONE' }),
});

const priorityEnumField = z.enum(taskPriorityValues, {
  errorMap: () => ({ message: 'Prioritas tugas harus salah satu dari LOW, MEDIUM, atau HIGH' }),
});

const categoryIdField = z
  .string({ invalid_type_error: 'ID kategori harus berupa teks UUID' })
  .uuid('Format ID kategori tidak valid');

export const idParamSchema = z.object({
  id: z
    .string({ required_error: 'Parameter ID wajib diisi' })
    .uuid('Format ID tidak valid (harus berupa UUID)'),
});

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Nama wajib diisi', invalid_type_error: 'Nama harus berupa teks' })
    .trim()
    .min(2, 'Nama minimal terdiri dari 2 karakter')
    .max(100, 'Nama maksimal 100 karakter'),
  email: emailField,
  password: z
    .string({ required_error: 'Password wajib diisi', invalid_type_error: 'Password harus berupa teks' })
    .min(8, 'Password minimal terdiri dari 8 karakter')
    .max(100, 'Password maksimal 100 karakter'),
});

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string({ required_error: 'Password wajib diisi', invalid_type_error: 'Password harus berupa teks' })
    .min(1, 'Password wajib diisi'),
});

export const createCategorySchema = z.object({
  name: z
    .string({ required_error: 'Nama kategori wajib diisi', invalid_type_error: 'Nama kategori harus berupa teks' })
    .trim()
    .min(1, 'Nama kategori wajib diisi')
    .max(50, 'Nama kategori maksimal 50 karakter'),
  color: hexColorField.optional().nullable(),
});

export const updateCategorySchema = z
  .object({
    name: z
      .string({ invalid_type_error: 'Nama kategori harus berupa teks' })
      .trim()
      .min(1, 'Nama kategori tidak boleh kosong')
      .max(50, 'Nama kategori maksimal 50 karakter')
      .optional(),
    color: hexColorField.optional().nullable(),
  })
  .refine((data) => data.name !== undefined || data.color !== undefined, {
    message: 'Minimal satu field (nama atau warna) harus diisi untuk memperbarui kategori',
  });

export const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Judul tugas wajib diisi', invalid_type_error: 'Judul tugas harus berupa teks' })
    .trim()
    .min(1, 'Judul tugas wajib diisi')
    .max(200, 'Judul tugas maksimal 200 karakter'),
  description: z
    .string({ invalid_type_error: 'Deskripsi tugas harus berupa teks' })
    .trim()
    .max(2000, 'Deskripsi tugas maksimal 2000 karakter')
    .optional()
    .nullable(),
  status: statusEnumField.optional().default('TODO'),
  priority: priorityEnumField.optional().default('MEDIUM'),
  dueDate: dueDateField.optional().nullable(),
  categoryId: categoryIdField.optional().nullable(),
});

export const updateTaskSchema = z
  .object({
    title: z
      .string({ invalid_type_error: 'Judul tugas harus berupa teks' })
      .trim()
      .min(1, 'Judul tugas tidak boleh kosong')
      .max(200, 'Judul tugas maksimal 200 karakter')
      .optional(),
    description: z
      .string({ invalid_type_error: 'Deskripsi tugas harus berupa teks' })
      .trim()
      .max(2000, 'Deskripsi tugas maksimal 2000 karakter')
      .optional()
      .nullable(),
    status: statusEnumField.optional(),
    priority: priorityEnumField.optional(),
    dueDate: dueDateField.optional().nullable(),
    categoryId: categoryIdField.optional().nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Minimal satu field harus diisi untuk memperbarui tugas',
  });

export const taskQuerySchema = z.object({
  search: z.string().trim().max(200, 'Kata kunci pencarian maksimal 200 karakter').optional(),
  status: z
    .enum(taskStatusValues, {
      errorMap: () => ({ message: 'Filter status tidak valid (gunakan TODO, IN_PROGRESS, atau DONE)' }),
    })
    .optional(),
  priority: z
    .enum(taskPriorityValues, {
      errorMap: () => ({ message: 'Filter prioritas tidak valid (gunakan LOW, MEDIUM, atau HIGH)' }),
    })
    .optional(),
  categoryId: z.string().uuid('Filter ID kategori harus berupa UUID yang valid').optional(),
  sortBy: z
    .enum(taskSortByValues, {
      errorMap: () => ({ message: 'Parameter sortBy harus dueDate, priority, atau createdAt' }),
    })
    .optional()
    .default('createdAt'),
  sortOrder: z
    .enum(sortOrderValues, {
      errorMap: () => ({ message: 'Parameter sortOrder harus asc atau desc' }),
    })
    .optional()
    .default('desc'),
  page: z.coerce
    .number({ invalid_type_error: 'Nomor halaman harus berupa angka' })
    .int('Nomor halaman harus berupa bilangan bulat')
    .min(1, 'Nomor halaman minimal 1')
    .optional()
    .default(1),
  limit: z.coerce
    .number({ invalid_type_error: 'Batas data per halaman harus berupa angka' })
    .int('Batas data per halaman harus berupa bilangan bulat')
    .min(1, 'Batas data per halaman minimal 1')
    .max(100, 'Batas data per halaman maksimal 100')
    .optional()
    .default(10),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskQueryInput = z.infer<typeof taskQuerySchema>;
