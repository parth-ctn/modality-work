import { useSelector, useDispatch } from 'react-redux';
import Modal from '.'; // your common modal component
import { closeWarningModal } from '../../../store/slices/warningModalSlice';

const WarningModal = () => {
  const dispatch = useDispatch();
  const { isOpen, title, message,className } = useSelector((state: any) => state.warningModal);

  // Don't render modal if it's not open
  if (!isOpen) return null;

  return (
    <Modal
      title={title}
      isOpen={isOpen}
      onClose={() => dispatch(closeWarningModal())}
    >
      <div className={`text-gray-700 ${className}`}>{message}</div>
    </Modal>
  );
};

export default WarningModal;
