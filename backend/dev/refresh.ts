import mongoose from "mongoose";

/**
 *  Clears all data in the connected database by dropping all collections.
 * This is primarily used for testing environments (beforeEach/afterEach) or
 * before running database seeders.
 */
export const clearDatabase = async () => {
    if (mongoose.connection.readyState === 0) {
        console.warn('Database is not connected. Cannot clear.');
        return;
    }
    
    console.log('Attempting to clear all collections...');
    
    // Get all collection names in the database
    const collections = mongoose.connection.collections;

    for (const key in collections) {
        const collection = collections[key];
        try {
            // Drop (delete) the entire collection
            await collection.drop();
            console.log(`Collection dropped: ${key}`);
        } catch (error) {
            // This error typically means the collection did not exist, which is fine.
            if ((error as any).message.includes('not found')) {
                console.log(`Collection ${key} not found, skipping.`);
            } else {
                console.error(`Error dropping collection ${key}:`, (error as any).message);
            }
        }
    }

    console.log('Database clearance complete.');
};