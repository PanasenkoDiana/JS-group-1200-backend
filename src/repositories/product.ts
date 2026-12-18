import { isStructuredError } from "@prisma/orm-postgres/utils";
import type { Product } from "../domain/product/entity.ts";
import type { ProductRepository } from "../domain/product/repository.ts";
import type { Database } from "../prisma/db.js";
import { ConflictError, NotFoundError } from "../shared/errors.js";

export function createProductRepository(database: Database): ProductRepository {
	return {
		async getAll({ offset = 0, take, categoryId } = {}) {
			const products = database.orm.public.Product

			const filtered =
				categoryId !== undefined
					? products.where({ categoryId })
					: products

			const orderer = filtered
				.include("category")
				.orderBy((product) => product.id.asc())
				.offset(offset)

			const data = take === undefined
				? await orderer.all()
				: await orderer.limit(take).all()

			const { total } = await filtered.aggregate((aggregate) => ({
				total: aggregate.count()
			}))

			return { data, total }
		},
		async getById(id) {
			// where - знайти продукт з указаним параметром
			// .first - взяти перший знайденний продукт
			return database.orm.public.Product.where({ id })
				.include("category")
				.first();
		},
		async createProduct(data) {
			const { categoryId, ...fields } = data;
			// create - створення нового продукту у базі данних
			try {
				return await database.orm.public.Product.create({
					...fields,
					// connect - використовується для з'єднання записів між собою у таблицях
					category: (category) => category.connect({ id: categoryId }),
				});
			} catch (error) {
				if (
					// Перевіряємо що помилка це повноцінний об'єкт javascript
					error instanceof Error &&
					// Перевіряємо що у помилки є властивість sqlState
					"sqlState" in error &&
					// Код 23505 означає unique violation (порушує унікальність поля)
					error.sqlState === "23505"
				) {
					// заменяем throw new Error("PRODUCT_ALREADY_EXIST"); ->  
					throw new ConflictError("Name")
				}
				throw error;
			}
		},
	};
}