const NotFound = ({icon: Icon, text}:any) => {
  return (
    <div className="mt-16 mb-10 flex flex-col justify-center items-center">
      {/* <Icon className="text-[#A6ABC8] w-15 h-15" /> */}
      <img src={Icon} alt="No step found" className="w-15 h-15" />
      <p className="text-center text-[#8C9191] text-sm font-normal mt-1 mb-0">{text}</p>
    </div>
  );
};

export default NotFound;