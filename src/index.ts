import express from "express";
import type {Request, Response} from "express";

const app = express();
const PORT = 8080;

app.use(express.static("./static"))

const handlerReadiness = (req: Request, res: Response) => {
	res.set("Content-Type", "text/plain; charset=utf8");
	res.status(200).send("OK");
}

app.get("/healthz", handlerReadiness);

app.use("/app", express.static("./src/app"));

app.listen(PORT, () => {
	console.log(`Server is running at http://localhost:${PORT}`);
});

