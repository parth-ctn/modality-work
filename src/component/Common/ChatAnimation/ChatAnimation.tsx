const ChatAnimation = ({ isLoading = false, count = 4 }) => {
    return (
        <div hidden={isLoading} className="space-y-6 animate-pulse">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="space-y-5">

                    {/* --- User Message (Right side - Shorter) --- */}
                    <div className="flex justify-end items-start gap-2">
                        <div className="bg-gray-200 rounded-2xl px-4 py-4 space-y-2 w-2/3">
                            <div className="h-3 bg-gray-300 rounded w-3/4" />
                            <div className="h-3 bg-gray-300 rounded w-1/2" />
                        </div>
                    </div>

                    {/* --- Assistant Message (Left side - Long ChatGPT style) --- */}
                    <div className="flex items-start gap-2">
                        <div className="bg-gray-200 rounded-2xl rounded-tl-md px-4 py-4 space-y-3 w-4/5">
                            <div className="h-3 bg-gray-300 rounded w-full" />
                            <div className="h-3 bg-gray-300 rounded w-11/12" />
                            <div className="h-3 bg-gray-300 rounded w-10/12" />
                            <div className="h-3 bg-gray-300 rounded w-9/12" />
                            <div className="h-3 bg-gray-300 rounded w-8/12" />
                            <div className="h-3 bg-gray-300 rounded w-6/12" />
                        </div>
                    </div>

                </div>
            ))}
        </div>
    );
};

export default ChatAnimation;
