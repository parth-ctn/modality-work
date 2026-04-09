const CardShimmer = ({ index }: any) => {
    return (
        <div
            key={index}
            className={`h-40 rounded-md animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-400`}
        ></div>
    )
}

export default CardShimmer