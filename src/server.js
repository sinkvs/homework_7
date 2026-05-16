import 'dotenv/config'; // переменные окружения
import Fastify from 'fastify';
import cors from '@fastify/cors';
// Инструменты валидации и ошибок
import { validate } from './plugins/zod-validator.js';
import { 
  createTaskSchema, 
  updateTaskSchema, 
  taskParamsSchema, 
  taskQuerySchema 
} from './schemas/task.schema.js';
import { NotFoundError } from './errors/index.js';

const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    transport: process.env.NODE_ENV === 'development'
      ? { target: 'pino-pretty', options: { colorize: true } }
      : undefined,
  },
});

await fastify.register(cors, { origin: process.env.CORS_ORIGIN || '*' });

// Ловим все throw и возвращаем правильный JSON
fastify.setErrorHandler((error, request, reply) => {
  request.log.error(error);

  if (error instanceof NotFoundError || error.constructor.name === 'ValidationError') {
    return reply.code(error.statusCode).send({ error: error.message });
  }
  
  if (error.name === 'ZodError') {
    return reply.code(400).send({ error: error.errors.map(e => e.message).join(', ') });
  }

  return reply.code(500).send({ error: 'Internal Server Error' });
});

// Хранилище данных (пока в памяти)
const tasks = new Map();
let idCounter = 1;

function generateId() {
  return String(idCounter++);
}

// POST /api/tasks (создание задачи)
fastify.post('/api/tasks', {
  preHandler: validate({ body: createTaskSchema })
}, async (request, reply) => {
  const { title, description, status, priority } = request.body; // данные уже очищены Zod
  
  const newTask = {
    id: generateId(),
    title,
    description,
    status,
    priority,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  tasks.set(newTask.id, newTask);
  reply.code(201).send(newTask);
});

// GET /api/tasks (список с фильтрацией)
fastify.get('/api/tasks', {
  preHandler: validate({ query: taskQuerySchema })
}, async (request, reply) => {
  const { status, priority, page, limit } = request.query;
  
  let result = Array.from(tasks.values());

  if (status) result = result.filter(t => t.status === status);
  if (priority) result = result.filter(t => t.priority === priority);

  const start = (page - 1) * limit;
  const end = start + limit;
  result = result.slice(start, end);

  reply.send(result);
});

// GET /api/tasks/:id (одна задача)
fastify.get('/api/tasks/:id', {
  // Проверяем, что id состоит только из цифр
  preHandler: validate({ params: taskParamsSchema })
}, async (request, reply) => {
  const { id } = request.params;
  const task = tasks.get(id);
  
  if (!task) {
    throw new NotFoundError('Задача не найдена'); // ошибка для глобального хендлера
  }
  
  reply.send(task);
});

// PATCH /api/tasks/:id (обновление)
fastify.patch('/api/tasks/:id', {
  preHandler: validate({ params: taskParamsSchema, body: updateTaskSchema })
}, async (request, reply) => {
  const { id } = request.params;
  const task = tasks.get(id);
  
  if (!task) {
    throw new NotFoundError('Задача не найдена');
  }

  // Обновляем только переданные поля
  const updatedTask = { ...task, ...request.body, updatedAt: new Date().toISOString() };
  tasks.set(id, updatedTask);
  
  reply.send(updatedTask);
});

// DELETE /api/tasks/:id (удаление)
fastify.delete('/api/tasks/:id', {
  preHandler: validate({ params: taskParamsSchema })
}, async (request, reply) => {
  const { id } = request.params;
  
  if (!tasks.has(id)) {
    throw new NotFoundError('Задача не найдена');
  }
  
  tasks.delete(id);
  reply.code(204).send();
});

// - - - Запуск сервера - - -
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

try {
  await fastify.listen({ port: PORT, host: HOST });
  console.log(`Сервер запущен на http://${HOST}:${PORT}`);
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}