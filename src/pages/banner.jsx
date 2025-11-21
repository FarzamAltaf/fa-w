import { easeInOut, motion } from 'framer-motion';
import "../App.css";


const Banner = ({ Line1, Line2, Line3, Line4 }) => {
    return (
        <section className="grid my-3 place-content-start gap-2 px-8">
            <FlipLink href="#">{Line1}</FlipLink>
            <FlipLink href="#">{Line2}</FlipLink>
            <FlipLink href="#">{Line3}</FlipLink>
            <FlipLink href="#">{Line4}</FlipLink>
        </section>
    );
}

export default Banner;

const DURATION = 4.0;
const STAGGER = 0.23;

const FlipLink = ({ children, href }) => {
    const text = typeof children === 'string' ? children : '';

    return (
        <motion.h1
            initial="initial"
            animate="animate"
            href={href}
            className="relative block overflow-hidden whitespace-nowrap text-start text-4xl font-black uppercase 
            sm:text-9xl md:text-7xl lg:text-7xl mb-2 hover:text-white"
            style={{
                lineHeight: 0.85,
            }}
        >
            <div>
                {text.split("").map((l, i) => {
                    // Check for space and return a span with a non-breaking space
                    return (
                        <motion.span
                            variants={{
                                initial: {
                                    y: 0,
                                },
                                animate: {
                                    y: "-100%",
                                }
                            }}
                            transition={{
                                duration: DURATION,
                                ease: easeInOut,
                                delay: STAGGER * i,
                                repeat: Infinity,
                                repeatType: "mirror",
                            }}
                            className='inline-block text-white'
                            key={i}
                        >
                            {l === ' ' ? '\u00A0' : l} {/* Use non-breaking space for visual spacing */}
                        </motion.span>
                    );
                })}
            </div>
            <div className="absolute inset-0">
                {text.split("").map((l, i) => (
                    <motion.span
                        variants={{
                            initial: {
                                y: "100%",
                            },
                            animate: {
                                y: 0,
                            }
                        }}
                        transition={{
                            duration: DURATION,
                            ease: easeInOut,
                            delay: STAGGER * i,
                            repeat: Infinity,
                            repeatType: "mirror",
                        }}
                        className='myBanner inline-block'
                        style={{
                            lineHeight: 0.80,
                            color: 'black', // Inline style example
                            textStroke: '0.25px white' // Example of another inline style
                        }}
                        key={i}
                    >
                        {l === ' ' ? '\u00A0' : l} {/* Use non-breaking space for visual spacing */}
                    </motion.span>
                ))}
            </div>
        </motion.h1>
    );
};
