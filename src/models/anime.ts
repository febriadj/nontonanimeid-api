import { Document, model, Schema } from "mongoose";
import { v4 as uuidv4 } from "uuid";

export interface AnimeDoc extends Document<string> {
    context_id: string;
    title: string;
    title_in_english: string;
    poster: string;
    synopsis: string;
    rate: string;
    type: string;
    synonym: string;
    studios: string[];
    total_episode: number;
    trailer_url: string;
    avarage_duration_in_minutes: number;
    release_date: Schema.Types.Date;
    status: string;
    season: string;
    genres: string[];
    created_at: Schema.Types.Date;
    updated_at: Schema.Types.Date;
}

export const Anime = model<AnimeDoc>(
    "Anime",
    new Schema<AnimeDoc>(
        {
            _id: {
                type: Schema.Types.String,
                default: uuidv4(),
            },
            context_id: {
                type: Schema.Types.String,
                required: true,
                unique: true,
            },
            title: {
                type: Schema.Types.String,
                trim: true,
                required: true,
            },
            title_in_english: {
                type: Schema.Types.String,
                trim: true,
                default: "",
            },
            poster: {
                type: Schema.Types.String,
                default: "",
            },
            synopsis: {
                type: Schema.Types.String,
                default: "",
            },
            rate: {
                type: Schema.Types.String,
                default: "",
            },
            type: {
                type: Schema.Types.String,
                default: "",
            },
            synonym: {
                type: Schema.Types.String,
                trim: true,
                default: "",
            },
            studios: {
                type: [String],
                default: [],
            },
            total_episode: {
                type: Schema.Types.Number,
                default: 0,
            },
            trailer_url: {
                type: Schema.Types.String,
                default: "",
            },
            avarage_duration_in_minutes: {
                type: Schema.Types.Number,
                default: 0,
            },
            release_date: {
                type: Schema.Types.String,
                default: "",
            },
            status: {
                type: Schema.Types.String,
                default: "",
            },
            season: {
                type: Schema.Types.String,
                default: "",
            },
            genres: {
                type: [String],
                default: [],
            },
        },
        {
            collection: "animes",
            timestamps: {
                createdAt: "created_at",
                updatedAt: "updated_at",
            },
        },
    ),
);
