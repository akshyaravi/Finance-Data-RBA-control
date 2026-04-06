const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Record = require('../models/Record');

describe('Finance API Enhancements', () => {
  let token;
  let adminUser;

  beforeAll(async () => {
    // Connect is handled in server.js/connectDB
    // Create a test admin user
    const email = `testadmin_${Date.now()}@example.com`;
    adminUser = await User.create({
      name: 'Test Admin',
      email,
      password: 'password123',
      role: 'ADMIN',
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'password123' });
    
    token = res.body.token;
  });

  afterAll(async () => {
    await User.deleteMany({ email: /testadmin/ });
    await Record.deleteMany({ category: /test_category/ });
    await mongoose.connection.close();
  });

  describe('GET /api/records', () => {
    it('should support pagination (page and limit)', async () => {
      const res = await request(app)
        .get('/api/records?page=1&limit=5')
        .set('Authorization', `Bearer ${token}`);
      
      expect(res.statusCode).toEqual(200);
      expect(res.body.pagination).toBeDefined();
    });

    it('should support global search', async () => {
      // Create a test record
      await Record.create({
        amount: 100,
        type: 'EXPENSE',
        category: 'test_category_unique',
        note: 'important memo',
        user: adminUser._id,
      });

      const res = await request(app)
        .get('/api/records?search=unique')
        .set('Authorization', `Bearer ${token}`);
      
      expect(res.statusCode).toEqual(200);
      expect(res.body.data.some(r => r.category === 'test_category_unique')).toBeTruthy();
    });
  });

  describe('Soft Delete', () => {
    it('should soft-delete a record instead of permanent deletion', async () => {
      const record = await Record.create({
        amount: 50,
        type: 'INCOME',
        category: 'test_category_delete',
        user: adminUser._id,
      });

      const res = await request(app)
        .delete(`/api/records/${record._id}`)
        .set('Authorization', `Bearer ${token}`);
      
      expect(res.statusCode).toEqual(200);

      // Verify it still exists in DB but isDeleted is true
      const softDeletedRecord = await Record.findById(record._id);
      expect(softDeletedRecord.isDeleted).toBe(true);

      // Verify it is NOT returned in GET /api/records
      const fetchRes = await request(app)
        .get('/api/records')
        .set('Authorization', `Bearer ${token}`);
      
      expect(fetchRes.body.data.find(r => r._id === record._id)).toBeUndefined();
    });
  });
});
