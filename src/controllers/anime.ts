import { NextFunction as Next, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import Puppeteer from "@/configs/puppeteer";
import Anime, { AnimeDoc } from "@/models/anime";

export const GetAnime = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    const browser = new Puppeteer();

    try {
        let anime = {} as AnimeDoc;
        const storedAnime = await Anime.findOne({ context_id: req.params.id });

        if (storedAnime) {
            anime = storedAnime;
        } else {
            const page = await browser.get(
                `${process.env.NONTONANIMEID_HOST}/anime/${req.params.id}`,
            );

            const element = await page.$eval(".content", (card) => {
                const release_date = card
                    .querySelector(".details-list li:nth-child(8)")
                    ?.textContent?.replace(/Aired:\s*/i, "")
                    .replace(/\s*to/i, "#")
                    .split("#")[0];

                return {
                    title:
                        card
                            .querySelector(".entry-title")
                            ?.textContent?.replace(/Nonton\s*/i, "")
                            .replace(/\s*Sub Indo/i, "") || "",
                    title_in_english:
                        card
                            .querySelector(".details-list > li:nth-child(1)")
                            ?.textContent?.replace(/English:\s*/i, "") || "",
                    poster:
                        card
                            .querySelector(".anime-card__sidebar img")
                            ?.getAttribute("src") || "",
                    synopsis:
                        card.querySelector(".synopsis-prose p")?.textContent ||
                        "",
                    rate:
                        card.querySelector(".anime-card__score > .value")
                            ?.textContent || "",
                    type:
                        card.querySelector(".anime-card__score > .type")
                            ?.textContent || "",
                    trailer_url:
                        card
                            .querySelector(".trailerbutton")
                            ?.getAttribute("href") || "",
                    synonym:
                        card
                            .querySelector(".details-list > li:nth-child(2)")
                            ?.textContent?.replace(/Synonyms:\s*/i, "") || "",
                    studios: [
                        card
                            .querySelector(".details-list > li:nth-child(4)")
                            ?.textContent?.replace(/Studios:\s*/i, "") ||
                            "" ||
                            [],
                    ],
                    total_episode:
                        Number(
                            card
                                .querySelector(
                                    ".anime-card__quick-info > span:nth-child(3)",
                                )
                                ?.textContent?.split(" ")[0] || 0,
                        ) || 0,
                    avarage_duration_in_minutes: Number(
                        card
                            .querySelector(
                                ".anime-card__quick-info span:nth-child(5)",
                            )
                            ?.textContent?.split(" ")[0] || 0,
                    ),
                    release_date: release_date
                        ? new Date(release_date).toISOString()
                        : "",
                    status:
                        card
                            .querySelector(".info-item:nth-child(1)")
                            ?.textContent?.trim() || "",
                    season:
                        card.querySelector(".info-item.season")?.textContent ||
                        "",
                    genres:
                        [
                            ...card.querySelectorAll(".anime-card__genres > a"),
                        ].map((item) => item?.textContent || "") || [],
                };
            });

            anime = await Anime.insertOne({
                _id: uuidv4(),
                context_id: req.params.id,
                ...element,
            });
        }

        res.status(200).json({
            success: true,
            data: anime,
        });
    } catch (err) {
        next(err);
    } finally {
        await browser.destroy();
    }
};

export const GetAnimeEpisodes = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    const browser = new Puppeteer();

    try {
        const page = await browser.get(
            `${process.env.NONTONANIMEID_HOST}/anime/${req.params.id}`,
        );

        const elements = await page.$$eval(".episode-list-items > a", (cards) =>
            cards.reverse().map((card) => {
                const [month, day, year] =
                    card
                        .querySelector(".ep-date")
                        ?.textContent.replace(",", "")
                        .split(" ") || [];
                const release_at = new Date(
                    Number(year),
                    [
                        "jan",
                        "feb",
                        "mar",
                        "apr",
                        "mei",
                        "jun",
                        "jul",
                        "agu",
                        "sep",
                        "okt",
                        "nov",
                        "des",
                    ].indexOf(month.toLowerCase()),
                    Number(day),
                );

                return {
                    episode: Number(
                        card
                            .querySelector(".ep-title")
                            ?.textContent.split(" ")
                            .reverse()[0] || 0,
                    ),
                    release_at: release_at
                        ? new Date(release_at).toISOString()
                        : "",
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
