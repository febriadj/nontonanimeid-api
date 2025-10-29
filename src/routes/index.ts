import { Router } from "express";
import { GetAnimesByGenre, GetGenreList } from "@/controllers/genre";
import { GetAnimeByDay } from "@/controllers/schedule";
import { GetAnime, GetAnimeEpisodes } from "@/controllers/anime";

const router = Router();

// @/controllers/genre
router.get("/genres", GetGenreList);
router.get("/genres/:genre", GetAnimesByGenre);

// @/controllers/schedule
router.get("/schedule", GetAnimeByDay);

// @/controllers/anime
router.get("/anime/:id", GetAnime);
router.get("/anime/:id/episodes", GetAnimeEpisodes);

export default router;
