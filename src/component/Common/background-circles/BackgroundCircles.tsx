import circle1 from "../../../assets/bg-img/bg-circle-1.png";
import circle2 from "../../../assets/bg-img/bg-circle-2.png";
import circle3 from "../../../assets/bg-img/bg-circle-3.png";
import circle4 from "../../../assets/bg-img/bg-circle-4.png";
import circle5 from "../../../assets/bg-img/bg-circle-5.png";

const BackgroundCircles = () => {
    return (
        <div className="absolute inset-0 hidden sm:flex items-center justify-center">
            <div className="relative w-[680px] md:w-[750px] aspect-square">
                <div className="relative w-[680px] md:w-[750px] aspect-square">
                    <img className="absolute inset-0 animate-[spin_60s_linear_infinite] opacity-30 select-none" src={circle1} alt="circle" />
                    <img className="absolute inset-0 animate-[spin_59s_linear_infinite_reverse] opacity-50 select-none" src={circle2} alt="circle" />
                    <img className="absolute inset-0 animate-[spin_58s_linear_infinite] opacity-40 select-none" src={circle3} alt="circle" />
                    <img className="absolute inset-0 animate-[spin_57s_linear_infinite_reverse] opacity-30 select-none" src={circle4} alt="circle" />
                    <img className="absolute inset-0 animate-[spin_56s_linear_infinite] opacity-20 select-none" src={circle5} alt="circle" />
                </div>
            </div>
        </div>
    )
}

export default BackgroundCircles