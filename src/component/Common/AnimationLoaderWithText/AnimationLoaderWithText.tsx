const AnimationLoaderWithText = ({ messages, className = "" }: { messages: string, className?: string }) => {
    return (
        <div className="flex items-center mt-4 mb-6 max-w-[95%] w-fit">
            <div className={`bg-[#F3F4FF] px-4 py-2 rounded-2xl shadow-sm flex items-center space-x-2 min-h-8 ${className}`}>
                <span className="text-[#5C5EED] text-sm font-medium">{messages}</span>
                <div className="flex space-x-1">
                    <span className="h-1.5 w-1.5 bg-[#5C5EED] rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 bg-[#5C5EED] rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 bg-[#5C5EED] rounded-full animate-bounce" />
                </div>
            </div>
        </div>
    )
}

export default AnimationLoaderWithText