import { useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { selectAuth } from './store/selectors/selectAuthStatus';
import api, { CMSApi } from './services/apiService';
import { featureAccess, getActivePlanList, maintenanceStatus, userCheckFirstTimeVisit } from './services/apiEndPoint';
import { setPermissions } from './store/slices/permissionSlice';
import { ALLOW_TOKEN_SET_MANUALLY, CMS_API_BASE_URL } from './services/apiEnv';
import { setLoading, setMaintenance } from './store/slices/maintenanceSlice';
import { openPlanUi } from './store/slices/planUiSlice';
import { openPaymentInProgressModal } from './store/slices/PaymentInProgressModalSlice';

const Middleware = () => {
    const { isAuthenticated } = useSelector(selectAuth)
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch()

    // List of public routes that should not be accessible to authenticated users
    const authRestrictedRoutes = ['/sign-in'];

    useEffect(() => {
        if (isAuthenticated && authRestrictedRoutes.includes(location.pathname)) {
            navigate('/'); // Redirect to home or dashboard
        }
    }, [isAuthenticated, location.pathname, navigate]);
    useEffect(() => {

        // If Allow Then set token Manually 
        if (!ALLOW_TOKEN_SET_MANUALLY) {
            getList()
            isFirstTimeVisit()
            CheckMaintenance()
        }
    }, [])

    // fetch Permission Data 
    const getList = async () => {
        try {

            const res = await api.get(featureAccess)
            if (res.status == 200) {
                dispatch(setPermissions(res.data || []))
            }
        } catch (error: any) {
            if (error?.status == 402) {
                // dispatch(openPlanUi("plan"))
            }

        }
    }

    const fetchPendingPlanList = useCallback(async (module_name = "") => {
        try {

            const params = {
                module_name: module_name,
                status: "pending_approval"
            }

            const res = await CMSApi.get(getActivePlanList, params)
            // console.log("🚀 ~ Middleware ~ 0res:", )
            if (res.data.results.length) {
                dispatch(openPaymentInProgressModal())
            } else {
                dispatch(openPlanUi("plan"))
            }

        } catch (error) {

        }
    }, [])

    const fetchActivePlanList = useCallback(async (module_name = "") => {
        try {

            const params = {
                module_name: module_name,
                status: "active"
            }

            const res = await CMSApi.get(getActivePlanList, params)
            if (!res.data.results.length) {
                fetchPendingPlanList(module_name)
            }

        } catch (error) {

        }
    }, [])

    const isFirstTimeVisit = async () => {
        const res = await CMSApi.get(userCheckFirstTimeVisit)
        if (res.data.is_first_time) {
            dispatch(openPlanUi("plan"))
        } else {
            fetchActivePlanList("modality_module")
        }
    }

    const CheckMaintenance = async () => {
        try {
            dispatch(setLoading(true));

            const response = await fetch(`${CMS_API_BASE_URL}${maintenanceStatus}`);
            const data = await response.json();

            dispatch(setMaintenance(data));
        } catch (error) {
            console.error(error);
        } finally {
            dispatch(setLoading(false));
        }
    };

    return null; // This component doesn't render anything
}

export default Middleware