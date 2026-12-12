import type { ProductRepository } from "../../domain/product/repository.js";
import { NotFoundError } from "../../shared/errors.js";
import type {
	CreateProductInput,
	ProductService,
} from "./product.types.js";

export function createProductService(
	repository: ProductRepository,
): ProductService {
	return {
		async getProducts({ page = 1, take = 10, categoryId } = {}) {
			// Вычисляем, сколько товаров нужно пропустить.
			// Например, для первой страницы пропускаем 0 товаров,
			// для второй — 10, для третьей — 20.
			const offset = (page - 1) * take

			// Получаем товары из репозитория.
			// Передаём количество пропускаемых товаров,
			// количество товаров на странице и ID категории.
			const { data, total } = await repository.getAll({
				offset,
				take,
				categoryId
			})

			// Возвращаем товары и информацию о пагинации.
			return {
				data,
				pagination: {
					page, // Номер текущей страницы.
					take, // Количество товаров на одной странице.
					total, // Общее количество найденных товаров.
					// Math.ceil() — это метод JavaScript, который округляет число вверх до ближайшего целого числа.
					totalPages: Math.ceil(total / take) // Общее количество страниц.
				}
			}
		},
		async getProductById(id: number) {
			const product = await repository.getById(id);
			if (!product) throw new NotFoundError("Product");
			return product;
		},
		//створюємо асинхронну функцію створення продукту
		//у параметрах вказуемо те, що приходить від кліенту
		async createProduct(input: CreateProductInput) {
			const name = input.name.trim();

			const { data: products } = await repository.getAll();
			
			//метод Some перевіряє співпадає хоча б один елемент массиву з умовою
			const duplicate = products.some(
				(product) => product.name.toLowerCase() === name.toLowerCase(),
			);
			if (duplicate) {
				return null;
			}
			return repository.createProduct({
				name,
				price: input.price,
				image: input.image ?? "",
				categoryId: input.categoryId,
			});
		},
	};
}
