/**
 * Spesifikasi OpenAPI 3.0 untuk dokumentasi API interaktif Swagger UI (/api-docs).
 * Mendokumentasikan seluruh endpoint Auth, Categories, dan Tasks beserta contoh respons sukses & error.
 */
export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Task & Activity Tracker API',
    version: '1.0.0',
    description:
      'Dokumentasi RESTful API untuk aplikasi Task & Activity Tracker menggunakan Express, TypeScript, Prisma ORM (Supabase PostgreSQL), dan autentikasi HTTP-Only Cookie JWT.',
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Server Pengembangan Lokal',
    },
  ],
  tags: [
    { name: 'Health', description: 'Pemeriksaan status kesehatan server' },
    { name: 'Auth', description: 'Registrasi, login, logout, dan profil sesi aktif (HTTP-Only Cookie JWT)' },
    { name: 'Categories', description: 'Manajemen kategori kustom per pengguna (dilindungi anti-IDOR)' },
    { name: 'Tasks', description: 'CRUD tugas, server-side filter/search/sort/pagination, dan activity log otomatis' },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'token',
        description: 'Token JWT yang disimpan otomatis di HTTP-Only Cookie setelah login atau register.',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' },
          name: { type: 'string', example: 'Pengguna Demo' },
          email: { type: 'string', format: 'email', example: 'demo@tasktracker.local' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Category: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'Proyek' },
          color: { type: 'string', nullable: true, example: '#10B981' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      TaskLog: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          taskId: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          action: { type: 'string', enum: ['CREATED', 'STATUS_CHANGED'] },
          previousStatus: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE'], nullable: true },
          newStatus: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE'] },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Task: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
          categoryId: { type: 'string', format: 'uuid', nullable: true },
          title: { type: 'string', example: 'Menyelesaikan arsitektur backend' },
          description: { type: 'string', nullable: true, example: 'Setup Prisma, Auth, dan CRUD.' },
          status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE'], example: 'TODO' },
          priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'], example: 'HIGH' },
          dueDate: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          category: {
            type: 'object',
            nullable: true,
            properties: {
              id: { type: 'string', format: 'uuid' },
              name: { type: 'string', example: 'Proyek' },
              color: { type: 'string', nullable: true, example: '#10B981' },
            },
          },
        },
      },
      PaginationMeta: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          totalItems: { type: 'integer', example: 25 },
          totalPages: { type: 'integer', example: 3 },
        },
      },
      ValidationErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validasi input gagal' },
          errors: {
            type: 'object',
            additionalProperties: { type: 'string' },
            example: { title: 'Judul tugas wajib diisi' },
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Pesan error deskriptif' },
        },
      },
    },
    responses: {
      BadRequest: {
        description: '400 Bad Request — Validasi input atau format parameter gagal',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
          },
        },
      },
      Unauthorized: {
        description: '401 Unauthorized — Cookie token kosong, tidak valid, atau kredensial salah',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: {
              success: false,
              message: 'Tidak terautentikasi. Silakan login terlebih dahulu.',
            },
          },
        },
      },
      Forbidden: {
        description: '403 Forbidden — Resource ada tetapi milik pengguna lain (anti-IDOR)',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: {
              success: false,
              message: 'Anda tidak memiliki izin untuk mengakses resource ini',
            },
          },
        },
      },
      NotFound: {
        description: '404 Not Found — Resource tidak ditemukan',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: {
              success: false,
              message: 'Data tidak ditemukan',
            },
          },
        },
      },
      Conflict: {
        description: '409 Conflict — Data duplikat (email atau nama kategori sudah terdaftar)',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ErrorResponse' },
            example: {
              success: false,
              message: 'Data sudah terdaftar dan tidak boleh duplikat',
            },
          },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Cek status server backend',
        responses: {
          200: {
            description: 'Server berjalan normal',
            content: {
              'application/json': {
                example: { success: true, message: 'Server berjalan normal' },
              },
            },
          },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Daftar akun baru dan set HTTP-Only Cookie JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', minLength: 2, example: 'Budi Santoso' },
                  email: { type: 'string', format: 'email', example: 'budi@example.com' },
                  password: { type: 'string', minLength: 8, example: 'Password123!' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Registrasi akun berhasil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Registrasi akun berhasil' },
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          409: { $ref: '#/components/responses/Conflict' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login pengguna dan set HTTP-Only Cookie JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'demo@tasktracker.local' },
                  password: { type: 'string', example: 'Password123!' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Login berhasil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Login berhasil' },
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout dan hapus HTTP-Only Cookie sesi',
        security: [{ cookieAuth: [] }],
        responses: {
          200: {
            description: 'Logout berhasil',
            content: {
              'application/json': {
                example: { success: true, message: 'Logout berhasil' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Ambil profil pengguna yang sedang login',
        security: [{ cookieAuth: [] }],
        responses: {
          200: {
            description: 'Data profil pengguna aktif',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/api/categories': {
      get: {
        tags: ['Categories'],
        summary: 'Ambil daftar kategori milik pengguna aktif',
        security: [{ cookieAuth: [] }],
        responses: {
          200: {
            description: 'Daftar kategori berhasil diambil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Category' } },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Categories'],
        summary: 'Buat kategori kustom baru',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Organisasi' },
                  color: { type: 'string', nullable: true, example: '#8B5CF6' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Kategori berhasil dibuat',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Kategori berhasil dibuat' },
                    data: { $ref: '#/components/schemas/Category' },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          409: { $ref: '#/components/responses/Conflict' },
        },
      },
    },
    '/api/categories/{id}': {
      patch: {
        tags: ['Categories'],
        summary: 'Perbarui kategori milik pengguna aktif',
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'UUID kategori',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', example: 'Proyek Magang' },
                  color: { type: 'string', nullable: true, example: '#3B82F6' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Kategori berhasil diperbarui' },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: { $ref: '#/components/responses/Conflict' },
        },
      },
      delete: {
        tags: ['Categories'],
        summary: 'Hapus kategori milik pengguna aktif (tugas terkait tetap aman)',
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
            description: 'UUID kategori',
          },
        ],
        responses: {
          200: {
            description: 'Kategori berhasil dihapus',
            content: {
              'application/json': {
                example: { success: true, message: 'Kategori berhasil dihapus' },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/api/tasks': {
      get: {
        tags: ['Tasks'],
        summary: 'Ambil daftar tugas dengan filter, pencarian, pengurutan, dan pagination server-side',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Pencarian judul case-insensitive' },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE'] } },
          { name: 'priority', in: 'query', schema: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'] } },
          { name: 'categoryId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          {
            name: 'sortBy',
            in: 'query',
            schema: { type: 'string', enum: ['dueDate', 'priority', 'createdAt'], default: 'createdAt' },
          },
          {
            name: 'sortOrder',
            in: 'query',
            schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
          },
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 } },
        ],
        responses: {
          200: {
            description: 'Daftar tugas beserta metadata pagination',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Task' } },
                    meta: { $ref: '#/components/schemas/PaginationMeta' },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Tasks'],
        summary: 'Buat tugas baru sekaligus mencatat log CREATED secara atomik',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title'],
                properties: {
                  title: { type: 'string', example: 'Menulis integration test API' },
                  description: { type: 'string', nullable: true, example: 'Menguji auth, CRUD, dan anti-IDOR.' },
                  status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE'], default: 'TODO' },
                  priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' },
                  dueDate: { type: 'string', format: 'date-time', nullable: true },
                  categoryId: { type: 'string', format: 'uuid', nullable: true },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Tugas berhasil dibuat',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Tugas berhasil dibuat' },
                    data: { $ref: '#/components/schemas/Task' },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/api/tasks/{id}': {
      get: {
        tags: ['Tasks'],
        summary: 'Ambil detail tugas lengkap beserta riwayat activity log (`logs`)',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          200: {
            description: 'Detail tugas dan riwayat aktivitas',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      allOf: [
                        { $ref: '#/components/schemas/Task' },
                        {
                          type: 'object',
                          properties: {
                            logs: { type: 'array', items: { $ref: '#/components/schemas/TaskLog' } },
                          },
                        },
                      ],
                    },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      patch: {
        tags: ['Tasks'],
        summary: 'Perbarui tugas (mencatat STATUS_CHANGED otomatis jika status berubah)',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string', nullable: true },
                  status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE'] },
                  priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'] },
                  dueDate: { type: 'string', format: 'date-time', nullable: true },
                  categoryId: { type: 'string', format: 'uuid', nullable: true },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Tugas berhasil diperbarui' },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Hapus tugas permanen beserta seluruh riwayat log terkait',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          200: {
            description: 'Tugas berhasil dihapus',
            content: {
              'application/json': {
                example: { success: true, message: 'Tugas berhasil dihapus' },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
  },
};
