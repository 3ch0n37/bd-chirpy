export const handlerReadiness = async () => {
    /*
    res.set("Content-Type", "text/plain; charset=utf8");
    res.status(200).send("OK");
     */
    return new Response("OK", {
        status: 200,
        headers: {
            "Content-Type": "text/plain; charset=utf8"
        }
    });
}
