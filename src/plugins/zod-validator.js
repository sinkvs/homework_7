import { ValidationError } from '../errors/index.js'; // импортируем написанную нами ошибку


// Ф-я проверка для fastify.
// Проверяет body, params или query 
export const validate = (schemas) => {
  // Возвращаем асинхронную функцию, которую Fastify использует как preHandler
  return async (request, reply) => {
    
    // Валидация body
    if (schemas.body) {
      try {
        request.body = schemas.body.parse(request.body); // перезаписываем, чтобы в роут пришли правильные данные
      } catch (error) { 
        // если нашли ошибки, собираем их в одну строку (с проверкой на undefined)
        const msg = error.issues ? error.issues.map(i => i.message).join(', ') : (error.errors ? error.errors.map(e => e.message).join(', ') : error.message);
        throw new ValidationError(msg);
      }
    }

    // Валидация параметров пути (params)
    if (schemas.params) {
      try {
        request.params = schemas.params.parse(request.params);
      } catch (error) {
        const msg = error.issues ? error.issues.map(i => i.message).join(', ') : (error.errors ? error.errors.map(e => e.message).join(', ') : error.message);
        throw new ValidationError(msg);
      }
    }

    // Валидация query параметров 
    if (schemas.query) {
      try {
        request.query = schemas.query.parse(request.query);
      } catch (error) {
        const msg = error.issues ? error.issues.map(i => i.message).join(', ') : (error.errors ? error.errors.map(e => e.message).join(', ') : error.message);
        throw new ValidationError(msg);
      }
    }
  };
};