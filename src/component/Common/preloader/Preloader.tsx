import logo from "../../../assets/logos/modality-primary-logo.svg"
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { getDeviceFingerprint } from "../../../services/deviceFingerprint";
import { setFingerPrint } from "../../../store/slices/fingerprintSlice";
import LoaderAnimation from "../LoaderAnimation/LoaderAnimation";

const Preloader = () => {
    const dispatch = useDispatch();

    const fetchFingerprint = async () => {
        try {
            const { requestId, visitorId } = await getDeviceFingerprint();

            dispatch(setFingerPrint({
                requestId,
                visitorId
            }));

        } catch (error) {
            console.error("Error getting device fingerprint:", error);
        }
    };

    useEffect(() => {
        fetchFingerprint();
    }, []);

    return (
        <div className='flex items-center justify-center h-screen'>
            <div>
                <img src={logo} className='py-5' />
                <div className='flex items-center justify-center'>
                    <LoaderAnimation />
                </div>
            </div>
        </div>
    )
}

export default Preloader