import type { Request, Response } from "express";
import type { ProductService } from "../../services/product/product.types.js";
import type { ErrorResponse } from "../dto/product/errors.js";
import type { CreateProductRequest } from "../dto/product/requests.js";
import { AppError, ConflictError, InvalidDataError, NotFoundError } from "../../shared/errors.js";
import type { ProductsPageResponse, ProductResponse } from "../dto/product/responses.js";

export interface ProductHandlers {
	getProducts(
		req: Request,
		res: Response<ProductsPageResponse | ErrorResponse>,
	): Promise<void>;

	getProductById(
		req: Request,
		res: Response<ProductResponse | ErrorResponse>,
	): Promise<void>;

	createProduct(
		req: Request<{}, {}, CreateProductRequest>,
		res: Response<ProductResponse | ErrorResponse>,
	): Promise<void>;
}

export function createProductHandler(
	productService: ProductService,
): ProductHandlers {
	return {
		async getProducts(req, res) {
			const page = Number(req.query.page ?? 1)
			const take = Number(req.query.take ?? 10)
			const categoryId =
				req.query.categoryId === undefined
					? undefined
					: Number(req.query.categoryId);
			if (
				!Number.isInteger(page) ||
				page <= 0 ||
				page > 10000
			){
				throw new AppError("Page must be a positive integer", 400);
			}

			if (
				!Number.isInteger(take) ||
				take <= 0 ||
				take > 100
			){
				throw new AppError("Take must be an integer from 1 to 100", 400);
			}

			if (
				categoryId !== undefined &&
				(!Number.isInteger(categoryId) || categoryId <= 0)
			){
				throw new AppError("CategoryId must be a positive integer", 400);
			}

			const result = await productService.getProducts({
				page,
				take,
				categoryId,
			});
			
			res.status(200).json(result);
		},

		async getProductById(req, res) {
			const productId = Number(req.params.id);

			if (!Number.isInteger(productId) || productId <= 0) {
				throw new AppError("Id must be a positive integer", 400)
			}

			const product = await productService.getProductById(productId);

			if (!product) {
				throw new NotFoundError("Product")
			}

			res.status(200).json(product);
		},

		async createProduct(req, res) {
			const body = req.body;

			if (body === null || typeof body !== "object" || Array.isArray(body)) {
				throw new InvalidDataError("Product")
			}

			const { name, price, image, categoryId } = body;

			if (
				typeof name !== "string" ||
				name.trim().length === 0 ||
				typeof price !== "number" ||
				!Number.isFinite(price) ||
				price <= 0 ||
				typeof categoryId !== "number" ||
				!Number.isInteger(categoryId) ||
				categoryId <= 0 ||
				(image !== undefined && typeof image !== "string")
			) {
				throw new InvalidDataError("Product")
			}

			const product = await productService.createProduct({
				name,
				price,
				image,
				categoryId,
			});

			if (!product) {
				throw new ConflictError("Product")
			}

			res.status(201).json(product);
		},
	};
}
