export interface DeepSearchStepsProps {
    toggleSidebar: () => void;
}

// Define the structure of each step item
export interface StepItem {
    title: string
    search_keyword: string;
    created_at: string;
    sources: string[] | any; // or object[] depending on API data
    source_count: number;
    toggleSidebar: () => void;
    status: string;
    english_variants:string[];
    native_variants:string[];
    detected_language:string;
}