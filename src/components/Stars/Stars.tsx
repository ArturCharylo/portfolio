"use client";

import { useState, useEffect, type CSSProperties } from "react";
import styles from "./Stars.module.css";

const starColors = ["var(--primary-rgb)", "var(--accent-cyan-rgb)", "var(--tertiary-rgb)", "var(--color-white-rgb)"];

type StarStyle = CSSProperties & {
    "--star-top": string;
    "--star-left": string;
    "--star-color": string;
    "--star-duration": string;
    "--star-delay": string;
};

function SingleStar() {
    const [config, setConfig] = useState({
        top: '0%',
        left: '0%',
        color: 'var(--color-white-rgb)',
        duration: '0s',
        delay: '0s',
        cycle: 0,
        isReady: false
    });

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const timer = setTimeout(() => {
            setConfig({
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                color: starColors[Math.floor(Math.random() * starColors.length)],
                duration: `${2 + Math.random() * 4}s`,
                delay: `${Math.random() * 8}s`,
                cycle: 1,
                isReady: true
            });
        }, 0);
        return () => clearTimeout(timer);
    }, []);

    const handleAnimationEnd = () => {
        setConfig(prev => ({
            ...prev,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            duration: `${2 + Math.random() * 4}s`,
            color: starColors[Math.floor(Math.random() * starColors.length)],
            delay: `${Math.random() * 3}s`,
            cycle: prev.cycle + 1
        }));
    };

    if (!config.isReady) return null;

    const starStyle: StarStyle = {
        "--star-top": config.top,
        "--star-left": config.left,
        "--star-color": config.color,
        "--star-duration": config.duration,
        "--star-delay": config.delay,
    };

    return (
        <div
            className={`${styles.star} ${config.cycle % 2 === 0 ? styles.twinkleA : styles.twinkleB}`}
            style={starStyle}
            onAnimationEnd={handleAnimationEnd}
        />
    );
}

export function GenerateStars() {
    const stars = Array.from({ length: 16 }).map((_, i) => i);

    return (
        <div className={styles.starsContainer}>
            {stars.map((id) => (
                <SingleStar key={id} />
            ))}
        </div>
    );
}