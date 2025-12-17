import axios from "axios";
import * as cheerio from "cheerio";
import { NextFunction as Next, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { Anime, AnimeDoc } from "@/models/anime";

export const GetAnimeDetail = async (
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

export const GetAnimeList = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    try {
        const { page: currentPage = 1, sort = "popularity" } = req.query;
        const sortOptions = [
            { key: "random", value: "random" },
            { key: "newest", value: "series_tahun_newest" },
            { key: "oldest", value: "series_tahun_oldest" },
            { key: "rate", value: "series_skor" },
            { key: "popularity", value: "series_popularity" },
        ];

        const sortBy = sortOptions.find((opt) => opt.key === sort).value;
        const response = await axios.get(
            `${process.env.NONTONANIMEID_HOST}/anime/page/${currentPage}?sort=${sortBy}`,
        );
        const $: cheerio.CheerioAPI = cheerio.load(response.data);

        const cardsOnCurrentPage =
            $(".result .archive .as-anime-grid > a").toArray().length || 0;
        const pages = $(".result .pagination div > .pages").text().split(" ");
        const data: Array<{}> = [];

        $(".result .archive .as-anime-grid > a").each((i, card) => {
            data.push({
                context_id: $(card).attr("href")?.split("/").reverse()[1] || "",
                title: $(card).find(".as-anime-title")?.text() || "",
                poster:
                    $(card).find(".as-card-thumbnail img").attr("src") || "",
                season:
                    $(card).find(".as-season").text().trim().split("\n")[1] ||
                    "",
                rate:
                    $(card).find(".as-rating").text().trim().split(" ")[1] ||
                    "",
                type:
                    $(card)
                        .find(".as-type")
                        .text()
                        .trim()
                        .split(" ")
                        .splice(1)
                        .join(" ") || "",
                synopsis: $(card).find(".as-synopsis").text().trim() || "",
                genres: $(card)
                    .find(".as-card-content .as-genres .as-genre-tag")
                    .toArray()
                    .map((genre) => $(genre).text().trim() || ""),
            });
        });

        res.status(200).json({
            success: true,
            pagination: {
                page: Number(pages[1]) || 0,
                page_size: Number(pages[3]) || 0,
                data_size: 20 * (Number(pages[3]) - 1) + cardsOnCurrentPage,
                data_per_page: 20,
                prev: Number(pages[1]) > 1 ? Number(pages[1]) - 1 : 0,
                next:
                    Number(pages[1]) < Number(pages[3])
                        ? Number(pages[1]) + 1
                        : 0,
            },
            data,
        });
    } catch (err) {
        next(err);
    }
};
