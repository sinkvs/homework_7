// Базовый класс ошибок. Наследование от стандартного Error с добавлением
// поля statusCode
export class AppError extends Error {
  constructor(message, statusCode) {
    super(message); // зовем конструктор родителя стандартной ошибки
    this.statusCode = statusCode; // сохраняем HTTP-статус (400, 404, ...)
    this.name = this.constructor.name; // хотим в логах видеть имя классав
  }
}

// Ошибка валидации (400 Bad Request)
// если не прошли проверку Zod
export class ValidationError extends AppError {
  constructor(message) {
    super(message, 400); 
  }
}

// Ошибка (404 Not Found)
// если задача с таким ID не существует
export class NotFoundError extends AppError {
  constructor(message = 'Not found') {
    super(message, 404);
  }
}

// Ошибка конфликта (409 Conflict)
// если пытаемся создать задачу с уникальным именем, которое уже есть
export class ConflictError extends AppError {
  constructor(message = 'Conflict') {
    super(message, 409);
  }
}