import { NextFunction as Next, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import Puppeteer from "@/configs/puppeteer";
import Genre, { GenreDoc } from "@/models/genre";

export const GetGenreList = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    const browser = new Puppeteer();

    try {
        let genres = [] as GenreDoc[];
        const storedGenre = await Genre.countDocuments();

        if (storedGenre) {
            genres = await Genre.find();
        } else {
            const page = await browser.get(
                `${process.env.NONTONANIMEID_HOST}/genres`,
            );
            const elements = await page.$$eval(
                ".genre-grid-container > a",
                (cards) =>
                    cards.map((card) => ({
                        name:
                            card.querySelector(
                                ".card-info-area > .title-line h3",
                            )?.textContent || "",
                        poster:
                            card
                                .querySelector(".card-thumbnail img")
                                ?.getAttribute("src") || "",
                        registered_items:
                            Number(
                                card
                                    .querySelector(
                                        ".card-info-area > .genre-details > .count > span",
                                    )
                                    ?.textContent.split(" ")[1],
                            ) || 0,
                        currently_airing:
                            Number(
                                card
                                    .querySelector(
                                        ".card-info-area > .genre-details > .ongoing > span",
                                    )
                                    ?.textContent.split(" ")[0],
                            ) || 0,
                    })),
            );

            await Genre.deleteMany();
            await Genre.insertMany(
                elements.map((el) => ({
                    ...el,
                    _id: uuidv4(),
                    context_id: el.name?.toLowerCase().replace(/\s+/g, "-"),
                })),
            );

            genres = await Genre.find();
        }

        res.status(200).json({
            success: true,
            data: genres,
        });
    } catch (err) {
        next(err);
    } finally {
        await browser.destroy();
    }
};

export const GetAnimesByGenre = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    const browser = new Puppeteer();

    try {
        const { page: currentPage = 1 } = req.query;
        const { genre } = req.params;

        const page = await browser.get(
            `${process.env.NONTONANIMEID_HOST}/genres/${genre}/page/${currentPage}`,
        );

        const pagination = await page.$eval(".result", (content) => {
            const cardsOnCurrentPage =
                content.querySelectorAll(".archive .as-anime-grid > a")
                    ?.length || 0;
            const pages =
                content
                    .querySelector(".pagination div > .pages")
                    ?.textContent.split(" ") || [];

            return {
                page: Number(pages[1]) || 0,
                page_size: Number(pages[3]) || 0,
                data_size: 20 * (Number(pages[3]) - 1) + cardsOnCurrentPage,
                data_per_page: 20,
                prev: Number(pages[1]) > 1 || 0 ? Number(pages[1]) - 1 : 0,
                next:
                    Number(pages[1]) < Number(pages[3]) || 0
                        ? Number(pages[1]) + 1
                        : 0,
            };
        });

        const elements = await page.$$eval(
            ".archive .as-anime-grid > a",
            (cards) =>
                cards.map((card) => {
                    return {
                        context_id: card
                            .getAttribute("href")
                            ?.split("/")
                            .reverse()[1],
                        title: card.querySelector(".as-anime-title")
                            ?.textContent,
                        poster: card
                            .querySelector(".as-card-thumbnail img")
                            ?.getAttribute("src"),
                        season: card
                            .querySelector(".as-season")
                            ?.textContent?.trim()
                            .split("\n")[1],
                        rate: card
                            .querySelector(".as-rating")
                            ?.textContent?.trim()
                            .split(" ")[1],
                        type: card
                            .querySelector(".as-type")
                            ?.textContent?.trim()
                            .split(" ")
                            .splice(1)
                            .join(" "),
                        synopsis: card
                            .querySelector(".as-synopsis")
                            ?.textContent?.trim(),
                        genres: [
                            ...(card.querySelectorAll(
                                ".as-card-content .as-genres .as-genre-tag",
                            ) as NodeListOf<HTMLElement>),
                        ].map((genre) => genre.textContent?.trim() || ""),
                    };
                }),
        );

        res.status(200).json({
            success: true,
            pagination,
            data: elements,
        });
    } catch (err) {
        next(err);
    } finally {
        await browser.destroy();
    }
};
