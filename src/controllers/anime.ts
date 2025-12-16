import axios from "axios";
import * as cheerio from "cheerio";
import { NextFunction as Next, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { Anime, AnimeDoc } from "@/models/anime";

export const GetAnime = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    try {
        const storedAnime = await Anime.findOne({ context_id: req.params.id });

        if (storedAnime) {
            const data: AnimeDoc = storedAnime;

            res.status(200).json({
                success: true,
                data,
            });
        } else {
            const response = await axios.get(
                `${process.env.NONTONANIMEID_HOST}/anime/${req.params.id}`,
            );

            const $: cheerio.CheerioAPI = cheerio.load(response.data);
            const element = {
                title: $(".entry-title")
                    .text()
                    .replace(/Nonton\s*/i, "")
                    .replace(/\s*Sub Indo/i, ""),
                title_in_english: $(".details-list > li:nth-child(1)")
                    .text()
                    .replace(/English:\s*/i, ""),
                poster: $(".anime-card__sidebar img").attr("src") || "",
                synopsis: $(".synopsis-prose p").text(),
                rate: $(".anime-card__score > .value").text(),
                type: $(".anime-card__score > .type").text(),
                trailer_url: $(".trailerbutton").attr("href") || "",
                synonym: $(".details-list > li:nth-child(2)")
                    .text()
                    .replace(/Synonyms:\s*/i, ""),
                studios: [
                    $(".details-list > li:nth-child(4)")
                        .text()
                        .replace(/Studios:\s*/i, ""),
                ],
                total_episode: Number(
                    $(".anime-card__quick-info > span:nth-child(3)")
                        .text()
                        .split(" ")[0] || 0,
                ),
                avarage_duration_in_minutes: Number(
                    $(".anime-card__quick-info span:nth-child(5)")
                        .text()
                        .split(" ")[0] || 0,
                ),
                release_date: (() => {
                    const rawDate = $(".details-list li:nth-child(8)")
                        .text()
                        .replace(/Aired:\s*/i, "")
                        .replace(/\s*to/i, "#")
                        .split("#")[0];

                    return rawDate ? new Date(rawDate).toISOString() : "";
                })(),
                status: $(".info-item:nth-child(1)").text().trim(),
                season: $(".info-item.season").text(),
                genres: (() => {
                    const genres: Array<string> = [];

                    $(".anime-card__genres > a").each((i, genre) => {
                        genres.push($(genre).text());
                    });

                    return genres;
                })(),
            };

            const data = await Anime.insertOne({
                _id: uuidv4(),
                context_id: req.params.id,
                ...element,
            });

            res.status(200).json({
                success: true,
                data,
            });
        }
    } catch (err) {
        next(err);
    }
};
