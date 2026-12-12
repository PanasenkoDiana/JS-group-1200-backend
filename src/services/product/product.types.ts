import type {
	Product,
	ProductWithCategory,
} from "../../domain/product/entity.js";

export interface CreateProductInput {
	name: string;
	price: number;
	image?: string;
	categoryId: number;
}

export interface GetProductsInput {
    page?: number;
    take?: number;
    categoryId?: number;
}

export interface ProductsPage {
    data: ProductWithCategory[];
	pagination: {
        page: number;
        take: number;
        total: number;
        totalPages: number;
    };
}

export interface ProductService {
	getProducts(
		input?: GetProductsInput
	): Promise<ProductsPage>;
	// getProductById(id: number): Promise<ProductWithCategory | null>; -> Promise<ProductWithCategory>;
	getProductById(id: number): Promise<ProductWithCategory>;
	createProduct(input: CreateProductInput): Promise<Product | null>;
}
