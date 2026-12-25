import type { Request, Response } from "express";
import type { CartService } from "../../services/cart/cart";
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

export function createCartHandler(service: CartService): CartHandler {
    return {
        async get(_req, res) {
            const cart = await service.getCart(getUserId(res))
            res.status(200).json(cart)
        },
        async add(req, res) {
            const userId = getUserId(res)
            const productId: unknown = req.body?.productId
            if (typeof productId !== "number" || !Number.isInteger(productId) || productId <= 0) {
                throw new AppError("productId must be a positive integer", 400)
            }
            res.status(200).json(await service.add(userId, productId))
        },
        async setAmount(req, res) {
            const userId = getUserId(res)
            const productId = getProductId(req.params)
            const count: unknown = req.body?.count
            if (typeof count !== "number" || !Number.isInteger(count) || count <= 0) {
                throw new AppError("count must be a positive integer", 400)
            }
            res.status(200).json(await service.setAmmount(userId, productId, count))
        },
        async delete(req, res) {
            const userId = getUserId(res)
            const productId = getProductId(req.params)
            res.status(200).json(await service.remove(userId, productId))
        }
    }
}