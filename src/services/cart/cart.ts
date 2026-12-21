import type { CartRepository } from "../../domain/cart/repository";
import { NotFoundError } from "../../shared/errors";
import type { CartView } from "./cart.types";

export function createCartService(repository: CartRepository){
    async function getCart(userId: number): Promise<CartView>{
        const rows = await repository.getAll(userId);
        const cart: CartView = {
            items: [],
            totalPrice: 0,
            totalAmmount: 0
        }    
        for (const {
            productId, ammount, product
        }of rows){
            const { name, price } = product;
            const subTotal = price * ammount;
            cart.items.push({
                productId, name, price, ammount, subTotal
            })
            cart.totalAmmount += ammount;
            cart.totalPrice += subTotal;
        }
        return cart;
    }
    return {
        getCart,
        async add(userId:number, productId:number){
            await repository.add(userId,productId)
            return getCart(userId)
        },
        async setAmmount(userId:number, productId:number, ammount:number){
            const change = await repository.setAmmount(userId,productId,ammount)
            if (!change){
                throw new NotFoundError("cartItem")
            }
            return getCart(userId)
        },
        async remove(userId:number, productId:number ){
            const remove = await repository.delete(userId,productId)
            if (!remove){
                throw new NotFoundError("ccartItem")
            }
            return getCart(userId)
        }
    }
}

// ReturnType - спеціальний метод ts який витягає тип вказаної ф-ції
// typeof - отримує буль-який тип 
export type CartService = ReturnType<typeof createCartService>