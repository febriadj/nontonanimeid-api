import axios from "axios";
import * as cheerio from "cheerio";
import Genre from "@/models/genre";
import { NextFunction as Next, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";

export const GetGenreList = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    try {
        const response = await axios.get(
            `${process.env.NONTONANIMEID_HOST}/genres`,
        );
        const $: cheerio.CheerioAPI = cheerio.load(response.data);
        const storedGenre = await Genre.countDocuments();

        if (storedGenre) {
            const data = await Genre.find();

            res.status(200).json({
                success: true,
                data,
            });
        } else {
            const elements: any[] = [];

            $(".genre-grid-container > a").each((i, card) => {
                elements.push({
                    name: $(card).find(".title-line h3")?.text() || "",
                    poster:
                        $(card).find(".card-thumbnail img").attr("src") || "",
                    registered_items: Number(
                        $(card)
                            .find(
                                ".card-info-area > .genre-details > .count > span",
                            )
                            .text() || 0,
                    ),
                    currently_airing: Number(
                        $(card)
                            .find(
                                ".card-info-area > .genre-details > .ongoing > span",
                            )
                            .text() || 0,
                    ),
                });
            });

            await Genre.deleteMany();
            await Genre.insertMany(
                elements.map((el) => ({
                    ...el,
                    _id: uuidv4(),
                    context_id: el.name?.toLowerCase().replace(/\s+/g, "-"),
                })),
            );

            const data = await Genre.find();

            res.status(200).json({
                success: true,
                data,
            });
        }
    } catch (err) {
        next(err);
    }
};

export const GetAnimesByGenre = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    try {
        const { genre } = req.params;
        const { page: currentPage = 1 } = req.query;

        const response = await axios.get(
            `${process.env.NONTONANIMEID_HOST}/genres/${genre}/page/${currentPage}`,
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
