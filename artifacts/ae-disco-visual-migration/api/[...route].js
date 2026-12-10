export default async function handler(req, res) {
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({ error: "The portfolio database is not configured." });
  }

  // This entry point is for the public, read-only portfolio.
  process.env.PORTFOLIO_READ_ONLY = "true";
  const { default: app } = await import("../../api-server/dist/http-app.mjs");
  return app(req, res);
}
