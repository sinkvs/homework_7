import { z } from 'zod'; // импорт zod  для валидации

// схема для создании задачи (post /api/tasks)
export const createTaskSchema = z.object({
  title: z.string().min(1).max(200), // строка с минимум 1 символом, максимум 200
  description: z.string().max(1000).optional(), // строка до 1000 символов
  status: z.enum(['todo', 'in_progress', 'done']).default('todo'), // статусы, если ничего не прислали - стамим todo по дефолту
  priority: z.enum(['low', 'medium', 'high']).default('medium'), // аналогично тому что выше, из списка приоритетов
});

// схема для обновления (patch /api/tasks/:id)
export const updateTaskSchema = createTaskSchema.partial();

// схема параметров пути. при обновлении можем прислать только title, не трогая остальное
export const taskParamsSchema = z.object({
    // проверяем формат
  id: z.string().regex(/^\d+$/, 'ID должен быть числом'),
});

// схема для query параметров (фильтр: /api/tasks?status=todo&page=1)
export const taskQuerySchema = z.object({    
  // если status и priority нет в url, то фильтрации не будет
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),

  // page и limit приходят из браузера как строки
  // transform превращает их в числа, default ставит значение по дефолту, гениально)))). 
  // Если параметр забыли указать, тогда ставит "1" 
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('20'),
});