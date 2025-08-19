import express from "express";
import {handlerReadiness} from "./api/readiness.js";
import {handlerGetMetrics, handlerResetMetrics} from "./api/metrics.js";
import {middlewareLogResponses} from "./middleware/log_responses.js";
import {middlewareMetricsInc} from "./middleware/metrics.js";
import {handlerValidateChirp} from "./api/chirps.js";

const app = express();
const PORT = 8080;

app.use(express.static("./static"));

app.get("/api/healthz", handlerReadiness);
app.get("/admin/metrics", handlerGetMetrics);
app.post("/admin/reset", handlerResetMetrics);

app.post("/api/validate_chirp", handlerValidateChirp);

app.use("/app", middlewareMetricsInc, express.static("./src/app"));
app.use(middlewareLogResponses);

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});

