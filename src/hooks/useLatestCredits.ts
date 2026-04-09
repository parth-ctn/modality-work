import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { CMSApi } from "../services/apiService";
import { checkCurrentCredits } from "../services/apiEndPoint";
import { setCredits } from "../store/slices/creditsSlice";

export const useLatestCredits = () => {
    const dispatch = useDispatch();

    return useCallback(
        async (visitorId?: string) => {
            if (!visitorId) return;

            const payload = {
                visitor_id: visitorId,
            };

            const res = await CMSApi.get(checkCurrentCredits, payload)

            if (res.status === 200) {
                dispatch(
                    setCredits({
                        modality_credits: res?.data?.modality_module || 0,
                    })
                );
            }
        },
        [dispatch]
    );
};
