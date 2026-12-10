import express from "express";
import api from "./dist/http-app.mjs";

const app = express();
app.use(api);

export default app;
