// import "../App.css";

function NotFHeading({ text, classes }) {
    return (
        <h1 className={`pt-2 text-3xl font-bold tracking-tight sm:text-5xl ${classes}`}>
            <span style={{
                background: "linear-gradient(135deg, #1e30f3 0%, #e21e80 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
            }}>
                {text}
            </span>
        </h1>
    );
}


export default NotFHeading;