// Mock data for Vercel deployment (no backend needed)

// Helper function to generate random movement
const randomMove = (value, delta = 0.001) => {
    return value + (Math.random() - 0.5) * delta
}

// Helper function to generate random speed
const randomSpeed = (current, min = 0, max = 60) => {
    const change = (Math.random() - 0.5) * 10
    return Math.max(min, Math.min(max, current + change))
}

export const mockVehicles = [
    // Delhi Main Warehouse Fleet (6 vehicles)
    { id: "V001", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6250, lng: 77.0441, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V002", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6250, lng: 77.0441, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V003", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6250, lng: 77.0441, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V004", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6250, lng: 77.0441, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V005", type: "intra", capacity_kg: 1250.0, fuel_type: "cng", lat: 28.6250, lng: 77.0441, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V006", type: "bolero", capacity_kg: 1900.0, fuel_type: "diesel", lat: 28.6250, lng: 77.0441, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },

    // Devli Fleet (6 Mopeds)
    { id: "V007", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.5147, lng: 77.2341, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V008", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.5147, lng: 77.2341, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V009", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.5147, lng: 77.2341, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V010", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.5147, lng: 77.2341, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V011", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.5147, lng: 77.2341, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V012", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.5147, lng: 77.2341, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },

    // Azadpur Fleet (6 Mopeds)
    { id: "V013", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.7159, lng: 77.1709, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V014", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.7159, lng: 77.1709, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V015", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.7159, lng: 77.1709, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V016", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.7159, lng: 77.1709, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V017", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.7159, lng: 77.1709, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V018", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.7159, lng: 77.1709, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },

    // Mayur Vihar Fleet (3 Mopeds)
    { id: "V019", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6019, lng: 77.2982, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V020", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6019, lng: 77.2982, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V021", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6019, lng: 77.2982, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },

    // Jhandewalan Fleet (2 Mopeds)
    { id: "V022", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6441, lng: 77.1995, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V023", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6441, lng: 77.1995, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },

    // Gurgaon
    { id: "V024", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.4595, lng: 77.0266, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V025", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.4595, lng: 77.0266, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V026", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.4595, lng: 77.0266, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V027", type: "maxima", capacity_kg: 400.0, fuel_type: "cng", lat: 28.4595, lng: 77.0266, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },

    // Ghaziabad
    { id: "V028", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6692, lng: 77.4538, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V029", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6692, lng: 77.4538, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V030", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.6692, lng: 77.4538, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },
    { id: "V031", type: "maxima", capacity_kg: 400.0, fuel_type: "cng", lat: 28.6692, lng: 77.4538, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() },

    // Faridabad
    { id: "V032", type: "moped", capacity_kg: 80.0, fuel_type: "petrol", lat: 28.4089, lng: 77.3178, speed: 0, load_kg: 0, capacity_pct: 0, updated_at: new Date().toISOString() }
];

export const mockWarehouses = [
    { id: "WH001", name: "Uttam Nagar WH", state: "Delhi", address: "84-85, Shiv Vihar, Vikas Nagar, Uttam Nagar, New Delhi - 110059", lat: 28.6250, lng: 77.0441 },
    { id: "WH002", name: "AZADPUR CC", state: "Delhi", address: "Ground Floor, No 25, Suranj Nagar, Azadpur, New Delhi - 110033", lat: 28.7159, lng: 77.1709 },
    { id: "WH003", name: "DEVLI CC", state: "Delhi", address: "No. A - 166, Sardare Market, Devli Road, Khanpur, New Delhi - 11080", lat: 28.5147, lng: 77.2341 },
    { id: "WH004", name: "MAYUR VIHAR CC", state: "Delhi", address: "Shop No 4, Hari Singh Market, Mayur Vihar East Delhi, Delhi 110091", lat: 28.6019, lng: 77.2982 },
    { id: "WH005", name: "Jhandewalan CC", state: "Delhi", address: "E4/2, Ground Floor Jhandewalan Extn, New Delhi - 110055", lat: 28.6441, lng: 77.1995 },
    { id: "WH006", name: "GURUGRAM CC", state: "Haryana", address: "H. No. 906A/2, Ground Floor, Acharyapuri, Gurugram, Haryana-122001", lat: 28.4595, lng: 77.0266 },
    { id: "WH007", name: "Sonipat CC", state: "Haryana", address: "Galli No. 6, Shubham Garden, Jeevan Vihar Extn. Sonipath, Haryana", lat: 28.9931, lng: 77.0178 },
    { id: "WH008", name: "Faridabad", state: "Haryana", address: "House no 246, Street No 14, Near KD Public School, Ballabgarh, Faridabad 121004", lat: 28.3400, lng: 77.3300 },
    { id: "WH009", name: "Karnal", state: "Haryana", address: "No. 6, Footi Taravdi, Opp Kali Mata Temple, Karnal, Haryana", lat: 29.6857, lng: 76.9907 },
    { id: "WH010", name: "Bengaluru - Gunduru", state: "Karnataka", address: "Syno 61/P56, Gunduru Village, Bangalore - 560049", lat: 13.0645, lng: 77.7280 },
    { id: "WH011", name: "Bengaluru - Hegganahalli", state: "Karnataka", address: "40/2, Om Shakti Temple Road, Hegganahalli Cross, Bangalore-560091", lat: 12.9926, lng: 77.5186 },
    { id: "WH012", name: "Bengaluru - Devarchikkanahalli", state: "Karnataka", address: "#18/3,2, Devarchikkanahalli Village, Bangalore - 560076", lat: 12.8906, lng: 77.6251 },
    { id: "WH013", name: "Kolkata - Kastopur", state: "Kolkata", address: "Ganesh Apart, BC 102, Anurupapally, PO Prafulla Kanan, Baguiati - 700101", lat: 22.5950, lng: 88.4281 },
    { id: "WH014", name: "Kandivali CC", state: "Maharashtra", address: "Gr. Floor, Ganesh Nagar Welfare Society, Link Road, Kandivali West, Mumbai-400067", lat: 19.2045, lng: 72.8376 },
    { id: "WH015", name: "Thane CC", state: "Maharashtra", address: "Gr. Floor, 5 Ekar Kothari Compound, Chitalsar Manpada, Thane West 400610", lat: 19.2312, lng: 72.9723 },
    { id: "WH016", name: "Sewri CC", state: "Maharashtra", address: "Godown No1, Gr. Floor, Jawahar Compound, Sewri, Mumbai - 100015", lat: 19.0016, lng: 72.8559 },
    { id: "WH017", name: "Pune WH", state: "Maharashtra", address: "Godown No 8, Gr. Floor, Nandai Industrial, Ambegaon Budruk, Pune - 411046", lat: 18.4523, lng: 73.8375 },
    { id: "WH018", name: "Vasai CC", state: "Maharashtra", address: "Ground Floor, Pooja Apartment, Evershine City Road, Vasai East-401208", lat: 19.3872, lng: 72.8647 },
    { id: "WH019", name: "Gansoli CC", state: "Maharashtra", address: "Morya House, House No 690/01, Mahape, Navi Mumbai - 400710", lat: 19.1081, lng: 73.0116 },
    { id: "WH020", name: "Andheri CC", state: "Maharashtra", address: "Bhaidas Bhuta Chawl, Nagardas Road, Andheri East, Mumbai-400069", lat: 19.1171, lng: 72.8601 },
    { id: "WH021", name: "PCMC CC", state: "Maharashtra", address: "Surve No. 12, Hissa No. 10, Village Thergaon, PCMC, Pune", lat: 18.6015, lng: 73.7644 },
    { id: "WH022", name: "Ambernath", state: "Maharashtra", address: "Nr. J P Symphony Bldg, Gaikawad Pada, Old Ambernath Village, Thane", lat: 19.1864, lng: 73.1923 },
    { id: "WH023", name: "Mohali", state: "Punjab", address: "Shop No 11, Village Behlopur, Hadbast No 23, Tehsil Mohali, Punjab", lat: 30.7046, lng: 76.7179 },
    { id: "WH024", name: "Amritsar", state: "Punjab", address: "Street no 2, Aman Avenue, Majitha Road Amritsar, Punjab 143001", lat: 31.6340, lng: 74.8723 },
    { id: "WH025", name: "Jalandhar", state: "Punjab", address: "House No 907, Guru Arjan Dev Nagar Basti, Jalandhar, Punjab 144001", lat: 31.3260, lng: 75.5762 },
    { id: "WH026", name: "Ludhiana", state: "Punjab", address: "Shop No 1032, Street No 10, Raju Colony, Ludhiana, Punjab", lat: 30.9010, lng: 75.8573 },
    { id: "WH027", name: "Hyderabad", state: "Telangana", address: "Railside Warehouse Complex, Moosapet, Hyderabad, Telangana-500018", lat: 17.4644, lng: 78.4239 },
    { id: "WH028", name: "Ghaziabad CC", state: "UP", address: "Shop no. 7A/147, Sector 7A, Siddharth Vihar, Ghaziabad, UP - 201009", lat: 28.6477, lng: 77.4294 },
    { id: "WH029", name: "Agra", state: "UP", address: "Gala No - Agra HIG - 447, Sector - 16, Sikandara, Agra", lat: 27.2023, lng: 77.9405 },
    { id: "WH030", name: "Noida", state: "UP", address: "Shop No. 63, Tugalpur, Greater Noida, UP - 201310", lat: 28.4731, lng: 77.5132 },
    { id: "WH031", name: "Kanpur", state: "UP", address: "Shop No 128/864, Y Block, Kidwai Nagar, Kanpur", lat: 26.4312, lng: 80.3406 },
    { id: "WH032", name: "Lucknow", state: "UP", address: "No 12, Devria Chinhat, Lucknow, UP 226028", lat: 26.8856, lng: 81.0416 }
];

export const mockRestaurants = [
    { id: "R001", name: "Indian Accent", lat: 28.5918, lng: 77.2382, area: "The Lodhi", city: "Delhi" },
    { id: "R002", name: "Bukhara", lat: 28.5971, lng: 77.1737, area: "ITC Maurya", city: "Delhi" },
    { id: "R003", name: "Dum Pukht", lat: 28.5971, lng: 77.1737, area: "ITC Maurya", city: "Delhi" },
    { id: "R004", name: "Megu", lat: 28.5803, lng: 77.1897, area: "Leela Palace", city: "Delhi" },
    { id: "R005", name: "Tamra Restaurant", lat: 28.6210, lng: 77.2182, area: "Shangri-La", city: "Delhi" },
    { id: "R006", name: "Raajsik - Indian Cuisine", lat: 28.5257, lng: 77.0985, area: "Uttam Nagar", city: "Delhi" },
    { id: "R007", name: "AMA Cafe", lat: 28.7026, lng: 77.2284, area: "Majnu Ka Tila", city: "Delhi" },
    { id: "R008", name: "Gulati Restaurant", lat: 28.6078, lng: 77.2301, area: "Pandara Road", city: "Delhi" },
    { id: "R009", name: "Olive Bar & Kitchen", lat: 28.5258, lng: 77.1841, area: "Mehrauli", city: "Delhi" },
    { id: "R010", name: "Burma Burma Restaurant", lat: 28.5283, lng: 77.2188, area: "Saket", city: "Delhi" },
    { id: "R011", name: "Shang Palace", lat: 28.6210, lng: 77.2182, area: "Shangri-La", city: "Delhi" },
    { id: "R012", name: "Kheer - Roseate House", lat: 28.5510, lng: 77.1207, area: "Aerocity", city: "Delhi" },
    { id: "R013", name: "Thyme Restaurant", lat: 28.5256, lng: 77.0984, area: "Uttam Nagar", city: "Delhi" },
    { id: "R014", name: "Lakhori", lat: 28.6533, lng: 77.2324, area: "Old Delhi", city: "Delhi" },
    { id: "R015", name: "Farzi Cafe", lat: 28.6326, lng: 77.2215, area: "Connaught Place", city: "Delhi" },
    { id: "R016", name: "Yeti - The Himalayan Kitchen", lat: 28.6342, lng: 77.2191, area: "Connaught Place", city: "Delhi" },
    { id: "R017", name: "Sidecar", lat: 28.5331, lng: 77.2415, area: "Aurobindo Marg", city: "Delhi" },
    { id: "R018", name: "Daryaganj Restaurant", lat: 28.6301, lng: 77.2171, area: "Connaught Place", city: "Delhi" },
    { id: "R019", name: "Leos Artisan Pizza", lat: 28.5586, lng: 77.1638, area: "Hauz Khas", city: "Delhi" },
    { id: "R020", name: "Punjab Grill", lat: 28.6285, lng: 77.2197, area: "Connaught Place", city: "Delhi" },
    { id: "R021", name: "PCO Bar", lat: 28.5615, lng: 77.1555, area: "Vasant Vihar", city: "Delhi" },
    { id: "R022", name: "Dakshin - Sheraton", lat: 28.5268, lng: 77.2161, area: "Saket", city: "Delhi" },
    { id: "R023", name: "Town Hall", lat: 28.6002, lng: 77.2269, area: "Khan Market", city: "Delhi" },
    { id: "R024", name: "Perch Wine & Coffee Bar", lat: 28.6000, lng: 77.2263, area: "Khan Market", city: "Delhi" },
    { id: "R025", name: "Diggin Cafe", lat: 28.5952, lng: 77.1978, area: "Chanakyapuri", city: "Delhi" },
    { id: "R026", name: "The Big Chill Cafe", lat: 28.6006, lng: 77.2276, area: "Khan Market", city: "Delhi" },
    { id: "R027", name: "Cafe Lota", lat: 28.6136, lng: 77.2425, area: "Pragati Maidan", city: "Delhi" },
    { id: "R028", name: "Kwality", lat: 28.6300, lng: 77.2171, area: "Connaught Place", city: "Delhi" },
    { id: "R029", name: "United Coffee House", lat: 28.6324, lng: 77.2214, area: "Connaught Place", city: "Delhi" },
    { id: "R030", name: "K3 - Food Theatre", lat: 28.5530, lng: 77.1215, area: "Aerocity", city: "Delhi" }
];

export const mockRoutes = [
    {
        vehicle_id: "V001",
        polyline: [
            [28.6315, 77.2167],
            [28.63, 77.22],
            [28.645, 77.21],
            [28.6315, 77.2167]
        ],
        updated_at: new Date().toISOString()
    },
    {
        vehicle_id: "V002",
        polyline: [
            [28.5494, 77.2501],
            [28.51, 77.24],
            [28.595, 77.046],
            [28.5494, 77.2501]
        ],
        updated_at: new Date().toISOString()
    },
    {
        vehicle_id: "V003",
        polyline: [
            [28.6358, 77.2778],
            [28.62, 77.235],
            [28.63, 77.22],
            [28.6358, 77.2778]
        ],
        updated_at: new Date().toISOString()
    },
    {
        vehicle_id: "V004",
        polyline: [
            [28.6415, 77.1214],
            [28.645, 77.21],
            [28.6315, 77.2167]
        ],
        updated_at: new Date().toISOString()
    }
];

export const mockAlerts = [
    {
        id: 1,
        vehicle_id: "V002",
        type: "overspeed",
        payload_json: JSON.stringify({ speed: 85, limit: 80 }),
        created_at: new Date(Date.now() - 300000).toISOString()
    },
    {
        id: 2,
        vehicle_id: "V001",
        type: "maintenance_due",
        payload_json: JSON.stringify({ km: 9500, next_service: 10000 }),
        created_at: new Date(Date.now() - 600000).toISOString()
    }
];

export const mockEmissions = [
    {
        id: 1,
        vehicle_id: "V001",
        co2_est: 2.5,
        fuel_est: 1.2,
        load_kg: 120,
        speed: 35.5,
        created_at: new Date().toISOString()
    },
    {
        id: 2,
        vehicle_id: "V002",
        co2_est: 1.8,
        fuel_est: 0.9,
        load_kg: 80,
        speed: 42.0,
        created_at: new Date().toISOString()
    },
    {
        id: 3,
        vehicle_id: "V003",
        co2_est: 3.2,
        fuel_est: 1.5,
        load_kg: 200,
        speed: 28.3,
        created_at: new Date().toISOString()
    }
];


// Function to simulate live vehicle updates
export const simulateVehicleUpdate = (vehicles, warehouses = [], restaurants = []) => {
    return vehicles.map(vehicle => {
        // Randomly update position (simulate movement)
        const newLat = randomMove(vehicle.lat, 0.002)
        const newLng = randomMove(vehicle.lng, 0.002)

        // Check if vehicle is near a warehouse or restaurant (within 0.5 km)
        let isAtLocation = false

        // Helper function to calculate distance
        const getDistance = (lat1, lng1, lat2, lng2) => {
            const R = 6371 // Earth's radius in km
            const dLat = (lat2 - lat1) * Math.PI / 180
            const dLng = (lng2 - lng1) * Math.PI / 180
            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLng / 2) * Math.sin(dLng / 2)
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
            return R * c
        }

        // Check warehouses
        for (const warehouse of warehouses) {
            if (getDistance(newLat, newLng, warehouse.lat, warehouse.lng) < 0.5) {
                isAtLocation = true
                break
            }
        }

        // Check restaurants if not at warehouse
        if (!isAtLocation) {
            for (const restaurant of restaurants) {
                if (getDistance(newLat, newLng, restaurant.lat, restaurant.lng) < 0.5) {
                    isAtLocation = true
                    break
                }
            }
        }

        // Set speed based on location
        let newSpeed
        if (isAtLocation) {
            newSpeed = 0 // Stopped at warehouse/restaurant for loading/unloading
        } else {
            newSpeed = randomSpeed(vehicle.speed, 5, 65) // Moving between locations
        }

        // Randomly update load (simulate pickups/dropoffs)
        let newLoad = vehicle.load_kg
        if (Math.random() > 0.95) { // 5% chance of load change
            newLoad = Math.max(0, Math.min(vehicle.capacity_kg, newLoad + (Math.random() - 0.5) * 50))
        }

        const newCapacityPct = (newLoad / vehicle.capacity_kg) * 100

        return {
            ...vehicle,
            lat: newLat,
            lng: newLng,
            speed: parseFloat(newSpeed.toFixed(1)),
            load_kg: parseFloat(newLoad.toFixed(1)),
            capacity_pct: parseFloat(newCapacityPct.toFixed(1)),
            updated_at: new Date().toISOString()
        }
    })
}

// Function to generate new emission data
export const generateEmissionData = (vehicles) => {
    return vehicles.map(vehicle => ({
        id: Date.now() + Math.random(),
        vehicle_id: vehicle.id,
        co2_est: parseFloat((vehicle.speed * 0.05 + Math.random() * 0.5).toFixed(3)),
        fuel_est: parseFloat((vehicle.speed * 0.025 + Math.random() * 0.3).toFixed(3)),
        load_kg: vehicle.load_kg,
        speed: vehicle.speed,
        created_at: new Date().toISOString()
    }))
}

// Function to randomly generate alerts
export const generateRandomAlert = (vehicles) => {
    if (Math.random() > 0.9) { // 10% chance per update
        const vehicle = vehicles[Math.floor(Math.random() * vehicles.length)]
        const alertTypes = [
            { type: 'overspeed', payload: { speed: 85, limit: 80 } },
            { type: 'route_deviation', payload: { deviation_km: 2.5 } },
            { type: 'harsh_braking', payload: { deceleration: -8.5 } },
            { type: 'idle_time', payload: { idle_minutes: 15 } }
        ]
        const alert = alertTypes[Math.floor(Math.random() * alertTypes.length)]

        return {
            id: Date.now() + Math.random(),
            vehicle_id: vehicle.id,
            type: alert.type,
            payload_json: JSON.stringify(alert.payload),
            created_at: new Date().toISOString()
        }
    }
    return null
}

// Function to update routes based on warehouse-restaurant assignments (Voronoi regions)
export const updateRoutes = (vehicles, warehouses, restaurants) => {
    if (!warehouses || warehouses.length === 0 || !restaurants || restaurants.length === 0) {
        return []
    }

    // Helper function to calculate distance
    const getDistance = (lat1, lng1, lat2, lng2) => {
        const R = 6371 // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180
        const dLng = (lng2 - lng1) * Math.PI / 180
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2)
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
        return R * c
    }

    // Assign each restaurant to its nearest warehouse (Voronoi assignment)
    const warehouseAssignments = {}
    warehouses.forEach(wh => {
        warehouseAssignments[wh.id] = []
    })

    restaurants.forEach(restaurant => {
        let minDist = Infinity
        let closestWarehouse = warehouses[0]

        warehouses.forEach(warehouse => {
            const dist = getDistance(restaurant.lat, restaurant.lng, warehouse.lat, warehouse.lng)
            if (dist < minDist) {
                minDist = dist
                closestWarehouse = warehouse
            }
        })

        warehouseAssignments[closestWarehouse.id].push(restaurant)
    })

    // Track which restaurants have been assigned to avoid duplicates
    const assignedRestaurants = new Set()
    const routes = []

    // Create routes for each vehicle
    vehicles.forEach((vehicle, vehicleIdx) => {
        // Assign vehicle to a warehouse (round-robin)
        const warehouseIdx = vehicleIdx % warehouses.length
        const warehouse = warehouses[warehouseIdx]
        const availableRestaurants = (warehouseAssignments[warehouse.id] || [])
            .filter(r => !assignedRestaurants.has(r.id))

        if (availableRestaurants.length === 0) {
            // If no restaurants available, just show warehouse to vehicle position
            routes.push({
                vehicle_id: vehicle.id,
                polyline: [
                    [warehouse.lat, warehouse.lng],
                    [vehicle.lat, vehicle.lng]
                ],
                updated_at: new Date().toISOString()
            })
        } else {
            // Assign 1-2 restaurants per vehicle to avoid overcrowding
            const restaurantsForThisVehicle = availableRestaurants.slice(0, 2)

            // Mark these restaurants as assigned
            restaurantsForThisVehicle.forEach(r => assignedRestaurants.add(r.id))

            // Create route: warehouse -> restaurants -> back to warehouse
            const polyline = [
                [warehouse.lat, warehouse.lng],
                ...restaurantsForThisVehicle.map(r => [r.lat, r.lng]),
                [warehouse.lat, warehouse.lng]
            ]

            routes.push({
                vehicle_id: vehicle.id,
                polyline,
                updated_at: new Date().toISOString()
            })
        }
    })

    return routes
}
