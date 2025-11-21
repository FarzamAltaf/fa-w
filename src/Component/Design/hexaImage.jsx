import "../../App.css";

const HexagonImage = ({ src, alt }) => {
    return (
        <div className="hexagon">
            <div className="hexagon-img">
                <div className="image">
                    <img src={src} alt={alt} />
                </div>
            </div>
        </div>
    );
};

export default HexagonImage;