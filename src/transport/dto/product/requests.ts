export interface CreateProductRequest {
	name: string;
	price: number;
	image?: string;
	categoryId: number;
}

export interface ProductsQuery{
	page?: number
	take?: number
	categoryId?: number 
}