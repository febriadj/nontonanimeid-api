import { NextFunction as Next, Request, Response } from "express";
import Puppeteer from "@/configs/puppeteer";

export const GetAnimeByDay = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    const browser = new Puppeteer();

    try {
        const page = await browser.get(
            `${process.env.NONTONANIMEID_HOST}/jadwal-rilis`,
        );

        const elements = await page.$$eval(
            `.as-tabs-container > #${
                [
                    "senin",
                    "selasa",
                    "rabu",
                    "kamis",
                    "jumat",
                    "sabtu",
                    "minggu",
                ][Number(req.query.day) - 1]
            } .as-anime-grid > a`,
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
                        time: card
                            .querySelector(".as-release-time")
                            ?.textContent?.trim()
                            .split(" ")
                            .splice(1)
                            .join(" "),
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
