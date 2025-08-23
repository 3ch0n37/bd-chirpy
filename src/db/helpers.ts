export function firstOrNull<T>(array: T[]): T | null { return array.length > 0 ? array[0] : null; }
export function firstOrThrow<T>(array: T[], message: string): T {
    if(array.length === 0) {
        throw new Error(message);
    }
    return array[0];
}