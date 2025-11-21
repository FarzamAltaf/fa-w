function Problem({ icon, text }) {
    return (
        <>
            <div className="p-2 sm:w-1/2 w-full">
                <div className="bg-gray-100 rounded flex p-4 h-full items-center">
                    <span className="text-customBlue w-6 h-6 flex-shrink-0 mr-4">
                        {icon}
                    </span>
                    <span className="title-font font-medium">
                        {text}
                    </span>
                </div>
            </div>
        </>
    );
}

export default Problem;