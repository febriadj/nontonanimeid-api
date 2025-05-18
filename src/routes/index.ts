import { GetGenreList } from "@/controllers/genre";
import { Router } from "express";

const router = Router();

// @/controllers/genre
router.get("/genres", GetGenreList);

export default router;
