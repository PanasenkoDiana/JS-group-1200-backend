export type CartRow={
    productId: number
    ammount: number
    product: {
        name: string
        price: number
    }
}

export interface CartRepository{
    getAll(userId: number): Promise <CartRow[]>
    add(userId: number, productId: number): Promise <void>
    setAmmount(userId: number, productId: number, ammount: number): Promise <boolean>
    delete(userId: number, productId: number): Promise <boolean>
}

