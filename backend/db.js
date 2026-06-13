import pool, { connectDB } from "./config/db.js";

export const db = pool;
export const testConnection = connectDB;
export { connectDB };
export default pool;
