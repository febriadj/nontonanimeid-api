import { Router } from "express";
import { GetAnimesByGenre, GetGenreList } from "@/controllers/genre";
import { GetAnimeByDay } from "@/controllers/schedule";

const router = Router();

// @/controllers/genre
router.get("/genres", GetGenreList);
router.get("/genres/:genre", GetAnimesByGenre);

// @/controllers/schedule
router.get("/schedule", GetAnimeByDay);

export default router;
