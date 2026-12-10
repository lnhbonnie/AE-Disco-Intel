import app from "../../api-server/dist/http-app.mjs";

// The public portfolio must block database writes and AI operations.
process.env.PORTFOLIO_READ_ONLY = "true";

export default app;
