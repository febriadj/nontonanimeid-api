import axios from "axios";
import * as cheerio from "cheerio";
import { NextFunction as Next, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { Episode, EpisodeDoc } from "@/models/episode";

export const GetEpisodes = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    try {
        const response = await axios.get(
            `${process.env.NONTONANIMEID_HOST}/anime/${req.params.id}`,
        );

        const $: cheerio.CheerioAPI = cheerio.load(response.data);
        const data: Array<{}> = [];

        $(".episode-list-items > a").each((i, card) => {
            const [month, day, year] =
                $(card).find(".ep-date").text().replace(",", "").split(" ") ||
                [];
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

            data.push({
                episode: Number(
                    $(card).find(".ep-title").text().split(" ").reverse()[0] ||
                        0,
                ),
                release_at: release_at
                    ? new Date(release_at).toISOString()
                    : "",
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

export const GetEpisodeAndStream = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    try {
        const context_id = `${req.params.id}-episode-${req.params.episode}`;
        const storedEpisode = await Episode.findOne({ context_id });

        if (storedEpisode) {
            const data: EpisodeDoc = storedEpisode;

            res.status(200).json({
                success: true,
                data,
            });
        } else {
            const response = await axios.get(
                `${process.env.NONTONANIMEID_HOST}/${context_id}`,
            );

            const $: cheerio.CheerioAPI = cheerio.load(response.data);
            const element = {
                title: $(".breadcrumbs > a:nth-of-type(3)").text() || "",
                stream_url: $(".player_embed > iframe").attr("data-src") || "",
                poster:
                    $("#download_area > #arealinker > .featuredimgs img").attr(
                        "src",
                    ) || "",
                servers: [] as Array<{ name: string; is_active: boolean }>,
            };

            $(".player > li").each((i, server) => {
                element["servers"].push({
                    name: $(server).attr("data-type") || "",
                    is_active: $(server).hasClass("on"),
                });
            });

            const data = await Episode.insertOne({
                ...element,
                _id: uuidv4(),
                context_id,
                anime_context_id: req.params.id,
                episode: req.params.episode,
                current_stream_server: element.servers.find((s) => s.is_active)
                    ?.name,
                stream_servers: element.servers.map((s) => s.name),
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
