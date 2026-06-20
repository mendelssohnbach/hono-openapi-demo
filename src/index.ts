import { serve } from '@hono/node-server';
import { swaggerUI } from '@hono/swagger-ui';
import { Hono } from 'hono';

const app = new Hono();

// 手動で定義したAPI仕様（JSON）を返すエンドポイント
app.get('/doc', (c) => {
  return c.json({
    openapi: '3.0.0',
    info: {
      title: 'Book API Demo',
      version: '1.0.0',
      description: 'Honoで作成した書籍管理APIのデモ',
    },
    paths: {
      '/books/{id}': {
        get: {
          summary: '書籍情報の取得',
          description: '指定されたIDに一致する書籍の情報を取得します。',
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: {
                type: 'string',
              },
              description: '書籍の識別ID',
            },
          ],
          responses: {
            200: {
              description: '成功',
            },
          },
        },
      },
    },
  });
});

// Swagger UIの表示用エンドポイント
app.get('/ui', swaggerUI({ url: '/doc' }));

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
