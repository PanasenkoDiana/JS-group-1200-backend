//створюємо новий клас який успадковує інтагрованний клас помилок 
export class AppError extends Error{
//readonly позначає, що значення можна задати при створені об'єкта, але не можна змінити 
    readonly status: number
//constructor це аналогія до методу конструктору у пайтон
    constructor(message: string, status: number){
        super(message)
    //отримуємо ім'я нашого класу потрібно для отлатки щоб ми бачили замість
    //  спільного ім'я Error назву нашого класу
        this.name = this.constructor.name
        this.status = status
    }
}

export class NotFoundError extends AppError{
    constructor(resource: string){
        super(`${resource} not found`, 404)

    }
}

export class UnauthorizedError extends AppError{
    constructor(resource: string){
        super(`${resource} unathorized`, 401)
    }
}

export class InvalidDataError extends AppError{
    constructor(resource: string){
        super(`${resource} data is invalid`, 422)
    }
}

export class ConflictError extends AppError{
    constructor(resource: string){
        super(`${resource} already exists`, 409)
    }

}