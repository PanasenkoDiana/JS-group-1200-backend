import { isStructuredError } from "@prisma/orm-postgres/utils";
import type { Product } from "../domain/product/entity.ts";
import type { ProductRepository } from "../domain/product/repository.ts";
import type { Database } from "../prisma/db.js";
import { ConflictError, NotFoundError } from "../shared/errors.js";

export function createProductRepository(database: Database): ProductRepository {
	return {
		// Это деструктуризация объекта с параметрами функции и значениями по умолчанию.
		async getAll({ offset = 0, take, categoryId } = {}) {
			// Получаем доступ к таблице Product в базе данных
			const products = database.orm.public.Product

			// Проверяем, передана ли категория.
			// Если categoryId есть — выбираем только товары этой категории.
			// Если categoryId нет — работаем со всеми товарами.
			const filtered =
				categoryId !== undefined
					? products.where({ categoryId })
					: products

			// Подготавливаем список товаров:
			// 1. include("category") — дополнительно получаем информацию о категории каждого товара.
			// 2. orderBy(...) — сортируем товары по ID от меньшего к большему.
			// 3. offset(offset) — пропускаем указанное количество товаров.
			const orderer = filtered
				.include("category")
				.orderBy((product) => product.id.asc())
				.offset(offset)

			// Если take не передан — получаем все оставшиеся товары.
			// Если take передан — ограничиваем количество получаемых товаров.
			const data = take === undefined
				? await orderer.all()
				: await orderer.limit(take).all()

			// Считаем общее количество товаров, подходящих под фильтр категории.
			// Здесь не учитываем offset и take, потому что нам нужно узнать
			// количество всех подходящих товаров, а не только текущей страницы.
			//aggregate() — это метод для выполнения агрегатных операций над данными из базы данных.

			// Проще говоря, он позволяет не получать все записи целиком, 
			// а выполнять вычисления над ними: например, 
			// считать количество, находить сумму, среднее значение, минимум или максимум.
			const { total } = await filtered.aggregate((aggregate) => ({
				total: aggregate.count()
			}))

			// Возвращаем объект с двумя значениями:
			// data — полученные товары.
			// total — общее количество товаров, подходящих под фильтр.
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
