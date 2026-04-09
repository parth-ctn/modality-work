export const Resource = {
    MULTI_MODEL: "modality_multi_model",
} as const;

export type Resource = typeof Resource[keyof typeof Resource];
