import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className={`text-center flex items-center  flex-col sm:flex-row gap-3 justify-center`}>
            <div>
                <span className='text-center text-xs sm:text-[13px] text-white font-medium'>© {new Date().getFullYear()} Modality. All rights reserved.</span>
            </div>
        </footer>
    );
};

export default Footer;


