import { useLocation, useParams } from 'react-router-dom'
import HeaderSearch from './headerSearch/HeaderSearch'
import Result from './result/Result'
import { SidebarProvider } from '../../context/SidebarContext'
import { useDispatch, useSelector } from 'react-redux'
import React, { useEffect, } from 'react'
import { selectChatSession, setChatSession } from '../../store/slices/chatSessionSlice'
import SidebarLeft from '../../component/sidebarLeft/SidebarLeft'
import { selectFingerprint } from '../../store/selectors/selectFingerprint'
import { useLatestCredits } from '../../hooks/useLatestCredits'

const DeepSearchResult = () => {

    const { sessionUUID } = useParams();
    const { visitorId } = useSelector(selectFingerprint);
    const { chatSessionUUID } = useSelector(selectChatSession)
    const getLatestCredit = useLatestCredits();

    const dispatch = useDispatch();
    const location = useLocation();


    // page Refresh set data 
    useEffect(() => {
        if (sessionUUID && chatSessionUUID == null) {
            const queryParams = new URLSearchParams(location.search);
            const title = queryParams.get("title");
            dispatch(setChatSession({ chatSessionUUID: sessionUUID, title: title ?? undefined }));
        }
    }, [sessionUUID])

    // fetch lates Credit
    useEffect(() => {
        if (visitorId) {
            getLatestCredit(visitorId);
        }
    }, [getLatestCredit, visitorId]);

    return (

        <SidebarProvider>
            <div className="bg-white flex">
                <SidebarLeft />
                <div className="w-full scrollbar-custom">
                    <HeaderSearch />
                    <Result />
                </div>
            </div>
        </SidebarProvider>

    )
}
export default React.memo(DeepSearchResult);