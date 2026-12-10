import express, { type Express } from "express";
import cors from "cors";
import { pinoHttp } from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Optional public portfolio mode: retain all read routes without exposing mutations.
// Existing non-portfolio deployments are unchanged unless this flag is enabled.
app.use("/api", (req, res, next) => {
  if (process.env.PORTFOLIO_READ_ONLY === "true" && !["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    res.status(403).json({ error: "This public portfolio demo is read-only." });
    return;
  }
  next();
});

if (process.env.PORTFOLIO_READ_ONLY === "true") {
  app.get("/", (_req, res) => {
    res.redirect("https://ae-disco-intel.vercel.app/");
  });
}

app.use("/api", router);

export default app;
