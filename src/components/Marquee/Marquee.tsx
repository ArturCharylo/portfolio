'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ProjectCard } from '../ProjectCard/ProjectCard';
import styles from './Marquee.module.css';

gsap.registerPlugin(useGSAP);

const PROJECTS = [
  { id: 1, title: "Cryptono", description: "Password manager in an extension", video: "/cryptono.webm", url: "https://github.com/ArturCharylo/Cryptono" },
  { id: 2, title: "Financial advisor", description: "Website for financial advisor", video: "/advisor.webm", url: "https://szymondoradca.pl" },
  { id: 3, title: "Github", description: "My github overview", video: "/github.webm", url: "https://github.com/ArturCharylo" },
  { id: 4, title: "PyScripts", description: "Python CLI app running multiple scripts", video: "/pyscripts.webm", url: "https://github.com/ArturCharylo/Python_projects" },
];

// Moved outside component — stable reference, never recreated
const RENDER_PROJECTS = [...PROJECTS, ...PROJECTS];
const RAD_TO_DEG = 180 / Math.PI;

export const Marquee = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!trackRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const track = trackRef.current;
    const cylinderRadius = 1000;
    const videos = Array.from(container.querySelectorAll('video'));

    let cardCache: { el: HTMLElement; centerOffset: number }[] = [];
    let trackWidth = 0;
    let windowCenterX = window.innerWidth / 2;

    const updateCache = () => {
      const cards = gsap.utils.toArray('.js-card', container) as HTMLElement[];
      cardCache = cards.map((card) => ({
        el: card,
        centerOffset: card.offsetLeft + card.offsetWidth / 2,
      }));
      trackWidth = track.scrollWidth;
      windowCenterX = window.innerWidth / 2;
    };
    updateCache(); // initial

    const tl = gsap.to(track, {
      xPercent: -50,
      duration: 60,
      ease: "none",
      repeat: -1,
    });

    const update3D = () => {
      const progress = tl.progress();
      const trackX = -(progress * trackWidth * 0.5);

      for (let i = 0; i < cardCache.length; i++) {
        const { el, centerOffset } = cardCache[i];
        const cardCenterX = trackX + centerOffset;
        const distance = cardCenterX - windowCenterX;
        const theta = distance / cylinderRadius;
        const targetX = cylinderRadius * Math.sin(theta);
        const xOffset = targetX - distance;
        const targetZ = cylinderRadius * (1 - Math.cos(theta));

        el.style.transform = `translate3d(${xOffset}px, 0px, ${targetZ}px) rotateY(${-theta * RAD_TO_DEG}deg)`;
      }
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isVisible = true;
    let isHovered = false;
    let tickerActive = false;

    const syncTicker = () => {
      const shouldRun = isVisible && !isHovered && !prefersReducedMotion;
      if (shouldRun) {
        tl.play();
        if (!tickerActive) {
          gsap.ticker.add(update3D);
          tickerActive = true;
        }
      } else {
        tl.pause();
        if (tickerActive) {
          gsap.ticker.remove(update3D);
          tickerActive = false;
        }
      }
    };

    const hoverIn = () => {
      isHovered = true;
      syncTicker();
    };
    const hoverOut = () => {
      isHovered = false;
      syncTicker();
    };
    track.addEventListener('mouseenter', hoverIn);
    track.addEventListener('mouseleave', hoverOut);

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        updateCache();
        // Force an immediate update to avoid a jump
        update3D();
      }, 100);
    };
    window.addEventListener('resize', handleResize);

    update3D();
    syncTicker();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const nowVisible = entry.isIntersecting;
          if (nowVisible === isVisible) return;
          isVisible = nowVisible;

          syncTicker();
          videos.forEach((video) => {
            if (isVisible) {
              video.play().catch(() => {});
            } else {
              video.pause();
            }
          });
        });
      },
      { threshold: 0.1 } // trigger when at least 10% visible
    );
    observer.observe(container);

    return () => {
      track.removeEventListener('mouseenter', hoverIn);
      track.removeEventListener('mouseleave', hoverOut);
      if (tickerActive) gsap.ticker.remove(update3D);
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, { scope: containerRef });

  return (
    <div className={styles.marqueeContainer} ref={containerRef}>
      <div className={styles.track} ref={trackRef}>
        {RENDER_PROJECTS.map((project, index) => (
          <ProjectCard
            key={`${project.id}-${index}`}
            title={project.title}
            description={project.description}
            videoSrc={project.video}
            url={project.url}
          />
        ))}
      </div>
    </div>
  );
};