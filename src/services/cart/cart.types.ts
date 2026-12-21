export interface CartView {
    items: { 
        productId: number;
        name: string;
        price: number;
        ammount: number;
        subTotal: number;
    }[]
    totalPrice: number;
    totalAmmount: number;
}