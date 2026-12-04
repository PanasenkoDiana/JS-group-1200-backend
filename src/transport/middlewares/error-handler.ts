import type { NextFunction, Request, Response } from "express";
import type { ErrorResponse } from "../dto/product/errors";
import { AppError } from "../../shared/errors";

export function errorHandler(
    // unknown означает, что ошибка может иметь абсолютно любой тип.
    // Мы не предполагаем заранее, что это обязательно объект Error.
    error: unknown,
    // Подчёркивание перед req показывает,
    // что параметр существует, но внутри функции не используется.
    _req: Request,
    res: Response<ErrorResponse>,
    next: NextFunction,
): void {
    // Проверяем, не начал ли сервер уже отправлять ответ клиенту.
    // headersSent становится true, когда HTTP-заголовки уже отправлены.
    if (res.headersSent) {
        next(error);
        return;
    }

    // Проверяем, является ли полученная ошибка экземпляром AppError.
    // instanceof проверяет, был ли объект создан этим классом
    // или одним из его дочерних классов.
    if (error instanceof AppError) {
        res.status(error.status).json({ message: error.message });
        return;
    }

    // Проверяем ошибки, которые могут возникнуть при обработке JSON
    // с помощью express.json().
    // error instanceof Error проверяет, является ли ошибка объектом Error.
    // "type" in error проверяет наличие у объекта свойства type.    
    if (error instanceof Error && "type" in error) {
        // Проверяем значение свойства type.
        // entity.parse.failed означает, что сервер не смог
        // разобрать JSON, полученный от клиента.
        if (error.type === "entity.parse.failed") {
            res.status(400).json({ message: "Invalid JSON" });
            return;
        }
        // Проверяем, не слишком ли большой JSON отправил клиент.
        // entity.too.large — ошибка превышения допустимого размера тела запроса.
        if (error.type === "entity.too.large") {
            res.status(413).json({ message: "Request body is too large" });
            return;
        }
    }

    console.error(error);
    res.status(500).json({ message: "Internal server error" });
}