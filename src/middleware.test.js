import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app, server } from './server.mjs';

describe('Express Server with Middleware - Integration Tests', () => {
  // Закриваємо сервер після тестів
  afterAll((done) => {server.close(done);});

  describe('Root Route', () => {
    it('should respond to GET /', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);
      
      expect(response.text).toBe('Get root route');
      expect(response.headers['x-session-id']).toBeDefined();
    });

    it('should create session for root route', async () => {
      const response = await request(app)
        .get('/');
      
      expect(response.headers['x-session-id']).toMatch(/^[a-z0-9]+$/);
    });
  });

  describe('Authentication Middleware', () => {
    it('should return 401 without Authorization header', async () => {
      const response = await request(app)
        .get('/users')
        .expect(401);
      
      expect(response.text).toBe('Access denied. No credentials sent.');
    });

    it('should return 401 with invalid Authorization format', async () => {
      const response = await request(app)
        .get('/users')
        .set('Authorization', 'InvalidFormat token')
        .expect(401);
      
      expect(response.text).toBe('Invalid authorization format. Use Bearer or Basic.');
    });

    it('should pass authentication with valid Bearer token', async () => {
      const response = await request(app)
        .get('/users')
        .set('Authorization', 'Bearer valid-token')
        .expect(200);
      
      expect(response.text).toBe('Get users route');
    });
  });

  describe('User Routes', () => {
    describe('GET /users', () => {
      it('should get users list with authentication', async () => {
        const response = await request(app)
          .get('/users')
          .set('Authorization', 'Bearer token')
          .expect(200);
        
        expect(response.text).toBe('Get users route');
      });
    });

    describe('POST /users', () => {
      it('should reject request without name field', async () => {
        const response = await request(app)
          .post('/users')
          .set('Authorization', 'Bearer token')
          .set('Content-Type', 'application/json')
          .send({})
          .expect(400);
        
        expect(response.text).toBe('Missing required fields: name is required and cannot be empty.');
      });

      it('should reject request with empty name', async () => {
        const response = await request(app)
          .post('/users')
          .set('Authorization', 'Bearer token')
          .set('Content-Type', 'application/json')
          .send({ name: '' })
          .expect(400);
        
        expect(response.text).toBe('Missing required fields: name is required and cannot be empty.');
      });

      it('should create user with valid data', async () => {
        const response = await request(app)
          .post('/users')
          .set('Authorization', 'Bearer token')
          .set('Content-Type', 'application/json')
          .send({ name: 'John Doe' })
          .expect(201);
        
        expect(response.text).toBe('Post users route');
      });
    });

    describe('GET /users/:userId', () => {
      it('should return 404 for non-existent user', async () => {
        const response = await request(app)
          .get('/users/non-existent-id')
          .set('Authorization', 'Bearer token')
          .expect(404);
        
        expect(response.text).toBe('User not found.');
      });

      it('should get user by valid ID', async () => {
        const response = await request(app)
          .get('/users/123')
          .set('Authorization', 'Bearer token')
          .expect(200);
        
        expect(response.text).toBe('Get user by Id route: 123');
      });
    });

    describe('PUT /users/:userId', () => {
      it('should update user with valid data', async () => {
        const response = await request(app)
          .put('/users/123')
          .set('Authorization', 'Bearer token')
          .set('X-User-ID', '123')
          .set('Content-Type', 'application/json')
          .send({ name: 'Updated Name' })
          .expect(200);
        
        expect(response.text).toBe('Put user by Id route: 123');
      });

      it('should reject update with invalid data', async () => {
        const response = await request(app)
          .put('/users/123')
          .set('Authorization', 'Bearer token')
          .set('X-User-ID', '123')
          .set('Content-Type', 'application/json')
          .send({})
          .expect(400);
      });
    });

    describe('DELETE /users/:userId', () => {
      it('should delete user by ID', async () => {
        const response = await request(app)
          .delete('/users/123')
          .set('Authorization', 'Bearer token')
          .set('X-User-ID', '123')
          .expect(204);
      });
    });
  });

  describe('Article Routes', () => {
    describe('GET /articles', () => {
      it('should get articles list for authenticated user', async () => {
        const response = await request(app)
          .get('/articles')
          .set('Authorization', 'Bearer token')
          .expect(200);
        
        expect(response.text).toBe('Get articles route');
      });
    });

    describe('POST /articles', () => {
      it('should reject article creation for regular user', async () => {
        const response = await request(app)
          .post('/articles')
          .set('Authorization', 'Bearer token')
          .set('X-User-Role', 'user')
          .set('Content-Type', 'application/json')
          .send({ title: 'Test Article' })
          .expect(403);
        
        expect(response.text).toBe('Access denied. Only administrators can modify articles.');
      });

      it('should allow article creation for admin', async () => {
        const response = await request(app)
          .post('/articles')
          .set('Authorization', 'Bearer token')
          .set('X-User-Role', 'admin')
          .set('Content-Type', 'application/json')
          .send({ title: 'Test Article' })
          .expect(201);
        
        expect(response.text).toBe('Post articles route');
      });

      it('should reject article creation without title', async () => {
        const response = await request(app)
          .post('/articles')
          .set('Authorization', 'Bearer token')
          .set('X-User-Role', 'admin')
          .set('Content-Type', 'application/json')
          .send({})
          .expect(400);
        
        expect(response.text).toBe('Missing required fields: title is required and cannot be empty.');
      });
    });

    describe('GET /articles/:articleId', () => {
      it('should get article by valid ID', async () => {
        const response = await request(app)
          .get('/articles/123')
          .set('Authorization', 'Bearer token')
          .expect(200);
        
        expect(response.text).toBe('Get article by Id route: 123');
      });

      it('should return 404 for non-existent article', async () => {
        const response = await request(app)
          .get('/articles/non-existent-id')
          .set('Authorization', 'Bearer token')
          .expect(404);
        
        expect(response.text).toBe('Article not found.');
      });
    });

    describe('PUT /articles/:articleId', () => {
      it('should allow article update for admin', async () => {
        const response = await request(app)
          .put('/articles/123')
          .set('Authorization', 'Bearer token')
          .set('X-User-Role', 'admin')
          .set('Content-Type', 'application/json')
          .send({ title: 'Updated Article' })
          .expect(200);
        
        expect(response.text).toBe('Put article by Id route: 123');
      });

      it('should reject article update for regular user', async () => {
        const response = await request(app)
          .put('/articles/123')
          .set('Authorization', 'Bearer token')
          .set('X-User-Role', 'user')
          .set('Content-Type', 'application/json')
          .send({ title: 'Updated Article' })
          .expect(403);
      });
    });

    describe('DELETE /articles/:articleId', () => {
      it('should allow article deletion for admin', async () => {
        const response = await request(app)
          .delete('/articles/123')
          .set('Authorization', 'Bearer token')
          .set('X-User-Role', 'admin')
          .expect(204);
      });

      it('should reject article deletion for regular user', async () => {
        const response = await request(app)
          .delete('/articles/123')
          .set('Authorization', 'Bearer token')
          .set('X-User-Role', 'user')
          .expect(403);
      });
    });
  });

  describe('Role-Based Access Control', () => {
    it('should allow user role access to user routes', async () => {
      const response = await request(app)
        .get('/users')
        .set('Authorization', 'Bearer token')
        .set('X-User-Role', 'user')
        .expect(200);
    });

    it('should allow admin role access to all routes', async () => {
      const userResponse = await request(app)
        .get('/users')
        .set('Authorization', 'Bearer token')
        .set('X-User-Role', 'admin')
        .expect(200);
      
      const articleResponse = await request(app)
        .post('/articles')
        .set('Authorization', 'Bearer token')
        .set('X-User-Role', 'admin')
        .set('Content-Type', 'application/json')
        .send({ title: 'Admin Article' })
        .expect(201);
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/nonexistent')
        .expect(404);
      
      expect(response.text).toBe('Not Found');
    });

    it('should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/users')
        .set('Authorization', 'Bearer token')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(500);
      
      expect(response.text).toBe('Internal Server Error');
    });
  });

  describe('Session Management', () => {
    it('should create different session IDs for different requests', async () => {
      const response1 = await request(app).get('/');
      const response2 = await request(app).get('/');
      
      const sessionId1 = response1.headers['x-session-id'];
      const sessionId2 = response2.headers['x-session-id'];
      
      expect(sessionId1).toBeDefined();
      expect(sessionId2).toBeDefined();
      expect(sessionId1).not.toBe(sessionId2);
    });

    it('should reuse existing session when session ID is provided', async () => {
      const firstResponse = await request(app).get('/');
      const sessionId = firstResponse.headers['x-session-id'];
      
      const secondResponse = await request(app)
        .get('/')
        .set('X-Session-ID', sessionId);
      
      expect(secondResponse.headers['x-session-id']).toBe(sessionId);
    });
  });

  describe('Validation Middleware', () => {
    describe('User validation', () => {
      it('should accept valid user data', async () => {
        const testCases = [
          { name: 'John' },
          { name: 'Alice Smith' },
          { name: 'Сергій' },
          { name: 'User123' }
        ];

        for (const testCase of testCases) {
          const response = await request(app)
            .post('/users')
            .set('Authorization', 'Bearer token')
            .set('Content-Type', 'application/json')
            .send(testCase)
            .expect(201);
        }
      });

      it('should reject invalid user data', async () => {
        const testCases = [
          {},
          { name: '' },
          { name: '   ' },
          { title: 'Wrong field' }
        ];

        for (const testCase of testCases) {
          const response = await request(app)
            .post('/users')
            .set('Authorization', 'Bearer token')
            .set('Content-Type', 'application/json')
            .send(testCase)
            .expect(400);
        }
      });
    });

    describe('Article validation', () => {
      it('should accept valid article data', async () => {
        const testCases = [
          { title: 'My Article' },
          { title: 'Стаття українською' },
          { title: 'Article with Numbers 123' }
        ];

        for (const testCase of testCases) {
          const response = await request(app)
            .post('/articles')
            .set('Authorization', 'Bearer token')
            .set('X-User-Role', 'admin')
            .set('Content-Type', 'application/json')
            .send(testCase)
            .expect(201);
        }
      });

      it('should reject invalid article data', async () => {
        const testCases = [
          {},
          { title: '' },
          { title: '   ' },
          { name: 'Wrong field' }
        ];

        for (const testCase of testCases) {
          const response = await request(app)
            .post('/articles')
            .set('Authorization', 'Bearer token')
            .set('X-User-Role', 'admin')
            .set('Content-Type', 'application/json')
            .send(testCase)
            .expect(400);
        }
      });
    });
  });

  describe('Complete Workflow Tests', () => {
    it('should complete full user CRUD cycle', async () => {
      // 1. Отримати список користувачів
      const listResponse = await request(app)
        .get('/users')
        .set('Authorization', 'Bearer token')
        .expect(200);

      // 2. Створити користувача
      const createResponse = await request(app)
        .post('/users')
        .set('Authorization', 'Bearer token')
        .set('Content-Type', 'application/json')
        .send({ name: 'Test User' })
        .expect(201);

      // 3. Отримати користувача за ID
      const getResponse = await request(app)
        .get('/users/test-id')
        .set('Authorization', 'Bearer token')
        .expect(200);

      // 4. Оновити користувача
      const updateResponse = await request(app)
        .put('/users/test-id')
        .set('Authorization', 'Bearer token')
        .set('X-User-ID', 'test-id')
        .set('Content-Type', 'application/json')
        .send({ name: 'Updated User' })
        .expect(200);

      // 5. Видалити користувача
      const deleteResponse = await request(app)
        .delete('/users/test-id')
        .set('Authorization', 'Bearer token')
        .set('X-User-ID', 'test-id')
        .expect(204);
    });

    it('should complete admin article workflow', async () => {
      // 1. Отримати список статей (доступно всім)
      const viewResponse = await request(app)
        .get('/articles')
        .set('Authorization', 'Bearer token')
        .expect(200);

      // 2. Створити статтю (тільки для адміністраторів)
      const createResponse = await request(app)
        .post('/articles')
        .set('Authorization', 'Bearer token')
        .set('X-User-Role', 'admin')
        .set('Content-Type', 'application/json')
        .send({ title: 'Admin Article' })
        .expect(201);

      // 3. Оновити статтю (тільки для адміністраторів)
      const updateResponse = await request(app)
        .put('/articles/admin-article')
        .set('Authorization', 'Bearer token')
        .set('X-User-Role', 'admin')
        .set('Content-Type', 'application/json')
        .send({ title: 'Updated Admin Article' })
        .expect(200);

      // 4. Видалити статтю (тільки для адміністраторів)
      const deleteResponse = await request(app)
        .delete('/articles/admin-article')
        .set('Authorization', 'Bearer token')
        .set('X-User-Role', 'admin')
        .expect(204);
    });
  });
});