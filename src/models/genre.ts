import { Document, model, Schema } from "mongoose";
import { v4 as uuidv4 } from "uuid";

export interface GenreDoc extends Document<string> {
    name: string;
    context_id: string;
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
