// Создаём собственный класс ошибки AppError.
// Он наследуется от стандартного класса Error в JavaScript,
// поэтому получает все возможности обычной ошибки.
export class AppError extends Error {

    // Создаём дополнительное свойство status.
    // В нём будем хранить HTTP-статус ошибки:
    // 400 — неправильный запрос,
    // 401 — пользователь не авторизован,
    // 403 — нет доступа,
    // 404 — ресурс не найден,
    // 500 — внутренняя ошибка сервера.
    //
    // readonly означает, что значение можно установить
    // при создании объекта, но нельзя изменить впоследствии.
    readonly status: number;

    // Конструктор вызывается автоматически при создании ошибки.
    // message — текст ошибки, который увидит пользователь или разработчик.
    // status — HTTP-статус, который сервер должен вернуть клиенту.
    constructor(message: string, status: number) {

        // Вызываем конструктор родительского класса Error.
        // Передаём ему message, чтобы стандартный Error
        // правильно сохранил текст ошибки в свойстве message.
        //
        // super() обязателен, потому что мы наследуемся от Error.
        // В TypeScript нельзя обращаться к this до вызова super().
        super(message);

        // Устанавливаем имя ошибки.
        // this.constructor.name автоматически получает имя класса,
        // в данном случае AppError.
        //
        // Это полезно при логировании и отладке:
        // вместо общего имени Error мы увидим AppError.
        this.name = this.constructor.name;

        // Сохраняем переданный HTTP-статус в свойство объекта.
        // Теперь у созданной ошибки будет доступно error.status.
        this.status = status;
    }
}

export class NotFoundError extends AppError {
    constructor(resource: string) {
        super(`${resource} not found`, 404);
    }
}

export class ConflictError extends AppError {
    constructor(resource: string) {
        super(`${resource} already exists`, 409);
    }
}

export class InvalidDataError extends AppError {
    constructor(resource: string) {
        super(`${resource} data is invalid`, 422);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = "Unauthorized") {
        super(message, 401);
    }
}