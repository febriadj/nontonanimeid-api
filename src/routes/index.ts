import { Router } from "express";
import { GetAnimesByGenre, GetGenreList } from "@/controllers/genre";
import { GetAnimeByDay } from "@/controllers/schedule";
import { GetAnimeDetail, GetAnimeList } from "@/controllers/anime";
import { GetEpisodeAndStream, GetEpisodes } from "@/controllers/episode";

const router = Router();

// @/controllers/genre
router.get("/genres", GetGenreList);
router.get("/genres/:genre", GetAnimesByGenre);

// @/controllers/schedule
router.get("/schedule", GetAnimeByDay);

// @/controllers/anime
router.get("/anime/:id", GetAnimeDetail);
router.get("/anime", GetAnimeList);

// @/controllers/episode
router.get("/anime/:id/episodes", GetEpisodes);
router.get("/anime/:id/episodes/:episode", GetEpisodeAndStream);

export default router;
