import { connect } from "mongoose";

/**
 * Connect to MongoDB
 * @returns {Promise<void>}
 */
export default async (): Promise<void> => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("[mongodb] missing connection uri");
        }

        const db = await connect(process.env.MONGO_URI);
        console.log(`[mongodb] connected to database: ${db.connection.name}`);
    } catch (err) {
        console.log((err as Error).message);
        process.exit(1);
    }
};
