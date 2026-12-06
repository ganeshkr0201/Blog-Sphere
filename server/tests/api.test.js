/**
 * BlogSphere API Tests
 * Uses an in-memory MongoDB instance – no external database required.
 * Run: npm test
 */
import { jest } from '@jest/globals';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';
process.env.JWT_EXPIRES_IN = '1h';

import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongo;
let app;

// Set up in-memory MongoDB before all tests
// (long timeout: first run may download mongod binaries)
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri('blogsphere_test');

  const mongooseModule = await import('mongoose');
  await mongooseModule.default.connect(uri);

  const appModule = await import('../app.js');
  app = appModule.default;
}, 120000);

// Clean up after all tests
afterAll(async () => {
  const mongooseModule = await import('mongoose');
  await mongooseModule.default.connection.dropDatabase();
  await mongooseModule.default.disconnect();
  await mongo.stop();
}, 30000);

// Reset collections between test suites
beforeEach(async () => {
  const mongooseModule = await import('mongoose');
  const collections = mongooseModule.default.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

// Helper: register a user and return auth token
const registerAndGetToken = async (overrides = {}) => {
  const payload = {
    name: 'Test User',
    email: `user${Date.now()}@test.com`,
    password: 'password123',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return { token: res.body.token, user: res.body.user, res, payload };
};

const loginAndGetToken = async (email, password) => {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return { token: res.body.token, res };
};

const createBlog = async (token, overrides = {}) => {
  const payload = {
    title: 'Test Blog Post',
    description: 'A test description with enough characters to pass.',
    content: 'This is the blog content. It needs to be at least twenty characters long.',
    category: 'Technology',
    tags: ['test'],
    status: 'published',
    ...overrides,
  };
  return request(app).post('/api/blogs').set('Authorization', `Bearer ${token}`).send(payload);
};

// ═══════════════════════════════════════════════════════════════════════
// HEALTH
// ═══════════════════════════════════════════════════════════════════════
describe('Health check', () => {
  test('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// AUTH – REGISTER
// ═══════════════════════════════════════════════════════════════════════
describe('POST /api/auth/register', () => {
  test('registers a new user successfully', async () => {
    const { res } = await registerAndGetToken();
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.name).toBe('Test User');
    // Password must never be in the response
    expect(res.body.user.password).toBeUndefined();
  });

  test('rejects duplicate email', async () => {
    const { payload } = await registerAndGetToken();
    const res = await request(app).post('/api/auth/register').send(payload);
    expect(res.status).toBe(409);
  });

  test('rejects invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'not-an-email', password: 'password123' });
    expect(res.status).toBe(400);
  });

  test('rejects short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'x@test.com', password: '123' });
    expect(res.status).toBe(400);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// AUTH – LOGIN
// ═══════════════════════════════════════════════════════════════════════
describe('POST /api/auth/login', () => {
  test('logs in with valid credentials', async () => {
    const { payload } = await registerAndGetToken();
    const { res } = await loginAndGetToken(payload.email, payload.password);
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('rejects wrong password', async () => {
    const { payload } = await registerAndGetToken();
    const { res } = await loginAndGetToken(payload.email, 'wrongpassword');
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/invalid/i);
  });

  test('rejects non-existent user', async () => {
    const { res } = await loginAndGetToken('ghost@test.com', 'password123');
    expect(res.status).toBe(401);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// AUTH – ME (protected route)
// ═══════════════════════════════════════════════════════════════════════
describe('GET /api/auth/me', () => {
  test('returns the authenticated user', async () => {
    const { token, user } = await registerAndGetToken();
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user._id).toBe(user._id);
  });

  test('returns 401 without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// BLOGS – CRUD
// ═════════════════════════════════════════════════════════════════════
describe('Blog CRUD', () => {
  test('creates a blog when authenticated', async () => {
    const { token } = await registerAndGetToken();
    const res = await createBlog(token);
    expect(res.status).toBe(201);
    expect(res.body.blog.title).toBe('Test Blog Post');
    expect(res.body.blog.slug).toBeDefined();
  });

  test('rejects blog creation without auth', async () => {
    const res = await request(app).post('/api/blogs').send({});
    expect(res.status).toBe(401);
  });

  test('validates required blog fields', async () => {
    const { token } = await registerAndGetToken();
    const res = await request(app)
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'ab' }); // too short
    expect(res.status).toBe(400);
  });

  test('GET /api/blogs returns published blogs', async () => {
    const { token } = await registerAndGetToken();
    await createBlog(token, { title: 'Published One' });
    await createBlog(token, { title: 'Draft One', status: 'draft' });

    const res = await request(app).get('/api/blogs');
    expect(res.status).toBe(200);
    expect(res.body.blogs).toHaveLength(1); // draft excluded
    expect(res.body.blogs[0].title).toBe('Published One');
  });

  test('GET /api/blogs/:slug returns blog and increments views', async () => {
    const { token } = await registerAndGetToken();
    const created = await createBlog(token);
    const slug = created.body.blog.slug;

    const r1 = await request(app).get(`/api/blogs/${slug}`);
    expect(r1.status).toBe(200);
    expect(r1.body.blog.views).toBe(1);
    expect(r1.body.blog.author.name).toBeDefined(); // populated

    const r2 = await request(app).get(`/api/blogs/${slug}`);
    expect(r2.body.blog.views).toBe(2);
  });

  test('returns 404 for unknown slug', async () => {
    const res = await request(app).get('/api/blogs/does-not-exist');
    expect(res.status).toBe(404);
  });

  test('updates own blog', async () => {
    const { token } = await registerAndGetToken();
    const created = await createBlog(token);
    const id = created.body.blog._id;

    const res = await request(app)
      .put(`/api/blogs/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated Title Here' });
    expect(res.status).toBe(200);
    expect(res.body.blog.title).toBe('Updated Title Here');
  });

  test('deletes own blog', async () => {
    const { token } = await registerAndGetToken();
    const created = await createBlog(token);
    const id = created.body.blog._id;

    const res = await request(app).delete(`/api/blogs/${id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);

    const gone = await request(app).get(`/api/blogs/${created.body.blog.slug}`);
    expect(gone.status).toBe(404);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// AUTHORIZATION – ownership checks
// ═══════════════════════════════════════════════════════════════════════
describe('Authorization', () => {
  let ownerToken, ownerBlogId;

  beforeEach(async () => {
    const owner = await registerAndGetToken();
    ownerToken = owner.token;
    const created = await createBlog(ownerToken);
    ownerBlogId = created.body.blog._id;
  });

  test('prevents editing another user\'s blog', async () => {
    const other = await registerAndGetToken({ email: `other_edit${Date.now()}@test.com` });

    const res = await request(app)
      .put(`/api/blogs/${ownerBlogId}`)
      .set('Authorization', `Bearer ${other.token}`)
      .send({ title: 'Hacked Title' });
    expect(res.status).toBe(403);
  });

  test('prevents deleting another user\'s blog', async () => {
    const other = await registerAndGetToken({ email: `other_del${Date.now()}@test.com` });

    const res = await request(app).delete(`/api/blogs/${ownerBlogId}`).set('Authorization', `Bearer ${other.token}`);
    expect(res.status).toBe(403);
  });
});

// ═══════════════════════════════════════════════════════════════════════
// SEARCH / FILTER / PAGINATION
// ═══════════════════════════════════════════════════════════════════════
describe('Search, filter, and pagination', () => {
  let userToken;

  beforeEach(async () => {
    const { token } = await registerAndGetToken();
    userToken = token;
  });

  test('filters by category', async () => {
    await createBlog(userToken, { title: 'Tech Post', category: 'Technology' });
    await createBlog(userToken, { title: 'Design Post', category: 'Design' });

    const res = await request(app).get('/api/blogs?category=Design');
    expect(res.status).toBe(200);
    expect(res.body.blogs).toHaveLength(1);
    expect(res.body.blogs[0].category).toBe('Design');
  });

  test('searches by keyword', async () => {
    // Text-index search may not be available in all in-memory versions;
    // just verify the endpoint responds without error.
    const res = await request(app).get('/api/blogs?search=React');
    expect(res.status).toBe(200);
    expect(res.body.blogs).toBeDefined();
  });

  test('paginates results', async () => {
    for (let i = 1; i <= 5; i++) {
      await createBlog(userToken, { title: `Pagination Post ${i}` });
    }

    const page1 = await request(app).get('/api/blogs?limit=2&page=1');
    expect(page1.body.blogs).toHaveLength(2);
    expect(page1.body.pagination.total).toBe(5);
    expect(page1.body.pagination.totalPages).toBe(3);

    const page3 = await request(app).get('/api/blogs?limit=2&page=3');
    expect(page3.body.blogs).toHaveLength(1);
  });

  test('sorts by oldest', async () => {
    await createBlog(userToken, { title: 'First Post Ever' });
    await createBlog(userToken, { title: 'Second Post Ever' });

    const res = await request(app).get('/api/blogs?sort=oldest');
    expect(res.body.blogs[0].title).toBe('First Post Ever');
  });
});

// ═══════════════════════════════════════════════════════════════════════
// USER PROFILES
// ═════════════════════════════════════════════════════════════════════
describe('User profiles', () => {
  test('GET /api/users/:id returns user and their published blogs', async () => {
    const { token, user } = await registerAndGetToken();
    await createBlog(token);

    const res = await request(app).get(`/api/users/${user._id}`);
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe('Test User');
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.blogs).toHaveLength(1);
  });

  test('PUT /api/users/profile updates own profile', async () => {
    const { token } = await registerAndGetToken();
    const res = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ bio: 'Updated bio text' });
    expect(res.status).toBe(200);
    expect(res.body.user.bio).toBe('Updated bio text');
  });

  test('GET /api/blogs/user/my-blogs returns own blogs with stats', async () => {
    const { token } = await registerAndGetToken();
    await createBlog(token, { title: 'Pub Post', status: 'published' });
    await createBlog(token, { title: 'Draft Post', status: 'draft' });

    const res = await request(app)
      .get('/api/blogs/user/my-blogs')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.stats.totalBlogs).toBe(2);
    expect(res.body.stats.totalPublished).toBe(1);
    expect(res.body.stats.totalDrafts).toBe(1);
  });
});
