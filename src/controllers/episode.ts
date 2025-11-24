import { NextFunction as Next, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { Episode, EpisodeDoc } from "@/models/episode";
import Puppeteer from "@/configs/puppeteer";

export const GetEpisodes = async (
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

export const GetEpisodeAndStream = async (
    req: Request,
    res: Response,
    next: Next,
): Promise<void> => {
    const browser = new Puppeteer();

    try {
        let data = {} as EpisodeDoc;

        const context_id = `${req.params.id}-episode-${req.params.episode}`;
        const storedEpisode = await Episode.findOne({ context_id });

        if (storedEpisode) {
            data = storedEpisode;
        } else {
            const page = await browser.get(
                `${process.env.NONTONANIMEID_HOST}/${context_id}`,
            );

            const element = await page.$eval(".content", (content) => {
                const stream_url =
                    content
                        .querySelector(".player_embed > iframe")
                        ?.getAttribute("data-src") || "";

                const poster =
                    (
                        content.querySelector(
                            "#download_area > #arealinker > .featuredimgs img",
                        ) as HTMLImageElement
                    )?.getAttribute("src") || "";

                const servers = [
                    ...content.querySelectorAll(".player > li"),
                ].map((s) => ({
                    name: s.getAttribute("data-type") || "",
                    is_active: s.classList.contains("on"),
                }));

                return {
                    title:
                        content.querySelector(".breadcrumbs > a:nth-of-type(3)")
                            ?.textContent || "",
                    poster,
                    stream_url,
                    current_stream_server: servers.find((s) => s.is_active)
                        ?.name,
                    stream_servers: servers.map((s) => s.name),
                };
            });

            data = await Episode.insertOne({
                ...element,
                _id: uuidv4(),
                context_id,
                anime_context_id: req.params.id,
                episode: req.params.episode,
            });
        }

        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        next(err);
    } finally {
        await browser.destroy();
    }
};
