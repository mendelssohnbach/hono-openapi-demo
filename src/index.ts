import { serve } from '@hono/node-server';
import { swaggerUI } from '@hono/swagger-ui';
import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';

const app = new OpenAPIHono();

// パラメータのスキーマを定義
const ParamsSchema = z.object({
  id: z.string().openapi({
    param: { name: 'id', in: 'path' },
    example: '123',
    description: '書籍の識別ID',
  }),
});

// レスポンスのスキーマを定義
const BookSchema = z
  .object({
    id: z.string().openapi({ example: '123', description: '書籍ID' }),
    title: z.string().openapi({ example: 'Hono入門', description: '書籍のタイトル' }),
    author: z.string().openapi({ example: '山田太郎', description: '著者名' }),
    publishedAt: z.string().openapi({ example: '2026-01-01', description: '出版日' }),
  })
  .openapi('Book');

// 404エラー時のレスポンススキーマ
const ErrorSchema = z.object({
  message: z.string().openapi({ example: 'Not Found' }),
});

// ルート（API仕様）の定義
const getBookRoute = createRoute({
  method: 'get',
  path: '/books/{id}',
  summary: '書籍情報の取得',
  description: '指定されたIDに一致する書籍の情報を取得します。',
  request: {
    params: ParamsSchema,
  },
  responses: {
    200: {
      content: { 'application/json': { schema: BookSchema } },
      description: '指定した書籍の情報を返します',
    },
    404: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: '書籍が見つかりませんでした',
    },
  },
});

const dummyBooks = [
  {
    id: '123',
    title: 'Hono入門',
    author: '山田太郎',
    publishedAt: '2026-01-01',
  },
  {
    id: '456',
    title: 'HonoによるWeb API開発',
    author: '佐藤次郎',
    publishedAt: '2026-05-15',
  },
];

// ルート定義とハンドラーの紐付け
app.openapi(getBookRoute, (c) => {
  const { id } = c.req.valid('param');
  const book = dummyBooks.find((b) => b.id === id);

  if (!book) {
    return c.json({ message: 'Not Found' }, 404);
  }

  return c.json(book, 200);
});

app.doc('/doc', {
  openapi: '3.0.0',
  info: {
    title: 'Book API Demo',
    version: '1.0.0',
    description: 'HonoとZod OpenAPIで自動生成した書籍管理APIのドキュメントです。',
  },
});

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
