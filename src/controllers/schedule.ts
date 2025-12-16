import axios from "axios";
import * as cheerio from "cheerio";
import { NextFunction as Next, Request, Response } from "express";

export const GetAnimeByDay = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    try {
        const response = await axios.get(
            `${process.env.NONTONANIMEID_HOST}/jadwal-rilis`,
        );

        const $: cheerio.CheerioAPI = cheerio.load(response.data);
        const data: Array<{}> = [];

        $(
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
        ).each((i, card) => {
            data.push({
                context_id: $(card).attr("href")?.split("/").reverse()[1] || "",
                title: $(card).find(".as-anime-title")?.text() || "",
                poster:
                    $(card).find(".as-card-thumbnail img").attr("src") || "",
                season: $(card)
                    .find(".as-season")
                    ?.text()
                    .trim()
                    .split("\n")[1],
                rate:
                    $(card).find(".as-rating")?.text().trim().split(" ")[1] ||
                    "",
                type: $(card)
                    .find(".as-type")
                    ?.text()
                    .trim()
                    .split(" ")
                    .splice(1)
                    .join(" "),
                time: $(card)
                    .find(".as-release-time")
                    ?.text()
                    .trim()
                    .split(" ")
                    .splice(1)
                    .join(" "),
            });
        });

        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        next(err);
    }
};
