import { type RequestHandler, Router } from "express";
import type { CartHandler } from "../handlers/cart";

export function createCartRouter(handlers: CartHandler, requireAuth: RequestHandler) {
	const router = Router();
	router.use(requireAuth);
	router.get("/", handlers.get);
	router.post("/items", handlers.add);
	router.patch("/items/:productId", handlers.setAmount);
	router.delete("/items/:productId", handlers.delete);
	return router;
}