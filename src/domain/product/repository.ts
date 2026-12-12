//створення контракту для репозиторію продукту

import type { Product, ProductWithCategory } from "./entity.js";

// omit - метод, который позволяет создать новый тип исключив
// определённые свойства из уже существующего

export type NewProduct = Omit<Product, "id">;

export interface ProductFilter{
	offset?: number;
    take?: number;
    categoryId?: number;
}

export interface ProductListResult{
    data: ProductWithCategory[];
    total: number;
}

//опис того як має виглядати саме репозиторій
export interface ProductRepository {
	getAll(filter?: ProductFilter): Promise<ProductListResult>;
	getById(id: number): Promise<ProductWithCategory | null>;
	//опис функції яка має обов'язкого бути у репозиторію
	createProduct(data: NewProduct): Promise<Product>;
}
