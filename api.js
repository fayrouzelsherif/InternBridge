
// api.js

const LOCATION_API =
    "https://nominatim.openstreetmap.org/search";

async function getCompanyLocation(companyName, address) {

    const query = `${companyName}, ${address}`;

    const params = new URLSearchParams({
        q: query,
        format: "jsonv2",
        limit: "1",
        addressdetails: "1"
    });

    const response = await fetch(
        `${LOCATION_API}?${params.toString()}`
    );

    if (!response.ok) {
        throw new Error("Location API request failed");
    }

    const data = await response.json();

    if (!data || data.length === 0) {
        throw new Error("Company location not found");
    }

    const result = data[0];

    return {
        name: result.name || companyName,
        address: result.display_name,
        latitude: result.lat,
        longitude: result.lon
    };
}


window.getCompanyLocation = getCompanyLocation;
