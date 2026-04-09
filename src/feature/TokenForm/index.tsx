import { useEffect, useState } from "react";
import { REFRESH_TOKEN_KEY, TOKEN_KEY, USERNAME } from "../../services/apiEnv";


const TokenForm = () => {
    const [accessToken, setAccessToken] = useState("");
    const [refreshToken, setRefreshToken] = useState("");
    const [username, setUsername] = useState("");

    // Load saved data
    useEffect(() => {
        setAccessToken(localStorage.getItem(TOKEN_KEY) || "");
        setRefreshToken(localStorage.getItem(REFRESH_TOKEN_KEY) || "");
        setUsername(localStorage.getItem(USERNAME) || "");
    }, []);

    const handleSave = () => {
        if (!accessToken || !refreshToken || !username) {
            alert("All fields are required");
            return;
        }

        localStorage.setItem(TOKEN_KEY, accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
        localStorage.setItem(USERNAME, username);
        window.location.href = "/"
    };

    const handleClear = () => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(USERNAME);

        setAccessToken("");
        setRefreshToken("");
        setUsername("");
    };

    return (
        <div className="max-w-md mx-auto mt-12 p-6 bg-white rounded-xl shadow-sm border space-y-4">
            <h2 className="text-xl font-semibold text-gray-800">
                Token Storage
            </h2>

            {/* Username */}
            <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                    Username
                </label>
                <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm
          focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Access Token */}
            <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                    Access Token
                </label>
                <input
                    type="text"
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    placeholder="Enter TOKEN_KEY"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm
          focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Refresh Token */}
            <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                    Refresh Token
                </label>
                <input
                    type="text"
                    value={refreshToken}
                    onChange={(e) => setRefreshToken(e.target.value)}
                    placeholder="Enter REFRESH_TOKEN_KEY"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm
          focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            <div className="flex gap-3 pt-2">
                <button
                    onClick={handleSave}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white
          py-2 rounded-md text-sm font-medium transition"
                >
                    Save
                </button>

                <button
                    onClick={handleClear}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white
          py-2 rounded-md text-sm font-medium transition"
                >
                    Clear
                </button>
            </div>
        </div>
    );
};

export default TokenForm;
