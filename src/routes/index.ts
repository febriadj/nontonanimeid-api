import { Router } from "express";
import { GetAnimesByGenre, GetGenreList } from "@/controllers/genre";

const router = Router();

// @/controllers/genre
router.get("/genres", GetGenreList);
router.get("/genres/:genre", GetAnimesByGenre);

export default router;
