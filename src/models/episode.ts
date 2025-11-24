import { Document, model, Schema } from "mongoose";
import { v4 as uuidv4 } from "uuid";

export interface EpisodeDoc extends Document<string> {
    context_id: string;
    anime_context_id: string;
    title: string;
    episode: number;
    poster: string;
    stream_url: string;
    current_stream_server: string;
    stream_servers: string[];
    created_at: Schema.Types.Date;
    updated_at: Schema.Types.Date;
}

export const Episode = model<EpisodeDoc>(
    "Episode",
    new Schema<EpisodeDoc>(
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
            anime_context_id: {
                type: Schema.Types.String,
                required: true,
            },
            title: {
                type: Schema.Types.String,
                default: "",
            },
            episode: {
                type: Schema.Types.Number,
                required: true,
            },
            poster: {
                type: Schema.Types.String,
                default: "",
            },
            stream_url: {
                type: Schema.Types.String,
                required: true,
            },
            current_stream_server: {
                type: Schema.Types.String,
                default: "",
            },
            stream_servers: {
                type: [String],
                default: [],
            },
        },
        {
            collection: "episodes",
            timestamps: {
                createdAt: "created_at",
                updatedAt: "updated_at",
            },
        },
    ),
);
