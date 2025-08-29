export function respondWithError(code: number, message: string) {
    respondWithJSON(code, { error: message });
}

export function respondWithJSON(code: number, payload: any) {
    return Response.json(payload, {
        status: code,
        headers: {
            "Content-Type": "application/json"
        }
    });
}