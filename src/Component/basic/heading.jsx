import "../../App.css";

function Heading({ text, classes, size, span, span2, textTwo, textThree, br1, br2 }) {
    return (
        <h1 className={`pt-2 ${size} font-bold font-outfit ${classes}`}>
            {text}
            {br1}
            <span className="text-customBlue">{span}</span>
            {br2}
            {textThree}
            <span className="text-customBlue">{span2}</span>
            {textTwo}
        </h1>
    );
}


export default Heading;