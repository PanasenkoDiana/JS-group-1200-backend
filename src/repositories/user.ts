import type { UserRepository } from "../domain/user/repository.js";
import type { Database } from "../prisma/db.js";
import { ConflictError } from "../shared/errors.js";

export function createUserRepository(database: Database): UserRepository {
	return {
		async getByEmail(email) {
			return database.orm.public.User.where({ email }).first();
		},

		async getById(id) {
			return database.orm.public.User.where({ id }).first();
		},

		async createUser(data) {
			try {
				return await database.orm.public.User.create(data);
			} catch (error) {
				if (
					// Перевіряємо що помилка це повноцінний об'єкт javascript
					error instanceof Error &&
					// Перевіряємо що у помилки є властивість sqlState
					"sqlState" in error &&
					// Код 23505 означає unique violation (порушує унікальність поля)
					error.sqlState === "23505"
				) {
					// throw new Error("PRODUCT_ALREADY_EXIST"); -> throw new ConflictError("Email")
					throw new ConflictError("Email")
				}
				throw error;
			}
		},
	};
}
