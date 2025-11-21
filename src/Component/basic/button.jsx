function BasicButton({ text, color, onclick, extra, extra1, textColor }) {
    return (
        <button onClick={onclick} className={` inline-flex ${color} text-white border-0 focus:outline-none rounded text-lg justify-center items-center`} >
            {extra1}
            <span className={`${textColor}`}>{text}</span>
            {extra}
        </button >
    );
};

export default BasicButton;