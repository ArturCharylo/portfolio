'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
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

const CARD_GAP = 1;
const DESKTOP_CARD_WIDTH = 400;
const MOBILE_CARD_WIDTH = 250;
const MOBILE_BREAKPOINT = 768;

// Concave cylinder parameters matched to perspective: 1200px in Marquee.module.css
const CYLINDER_RADIUS = 1200;
// Cap arc distance so |rotationY| stays <= ~62deg and targetZ stays < 640px (well below 1200px camera plane)
const MAX_ARC_DISTANCE = 1300;
const BASE_SPEED_PX_PER_SEC = 27;
const HOVER_DAMPING = 7;
const VELOCITY_EPSILON = 0.002;
const RAD_TO_DEG = 180 / Math.PI;

function getCardMetrics(viewportWidth: number) {
  const cardWidth = viewportWidth <= MOBILE_BREAKPOINT ? MOBILE_CARD_WIDTH : DESKTOP_CARD_WIDTH;
  return { cardWidth, cardStep: cardWidth + CARD_GAP };
}

function computeCopies(viewportWidth: number, projectCount: number) {
  if (projectCount === 0) return 1;
  const { cardWidth, cardStep } = getCardMetrics(viewportWidth);
  const singleSetSpan = projectCount * cardStep;
  // Keep ring wider than viewport + 2 full cards so wrap-around always occurs off-screen
  const requiredSpan = viewportWidth + cardWidth * 2;
  return Math.max(1, Math.ceil(requiredSpan / singleSetSpan));
}

// SSR-safe default sized for standard desktop; drops to 1 automatically as PROJECTS grows
const DEFAULT_COPIES = computeCopies(1920, PROJECTS.length);

export const Marquee = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollOffsetRef = useRef(0);
  const [copies, setCopies] = useState(DEFAULT_COPIES);

  // Adjust copy count on mount and resize so wrap seam always stays off-screen
  useEffect(() => {
    const syncCopies = () => {
      const next = computeCopies(window.innerWidth, PROJECTS.length);
      setCopies((prev) => (prev === next ? prev : next));
    };

    const rafId = requestAnimationFrame(syncCopies);
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(syncCopies, 120);
    };

    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(rafId);
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const renderedProjects = useMemo(() => {
    const items: typeof PROJECTS = [];
    for (let c = 0; c < copies; c++) {
      items.push(...PROJECTS);
    }
    return items;
  }, [copies]);

  useGSAP(() => {
    if (!trackRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const track = trackRef.current;
    const cards = (gsap.utils.toArray('.js-card', container) as HTMLElement[]).map((el) => ({
      el,
      video: el.querySelector('video'),
      isCardVisible: false,
      isPlaying: false,
    }));

    if (cards.length === 0) return;

    let cardWidth = DESKTOP_CARD_WIDTH;
    let cardStep = DESKTOP_CARD_WIDTH + CARD_GAP;
    let totalSpan = cards.length * cardStep;
    let halfSpan = totalSpan / 2;
    let visibleLimit = MAX_ARC_DISTANCE;

    const updateLayoutMetrics = () => {
      const viewportWidth = window.innerWidth;
      // Measure un-transformed layout width (offsetWidth ignores CSS transforms)
      const measuredWidth = cards[0]?.el.offsetWidth || getCardMetrics(viewportWidth).cardWidth;
      cardWidth = measuredWidth;
      cardStep = cardWidth + CARD_GAP;
      totalSpan = cards.length * cardStep;
      halfSpan = totalSpan / 2;
      visibleLimit = Math.min(MAX_ARC_DISTANCE, viewportWidth / 2 + cardWidth);
      scrollOffsetRef.current = ((scrollOffsetRef.current % totalSpan) + totalSpan) % totalSpan;
    };
    updateLayoutMetrics();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isMarqueeInView = true;
    let velocity = prefersReducedMotion ? 0 : 1;
    let targetVelocity = prefersReducedMotion ? 0 : 1;
    let tickerActive = false;

    const pauseAllVideos = () => {
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        if (card.video && card.isPlaying) {
          card.video.pause();
          card.isPlaying = false;
        }
      }
    };

    const renderCards = () => {
      const offset = scrollOffsetRef.current;

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        // Wrap each card continuously into [-halfSpan, +halfSpan] around viewport center
        const rawPos = ((i * cardStep - offset) % totalSpan + totalSpan) % totalSpan;
        const distance = rawPos > halfSpan ? rawPos - totalSpan : rawPos;
        const shouldBeVisible = Math.abs(distance) <= visibleLimit;

        if (shouldBeVisible) {
          const theta = distance / CYLINDER_RADIUS;
          const targetX = CYLINDER_RADIUS * Math.sin(theta);
          const targetZ = CYLINDER_RADIUS * (1 - Math.cos(theta));

          card.el.style.transform = `translate3d(${targetX}px, 0px, ${targetZ}px) rotateY(${-theta * RAD_TO_DEG}deg)`;

          if (!card.isCardVisible) {
            card.el.style.visibility = 'visible';
            card.isCardVisible = true;
          }

          if (isMarqueeInView && !prefersReducedMotion && card.video && !card.isPlaying) {
            card.video.play().catch(() => {});
            card.isPlaying = true;
          }
        } else {
          if (card.isCardVisible) {
            card.el.style.visibility = 'hidden';
            card.isCardVisible = false;
          }

          if (card.video && card.isPlaying) {
            card.video.pause();
            card.isPlaying = false;
          }
        }
      }
    };

    const stopTicker = () => {
      if (tickerActive) {
        gsap.ticker.remove(tick);
        tickerActive = false;
      }
    };

    function tick(_time: number, deltaTime: number) {
      // Clamp frame delta so returning from a background tab never causes a jump
      const dtSec = Math.min(deltaTime, 100) / 1000;
      const damping = 1 - Math.exp(-HOVER_DAMPING * dtSec);
      velocity += (targetVelocity - velocity) * damping;

      if (targetVelocity === 0 && velocity < VELOCITY_EPSILON) {
        velocity = 0;
        stopTicker();
        return;
      }

      if (targetVelocity === 1 && 1 - velocity < VELOCITY_EPSILON) {
        velocity = 1;
      }

      scrollOffsetRef.current = (scrollOffsetRef.current + BASE_SPEED_PX_PER_SEC * velocity * dtSec) % totalSpan;
      renderCards();
    }

    const startTicker = () => {
      if (!tickerActive && isMarqueeInView && !prefersReducedMotion) {
        gsap.ticker.add(tick);
        tickerActive = true;
      }
    };

    const hoverIn = () => {
      targetVelocity = 0;
    };

    const hoverOut = () => {
      if (prefersReducedMotion) return;
      targetVelocity = 1;
      startTicker();
    };

    track.addEventListener('mouseenter', hoverIn);
    track.addEventListener('mouseleave', hoverOut);

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        updateLayoutMetrics();
        renderCards();
      }, 100);
    };
    window.addEventListener('resize', handleResize);

    // Initialize visibility/positions before starting playback
    for (let i = 0; i < cards.length; i++) {
      cards[i].el.style.visibility = 'hidden';
    }
    renderCards();
    if (targetVelocity > 0) {
      startTicker();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const nowVisible = entry.isIntersecting;
          if (nowVisible === isMarqueeInView) return;
          isMarqueeInView = nowVisible;

          if (isMarqueeInView) {
            renderCards();
            if (targetVelocity > 0 || velocity > 0) {
              startTicker();
            }
          } else {
            stopTicker();
            pauseAllVideos();
          }
        });
      },
      { threshold: 0.1 } // trigger when at least 10% visible
    );
    observer.observe(container);

    return () => {
      track.removeEventListener('mouseenter', hoverIn);
      track.removeEventListener('mouseleave', hoverOut);
      stopTicker();
      pauseAllVideos();
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, { scope: containerRef, dependencies: [copies] });

  return (
    <div className={styles.marqueeContainer} ref={containerRef}>
      <div className={styles.track} ref={trackRef}>
        {renderedProjects.map((project, index) => (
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