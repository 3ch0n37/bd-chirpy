import express from "express";
import {handlerReadiness} from "./api/readiness.js";
import {handlerGetMetrics, handlerResetMetrics} from "./api/metrics.js";
import {middlewareLogResponses} from "./middleware/log_responses.js";
import {middlewareMetricsInc} from "./middleware/metrics.js";
import {errorMiddleware} from "./middleware/error.js";
import {handlerValidateChirp} from "./api/chirps.js";

const app = express();
const PORT = 8080;

app.use("/app", middlewareMetricsInc, express.static("./src/app"));
app.use(middlewareLogResponses);
app.use(express.json());

app.get("/api/healthz", (req, res, next) => {
    Promise.resolve(handlerReadiness(req, res)).catch(next);
});
app.get("/admin/metrics", (req, res, next) => {
    Promise.resolve(handlerGetMetrics(req, res)).catch(next);
});
app.post("/admin/reset", (req, res, next) => {
    Promise.resolve(handlerResetMetrics(req, res)).catch(next);
});

app.post("/api/validate_chirp", (req, res, next) => {
    Promise.resolve(handlerValidateChirp(req, res)).catch(next);
});

app.use(errorMiddleware);

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});

