
export default async function handler(req, res) {
    if (req.method !== "GET") {
        return res.status(405).json({
            error: "Method not allowed"
        });
    }

    const apiKey = process.env.REST_COUNTRIES_API_KEY;

    if (!apiKey) {
        return res.status(500).json({
            error: "API key is not configured."
        });
    }

    const { field, value } = req.query;

    const queryIndex = req.url.indexOf("?");
    const query = queryIndex >= 0
        ? req.url.slice(queryIndex)
        : "";

    const targetUrl =
        `https://api.restcountries.com/countries/v5/${encodeURIComponent(field)}/${encodeURIComponent(value)}${query}`;

    try {
        const response = await fetch(targetUrl, {
            headers: {
                Authorization: `Bearer ${apiKey}`
            }
        });

        const data = await response.json();

        return res.status(response.status).json(data);

    } catch (error) {
        console.error("REST Countries proxy error:", error);

        return res.status(500).json({
            error: "Unable to retrieve country data."
        });
    }
}
