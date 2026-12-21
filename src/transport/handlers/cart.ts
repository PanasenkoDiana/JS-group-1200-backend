import type { Request, Response } from "express";
import type { CartView } from "../../services/cart/cart.types";
import type { AddItemBody, AmmountBody, ItemParams } from "../dto/cart/requests";
import { AppError, UnauthorizedError } from "../../shared/errors";

export interface CartHandler{
    get(req: Request, res: Response<CartView>): Promise<void>
    add(req: Request<{}, {}, AddItemBody>, res: Response<CartView>): Promise<void>
    setAmount(req: Request<ItemParams, {}, AmmountBody>, res: Response<CartView>): Promise<void>
    delete(req: Request<ItemParams>, res: Response<CartView>): Promise<void>
}

function getUserId(res: Response): number {
    const userId = res.locals.userId
    if ( typeof userId !== "number"){
        throw new UnauthorizedError("User")
    }
    return userId
}

function getProductId(params: ItemParams): number {
    const productId = Number(params.productId)
    if ( !Number.isInteger(productId) || productId <= 0) {
        throw new AppError("Product id must be a positive integer", 400)
    }
    return productId
}

// Створити ф-цію хендлеру
// Створити роутери 
// Підключити кошик у container