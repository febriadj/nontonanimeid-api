import { Router } from "express";
import { GetAnimesByGenre, GetGenreList } from "@/controllers/genre";
import { GetAnimeByDay } from "@/controllers/schedule";
import { GetAnime } from "@/controllers/anime";

const router = Router();

// @/controllers/genre
router.get("/genres", GetGenreList);
router.get("/genres/:genre", GetAnimesByGenre);

// @/controllers/schedule
router.get("/schedule", GetAnimeByDay);

// @/controllers/anime
router.get("/anime/:id", GetAnime);

export default router;
