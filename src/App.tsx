import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './feature/home/Home';
import DeepSearchResult from './feature/deep-search-result/DeepSearchResult';
import MainLayout from './component/layouts/MainLayout';
import { ToastContainer } from 'react-toastify';
import Middleware from './Middleware';
import { useSelector } from 'react-redux';
import { BASE_URL } from './services/apiEnv';
import Preloader from './component/Common/preloader/Preloader';
import TokenForm from './feature/TokenForm';
import PricingModal from './component/Common/modals/PricingModal/PricingModal';
import type { RootState } from './store/store';
import Maintenance from './feature/maintenance/Maintenance';
import MaintenancePopup from './feature/maintenance/pop/MaintenancePopup';
import PaymentInProgressModal from './component/Common/modals/PaymentInProgressModal';
import InsufficientCreditModal from './component/Common/modals/InsufficientCreditModal';

const App = () => {
    const { visitorId } = useSelector((state: RootState) => state.fingerprint);
    const { isOpen } = useSelector((state: RootState) => state.planUi);
    const { enabled, loading, start_at, end_at, modules } = useSelector((state: RootState) => state.maintenance);

    // OR if you have single module:
    const currentModule = "modality_module";

    const shouldShowMaintenance = () => {
        if (!enabled) return false;

        const isModuleAffected = modules.includes(currentModule)

        if (!isModuleAffected) return false;

        const now = new Date();

        // Start time check
        if (start_at) {
            const startDate = new Date(start_at);
            if (now < startDate) {
                return false;
            }
        }

        // End time check
        if (end_at) {
            const endDate = new Date(end_at);
            if (now > endDate) {
                return false;
            }
        }

        return true;
    };

    // Loader
    if (visitorId === "" && loading) {
        return <Preloader />;
    }

    // Maintenance
    if (shouldShowMaintenance()) {
        return <Maintenance />;
    }

    return (
        <>

            <MaintenancePopup />
            <PaymentInProgressModal />
            <InsufficientCreditModal />

            <ToastContainer />
            <BrowserRouter basename={BASE_URL}>
                <Middleware />
                <Routes>

                    {/* Landing page layout with LandingNav header and Home body */}
                    <Route path="/" element={<MainLayout />}>
                        <Route index element={<Home />} />
                    </Route>
                    <Route path="chat/:sessionUUID" element={<DeepSearchResult />} />
                    <Route path="add-token" element={<TokenForm />} />

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                <PricingModal isOpen={isOpen} />
            </BrowserRouter>
        </>
    );
};

export default App;
