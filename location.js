// location.js - live company location (OpenStreetMap Nominatim) + Google Maps directions
// Usage: initCompanyLocation("Microsoft Egypt office Cairo Egypt", "Microsoft Egypt");
async function initCompanyLocation(query, companyName) {
    const status = document.getElementById("locationStatus");
    const mapBox = document.getElementById("companyMap");
    const link = document.getElementById("directionsLink");
    if (!status || !mapBox || !link) return;

    // Works immediately, even before (or without) the API: directions by company name
    link.href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(query);

    status.textContent = "Loading live location...";
    const cacheKey = "location_" + companyName;

    try {
        let place = null;
        try { place = JSON.parse(localStorage.getItem(cacheKey)); } catch (e) {}

        if (!place) {
            const url = "https://nominatim.openstreetmap.org/search?" + new URLSearchParams({
                q: query, format: "jsonv2", limit: "1", countrycodes: "eg"
            });
            const response = await fetch(url);
            if (!response.ok) throw new Error("API request failed");
            const data = await response.json();
            if (!data.length) throw new Error("Company location not found");
            place = { lat: data[0].lat, lon: data[0].lon, name: data[0].display_name };
            try { localStorage.setItem(cacheKey, JSON.stringify(place)); } catch (e) {}
        }

        const lat = Number(place.lat), lon = Number(place.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("Invalid coordinates");

        status.textContent = place.name;

        const iframe = document.createElement("iframe");
        iframe.className = "company-map-frame";
        iframe.title = companyName + " location map";
        iframe.loading = "lazy";
        iframe.src = "https://www.openstreetmap.org/export/embed.html?bbox=" +
            (lon - 0.01) + "," + (lat - 0.01) + "," + (lon + 0.01) + "," + (lat + 0.01) +
            "&layer=mapnik&marker=" + lat + "," + lon;
        mapBox.replaceChildren(iframe);

        // Exact coordinates for directions
        link.href = "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lon;
    } catch (error) {
        console.error("Location API Error:", error);
        status.textContent = "Unable to load the map. Get Directions still works.";
    }
}
