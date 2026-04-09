import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { selectCredits } from "../store/slices/creditsSlice";
import { openInsufficientCreditModal } from "../store/slices/insufficientCreditModalSlice";

// Adjust this interface to match your Redux state
interface Credits {
  modality_credits: number;
}

const useCheckCredits = () => {
  const { modality_credits } = useSelector(selectCredits) as Credits;
  const dispatch = useDispatch()

  const checkCredits = (): boolean => {

    if (modality_credits > 0) {
      return true;
    }

    dispatch(openInsufficientCreditModal())
    return false;
  };

  return { checkCredits };
};

export default useCheckCredits;
