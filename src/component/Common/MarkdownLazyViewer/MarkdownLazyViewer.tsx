import { useEffect, useRef, useState, useCallback } from "react";

const MarkdownLazyViewer = ({ markdownContent }: { markdownContent: string }) => {
    const [visibleLines, setVisibleLines] = useState<string[]>([]);

    const chunkSize = 200; // number of lines per chunk
    const containerRef = useRef<HTMLDivElement | null>(null);

    // ✅ Use refs for frequently changing values
    const allLinesRef = useRef<string[]>([]);
    const currentIndexRef = useRef(0);

    // --- Initialize and preprocess content ---
    useEffect(() => {
        if (!markdownContent) return;

        // Split, trim, and remove empty lines
        const lines = markdownContent
            .split("\n")
            .map((line) => line.trim())
            .filter((line) => line.length > 0);

        allLinesRef.current = lines; // ✅ Keep ref in sync

        // Check file size
        const sizeInBytes = new Blob([markdownContent]).size;
        const sizeInMB = sizeInBytes / (1024 * 1024);

        // Load initial chunk
        const firstChunk = lines.slice(0, chunkSize);
        setVisibleLines(firstChunk);
        currentIndexRef.current = chunkSize; // ✅ Keep ref in sync
    }, [markdownContent]);

    // ✅ Stable loadMore using refs - no dependencies!
    const loadMore = useCallback(() => {
        if (currentIndexRef.current >= allLinesRef.current.length) return;

        const nextChunk = allLinesRef.current.slice(
            currentIndexRef.current,
            currentIndexRef.current + chunkSize
        );

        setVisibleLines((prev) => [...prev, ...nextChunk]);
        currentIndexRef.current += chunkSize;
    }, []); // ✅ Now stable with no dependencies!

    // ✅ Stable onScroll handler
    const onScroll = useCallback(() => {
        const el = containerRef.current;
        if (!el) return;

        const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 10;
        if (atBottom) loadMore();
    }, [loadMore]); // ✅ loadMore is now stable


    return (
        <div
            ref={containerRef}
            onScroll={onScroll}
            className="h-[calc(100vh-120px)] overflow-y-auto font-mono whitespace-pre-wrap bg-[#fafafa] border border-[#ddd] p-2 leading-[1.5] w-full text-[13px] rounded-md"
        >
            {visibleLines.join("\n")}
        </div >
    );
};

export default MarkdownLazyViewer;
