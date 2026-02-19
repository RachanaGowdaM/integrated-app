const { useState, useEffect } = React;

const API_KEY = "d50bf346df89883e9e21f04724b946c6";
const BASE_URL = "http://api.weatherstack.com";

// --- Icons (Simple SVG placeholders or emojis for now) ---
const Icons = {
    wind: "💨", humidity: "💧", uv: "☀️", vis: "👁️",
    pressure: "🔽", cloud: "☁️", feels: "🌡️", precip: "☔",
    sunrise: "🌅", sunset: "🌇", moon: "🌙",
    co: "☠️", no2: "🌫️", o3: "🛡️", pm25: "dust", pm10: "dust"
};

// --- Components ---

const SearchBar = ({ onSearch }) => {
    const [query, setQuery] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) onSearch(query);
    };

    return (
        <form onSubmit={handleSubmit} className="w-full mb-6 relative z-10 hidden md:block">
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city (e.g., India, London)..."
                className="glass-input w-full px-6 py-4 rounded-full text-lg shadow-lg placeholder-gray-200"
            />
            <button type="submit" className="absolute right-2 top-2 glass-btn p-2 rounded-full w-10 h-10 flex items-center justify-center text-xl">
                🔍
            </button>
        </form>
    );
};

// Mobile Search (smaller)
const MobileSearchBar = ({ onSearch }) => {
    const [query, setQuery] = useState("");
    const handleSubmit = (e) => { e.preventDefault(); if (query.trim()) onSearch(query); };
    return (
        <form onSubmit={handleSubmit} className="w-full mb-4 relative z-10 md:hidden">
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..." className="glass-input w-full px-4 py-2 rounded-full text-sm placeholder-gray-200" />
            <button type="submit" className="absolute right-1 top-1 glass-btn p-1 rounded-full w-8 h-8 flex items-center justify-center">🔍</button>
        </form>
    );
}

const TabButton = ({ active, label, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 rounded-full transition-all duration-300 mx-1 mb-2 whitespace-nowrap ${active
                ? "bg-white text-blue-600 font-bold shadow-lg transform scale-105"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
    >
        {label}
    </button>
);

// 1. Current Weather Main View
const CurrentView = ({ data }) => {
    const { current, location } = data;
    return (
        <div className="flex flex-col items-center animate-fade-in">
            <div className="text-center mb-6">
                <h2 className="text-3xl font-bold">{location.name}</h2>
                <p className="text-lg opacity-80">{location.country}</p>
                <p className="text-sm opacity-60">{location.localtime}</p>
            </div>

            <div className="flex flex-col items-center justify-center mb-8 transform hover:scale-105 transition-transform duration-500">
                <img src={current.weather_icons[0]} alt={current.weather_descriptions[0]} className="w-32 h-32 mb-4 rounded-2xl shadow-2xl" />
                <h1 className="text-8xl font-black mb-2 drop-shadow-lg">{current.temperature}°</h1>
                <div className="glass-panel px-4 py-1 text-sm font-semibold uppercase tracking-wider">
                    {current.weather_descriptions[0]}
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4 w-full">
                <div className="glass-panel p-3 flex flex-col items-center">
                    <span className="text-2xl mb-1">{Icons.wind}</span>
                    <span className="font-bold">{current.wind_speed} km/h</span>
                    <span className="text-[10px] opacity-75 uppercase">Wind</span>
                </div>
                <div className="glass-panel p-3 flex flex-col items-center">
                    <span className="text-2xl mb-1">{Icons.humidity}</span>
                    <span className="font-bold">{current.humidity}%</span>
                    <span className="text-[10px] opacity-75 uppercase">Humidity</span>
                </div>
                <div className="glass-panel p-3 flex flex-col items-center">
                    <span className="text-2xl mb-1">{Icons.feels}</span>
                    <span className="font-bold">{current.feelslike}°</span>
                    <span className="text-[10px] opacity-75 uppercase">Feels Like</span>
                </div>
            </div>
        </div>
    );
};

// 2. Detailed Metrics View
const DetailsView = ({ data }) => {
    const { current } = data;
    return (
        <div className="grid grid-cols-2 gap-4 animate-fade-in w-full">
            <div className="glass-panel p-4 flex flex-col justify-between">
                <span className="opacity-70 text-xs uppercase mb-1">UV Index</span>
                <div className="flex items-end justify-between">
                    <span className="text-2xl font-bold">{current.uv_index}</span>
                    <span className="text-2xl">{Icons.uv}</span>
                </div>
            </div>
            <div className="glass-panel p-4 flex flex-col justify-between">
                <span className="opacity-70 text-xs uppercase mb-1">Visibility</span>
                <div className="flex items-end justify-between">
                    <span className="text-2xl font-bold">{current.visibility} km</span>
                    <span className="text-2xl">{Icons.vis}</span>
                </div>
            </div>
            <div className="glass-panel p-4 flex flex-col justify-between">
                <span className="opacity-70 text-xs uppercase mb-1">Pressure</span>
                <div className="flex items-end justify-between">
                    <span className="text-2xl font-bold">{current.pressure} mb</span>
                    <span className="text-2xl">{Icons.pressure}</span>
                </div>
            </div>
            <div className="glass-panel p-4 flex flex-col justify-between">
                <span className="opacity-70 text-xs uppercase mb-1">Precip</span>
                <div className="flex items-end justify-between">
                    <span className="text-2xl font-bold">{current.precip} mm</span>
                    <span className="text-2xl">{Icons.precip}</span>
                </div>
            </div>
            <div className="glass-panel p-4 flex flex-col justify-between">
                <span className="opacity-70 text-xs uppercase mb-1">Cloud Cover</span>
                <div className="flex items-end justify-between">
                    <span className="text-2xl font-bold">{current.cloudcover}%</span>
                    <span className="text-2xl">{Icons.cloud}</span>
                </div>
            </div>
            <div className="glass-panel p-4 flex flex-col justify-between">
                <span className="opacity-70 text-xs uppercase mb-1">Observation</span>
                <div className="flex items-end justify-between">
                    <span className="text-sm font-bold">{current.observation_time}</span>
                    <span className="text-2xl">🕒</span>
                </div>
            </div>
        </div>
    );
};

// 3. Air Quality View
const AirQualityView = ({ data }) => {
    const aqi = data.current.air_quality || {};

    if (!data.current.air_quality) {
        return (
            <div className="glass-panel p-8 text-center animate-fade-in w-full">
                <p>Air Quality data not reported for this location.</p>
            </div>
        );
    }

    const items = [
        { label: "CO", val: aqi.co },
        { label: "NO2", val: aqi.no2 },
        { label: "O3", val: aqi.o3 },
        { label: "SO2", val: aqi.so2 },
        { label: "PM2.5", val: aqi.pm2_5 },
        { label: "PM10", val: aqi.pm10 },
    ];

    const epaIndex = aqi["us-epa-index"];
    const defraIndex = aqi["gb-defra-index"];

    let qualityText = "Moderate";
    let qualityColor = "text-yellow-300";
    if (epaIndex <= 2) { qualityText = "Good"; qualityColor = "text-green-300"; }
    else if (epaIndex >= 5) { qualityText = "Unhealthy"; qualityColor = "text-red-400"; }

    return (
        <div className="w-full animate-fade-in">
            <div className="glass-panel p-6 mb-4 text-center">
                <h3 className="text-xl font-bold mb-1">Air Quality Index</h3>
                <div className={`text-4xl font-extrabold ${qualityColor} my-2`}>{qualityText}</div>
                <div className="flex justify-center gap-4 text-sm opacity-80">
                    <span>US EPA: {epaIndex}</span>
                    <span>GB Defra: {defraIndex}</span>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
                {items.map((item, idx) => (
                    <div key={idx} className="glass-panel p-2 flex flex-col items-center justify-center">
                        <span className="text-xs opacity-60 font-bold">{item.label}</span>
                        <span className="text-sm font-mono">{Math.round(parseFloat(item.val))}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

// 4. Astro View (Sunrise/Sunset)
const AstroView = ({ data }) => {
    const astro = data.current.astro || {}; // Check astro in current? or outside?
    // Docs say 'current' has 'astro' only if requested? Or standard response?
    // Let's fallback gracefully.

    // Note: Sometimes astro is top-level or inside forecast. 
    // If we only called /current, we might need to rely on what's there. 
    // Use safe access.

    if (!astro.sunrise) {
        return (
            <div className="glass-panel p-8 text-center animate-fade-in w-full">
                <p>Astronomical data requires Forecast API or higher tier.</p>
            </div>
        );
    }

    return (
        <div className="w-full animate-fade-in grid grid-cols-1 gap-4">
            <div className="glass-panel p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <span className="text-4xl">{Icons.sunrise}</span>
                    <div>
                        <p className="text-sm opacity-70">Sunrise</p>
                        <p className="text-2xl font-bold">{astro.sunrise}</p>
                    </div>
                </div>
            </div>
            <div className="glass-panel p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <span className="text-4xl">{Icons.sunset}</span>
                    <div>
                        <p className="text-sm opacity-70">Sunset</p>
                        <p className="text-2xl font-bold">{astro.sunset}</p>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="glass-panel p-4 flex flex-col items-center">
                    <span className="text-2xl mb-1">{Icons.moon}</span>
                    <span className="text-sm opacity-60">Moon Phase</span>
                    <span className="font-semibold text-center mt-1">{astro.moon_phase}</span>
                </div>
                <div className="glass-panel p-4 flex flex-col items-center">
                    <span className="text-2xl mb-1">💡</span>
                    <span className="text-sm opacity-60">Illumination</span>
                    <span className="font-semibold mt-1">{astro.moon_illumination}%</span>
                </div>
            </div>
        </div>
    );
};

// 5. History View
const HistoryView = ({ locationName }) => {
    // Default to yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = yesterday.toISOString().split('T')[0];

    const [date, setDate] = useState(yStr);
    const [histData, setHistData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState("Select a date to view past weather.");

    const fetchHistory = async () => {
        setLoading(true);
        setMsg("Checking archives...");
        setHistData(null);
        try {
            const url = `${BASE_URL}/historical?access_key=${API_KEY}&query=${locationName}&historical_date=${date}&hourly=1`;
            const res = await fetch(url);
            const data = await res.json();

            if (data.error) {
                // Friendly error for plan limits
                if (data.error.code === 603 || data.error.type === "usage_limit_reached" || data.error.type === "historical_queries_not_supported_on_plan") {
                    setMsg("⚠️ Premium Feature: Historical data is not available on your current plan.");
                } else {
                    setMsg(`Error: ${data.error.info}`);
                }
            } else {
                setHistData(data);
            }
        } catch (e) {
            setMsg("Network error fetching history.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full animate-fade-in text-center">
            <h3 className="text-xl font-bold mb-4">Historical Data</h3>
            <div className="glass-panel p-4 mb-6 flex flex-col gap-4">
                <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="glass-input p-3 rounded-xl w-full text-center"
                />
                <button
                    onClick={fetchHistory}
                    disabled={loading}
                    className="glass-btn px-6 py-2 rounded-full font-bold w-full"
                >
                    {loading ? "Loading..." : "Check History"}
                </button>
            </div>

            {histData ? (
                <div className="glass-panel p-4 text-left">
                    <h4 className="font-bold text-lg mb-2">Data for {date}</h4>
                    {histData.historical && histData.historical[date] ? (
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>Max Temp: {histData.historical[date].maxtemp}°</div>
                            <div>Min Temp: {histData.historical[date].mintemp}°</div>
                            <div>Avg Temp: {histData.historical[date].avgtemp}°</div>
                            <div>Sun Hours: {histData.historical[date].sunhour}</div>
                        </div>
                    ) : (
                        <pre className="text-xs overflow-auto max-h-40">{JSON.stringify(histData, null, 2)}</pre>
                    )}
                </div>
            ) : (
                <div className="glass-panel p-6 border-dashed border-white/30">
                    <p className="opacity-80 font-medium">{msg}</p>
                    <p className="text-xs mt-4 opacity-50">Try selecting a recent date.</p>
                </div>
            )}
        </div>
    );
};

const App = () => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState("current"); // current, details, aqi, astro, history

    const fetchWeather = async (query) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`${BASE_URL}/current?access_key=${API_KEY}&query=${query}`);
            const data = await response.json();

            if (data.error) {
                setError(data.error.info);
            } else {
                setWeather(data);
            }
        } catch (err) {
            setError("Failed to fetch weather data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWeather("India");
    }, []);

    const renderTabContent = () => {
        if (!weather) return null;
        switch (activeTab) {
            case "current": return <CurrentView data={weather} />;
            case "details": return <DetailsView data={weather} />;
            case "aqi": return <AirQualityView data={weather} />;
            case "astro": return <AstroView data={weather} />;
            case "history": return <HistoryView locationName={weather.location.name} />;
            default: return <CurrentView data={weather} />;
        }
    };

    return (
        <div className="glass-panel p-6 w-full max-w-md min-h-[700px] flex flex-col items-center relative overflow-hidden transition-all duration-500">
            <SearchBar onSearch={fetchWeather} />
            <MobileSearchBar onSearch={fetchWeather} />

            {loading && <div className="animate-pulse flex-1 flex items-center justify-center text-2xl font-light">Loading Weather...</div>}

            {error && (
                <div className="glass-panel bg-red-500/20 border-red-400/30 p-4 mt-8 text-center w-full">
                    <p className="font-bold text-red-100">Error</p>
                    <p className="text-red-50">{error}</p>
                    {error.includes("https") && <p className="text-xs mt-2 opacity-70">Note: Use HTTP, not HTTPS (Free Plan).</p>}
                </div>
            )}

            {!loading && !error && weather && (
                <>
                    <div className="flex overflow-x-auto w-full pb-2 mb-2 scrollbar-hide justify-start md:justify-center">
                        <TabButton active={activeTab === "current"} label="Now" onClick={() => setActiveTab("current")} />
                        <TabButton active={activeTab === "details"} label="Details" onClick={() => setActiveTab("details")} />
                        <TabButton active={activeTab === "aqi"} label="AQI" onClick={() => setActiveTab("aqi")} />
                        <TabButton active={activeTab === "astro"} label="Astro" onClick={() => setActiveTab("astro")} />
                        <TabButton active={activeTab === "history"} label="History" onClick={() => setActiveTab("history")} />
                    </div>

                    <div className="w-full flex-1 relative animate-fade-in">
                        {renderTabContent()}
                    </div>
                </>
            )}
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
