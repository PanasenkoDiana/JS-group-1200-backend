import type { CartRepository } from "../domain/cart/repository";
import type { Database } from "../prisma/db";
import { NotFoundError } from "../shared/errors";

export function createCartRepository(database: Database):CartRepository{
    const {Cart, ItemCart} = database.orm.public
    return {
        async getAll(userId){
            const cart = await Cart.first({userId})
            if (!cart){
                return []
            }
            return ItemCart.where({
                cartId: cart.id
            })
            .include("product")
            .orderBy((item)=> item.id.asc()).all()
            
        },
        async add(userId, productId){
            await database.transaction(async (tx) => {
                const models = tx.orm.public
                const product = await models.Product.first({id: productId})
                if (!product) {
                    throw new NotFoundError("product")
                }
                //  метод який перевіряє наявність запису у таблиці
                // якщо запис є виконує одну дію, якщо немає - іншу
                const cart = await models.Cart.upsert({
                    conflictOn: {userId},
                    create: {userId},
                    update: {userId}
                })
                const key = { cartId: cart.id, productId }
                const item = await models.ItemCart.first(key)
                await models.ItemCart.upsert({
                    conflictOn: key,
                    create: { ...key, ammount: 1 },
                    update: { ammount: (item?.ammount ?? 0) + 1 },
                });
            })
        },
        async setAmmount(userId, productId, ammount){
            const cart = await Cart.first({userId})
            if (!cart){
                return false
            }
            const item = await ItemCart.where({
                cartId: cart.id,
                productId
            }).update({
                ammount
            })
            return item !== null
        },
        async delete(userId, productId){
            const cart = await Cart.first({userId})
            if (!cart){
                return false
            }
            const item = await ItemCart.where({
                cartId: cart.id,
                productId
            }).delete()
            return item !== null
        }
    }
}