import { Document, model, Schema } from "mongoose";
import { v4 as uuidv4 } from "uuid";

export interface GenreDoc extends Document<string> {
    context_id: string;
    name: string;
    poster: string;
    registered_items: number;
    currently_airing: number;
    createdAt: Schema.Types.Date;
    updatedAt: Schema.Types.Date;
}

const GenreSchema = new Schema<GenreDoc>(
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
        name: {
            type: Schema.Types.String,
            trim: true,
            required: true,
            unique: true,
        },
        poster: {
            type: Schema.Types.String,
            trim: true,
            default: "",
        },
        registered_items: {
            type: Schema.Types.Number,
            default: 0,
        },
        currently_airing: {
            type: Schema.Types.Number,
            default: 0,
        },
    },
    {
        collection: "genres",
        timestamps: {
            createdAt: "created_at",
            updatedAt: "updated_at",
        },
    },
);

const Genre = model<GenreDoc>("Genre", GenreSchema);

export default Genre;
