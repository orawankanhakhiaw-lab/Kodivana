export function adminFetch(url, options = {}) {
    const headers = new Headers(options.headers);
    const token = localStorage.getItem("token");

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    return fetch(url, { ...options, headers });
}