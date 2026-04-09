import React, { useEffect, type ReactNode } from 'react';
// import { FiX } from 'react-icons/fi';
import { IoClose } from "react-icons/io5";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  className?: string; // ✅ New prop to allow additional classes
  titleClassName?: string;
  isHiddenBtn?: boolean
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  title = 'Modal Title',
  className = '',
  titleClassName = '',
  isHiddenBtn = false
}) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isOpen) return null;

  return (

    <div
      className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-3sx"
      onClick={onClose}
    >
      <div
        className={`bg-white w-full max-w-2xl rounded-lg shadow-lg overflow-hidden mx-4 md:mx-0 ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="pt-0 pb-3 ps-4 pe-0 flex items-start justify-between gap-3">
          <h2 className={`text-black font-semibold m-0 text-lg sm:text-xl pt-2 leading-tight ${titleClassName}`}>{title}</h2>
          <button
            hidden={isHiddenBtn}
            onClick={onClose}
            type="button"
            aria-label="Close modal"
            className="bg-[rgb(240,243,252)] rounded-bl-md text-2xl cursor-pointer p-0 w-[34px] h-[34px] flex items-center justify-center"
          ><IoClose className='text-primary text-lg' /></button>
        </div>

        {/* Body */}
        {children}
      </div>
    </div>
  );
};

export default Modal;
