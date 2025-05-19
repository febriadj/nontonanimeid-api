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
                    cards.map(
                        (card) =>
                            card.querySelector(
                                ".card-info-area > .title-line h3",
                            )?.textContent,
                    ),
            );

            await Genre.deleteMany();
            await Genre.insertMany(
                elements.map((name) => ({
                    _id: uuidv4(),
                    context_id: name?.toLowerCase().replace(/\s+/g, "-"),
                    name,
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
            data: elements,
        });
    } catch (err) {
        next(err);
    } finally {
        await browser.destroy();
    }
};
