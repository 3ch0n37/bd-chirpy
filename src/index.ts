import express from "express";
import {handlerReadiness} from "./api/readiness.js";
import {handlerGetMetrics, handlerReset} from "./api/admin.js";
import {middlewareLogResponses} from "./middleware/log_responses.js";
import {middlewareMetricsInc} from "./middleware/metrics.js";
import {errorMiddleware} from "./middleware/error.js";
import {handlerCreateChirp, handlerDeleteChirpById, handlerGetAllChirps, handlerGetChirpById} from "./api/chirps.js";
import postgres from "postgres";
import {migrate} from "drizzle-orm/postgres-js/migrator";
import {drizzle} from "drizzle-orm/postgres-js";
import {config} from "./config.js";
import {handlerCreateUser, handlerUpdateUser, handlerPolkaWebhook} from "./api/users.js";
import {handlerLogin, handlerRefresh, handlerRevoke} from "./api/auth.js";

const migrationClient = postgres(config.db.url);
await migrate(drizzle(migrationClient), config.db.migrationConfig);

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
    Promise.resolve(handlerReset(req, res)).catch(next);
});

app.get("/api/chirps", (req, res, next) => {
    Promise.resolve(handlerGetAllChirps(req, res)).catch(next);
});
app.get("/api/chirps/:id", (req, res, next) => {
    Promise.resolve(handlerGetChirpById(req, res)).catch(next);
})
app.post("/api/chirps", (req, res, next) => {
    Promise.resolve(handlerCreateChirp(req, res)).catch(next);
});
app.delete("/api/chirps/:id", (req, res, next) => {
    Promise.resolve(handlerDeleteChirpById(req, res)).catch(next);
})

app.post("/api/users", (req, res, next) => {
    Promise.resolve(handlerCreateUser(req, res)).catch(next);
})
app.put("/api/users", (req, res, next) => {
    Promise.resolve(handlerUpdateUser(req, res)).catch(next);
})
app.post("/api/login", (req, res, next) => {
    Promise.resolve(handlerLogin(req, res)).catch(next);
})
app.post("/api/refresh", (req, res, next) => {
    Promise.resolve(handlerRefresh(req, res)).catch(next);
});
app.post("/api/revoke", (req, res, next) => {
    Promise.resolve(handlerRevoke(req, res)).catch(next);
});

app.post('/api/polka/webhooks', (req, res, next) =>
    Promise.resolve(handlerPolkaWebhook(req, res)).catch(next)
);

app.use(errorMiddleware);

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});

