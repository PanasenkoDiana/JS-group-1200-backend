export interface ProductResponse {
	id: number;
	name: string;
	price: number;
	image: string;
	categoryId: number;
	category?: {
		id: number;
		name: string;
	};
}

export interface PaginationMeta{
	page: number
	take: number
	total: number
	totalPages: number
}

export interface ProductsPageResponse{
	data: ProductResponse[]
	pagination: PaginationMeta
}