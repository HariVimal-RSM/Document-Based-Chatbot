import React, { useEffect, useRef } from 'react';

/**
 * GlobalAtmosphere Component
 * Renders an ethereal, ultra-smooth snowfall and light drizzle falling from top to bottom
 * across all pages of the application, complemented by soft ambient starlight sparkles.
 * Non-intrusive: pointerEvents: none, zero impact on clicks, forms, or navigation.
 */
const GlobalAtmosphere = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    };
    window.addEventListener('resize', handleResize);

    // Particle Collections
    let snowflakes = [];
    let drizzles = [];
    let sparkles = [];

    const initParticles = () => {
      // 1. Snowflakes (delicate glowing snow drifting down with gentle sway)
      const snowCount = Math.min(95, Math.max(35, Math.floor((width * height) / 14000)));
      snowflakes = [];
      for (let i = 0; i < snowCount; i++) {
        snowflakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 2.4 + 0.8, // 0.8px to 3.2px
          vy: Math.random() * 1.2 + 0.6,    // downward speed
          vx: (Math.random() - 0.5) * 0.4,
          swayAngle: Math.random() * Math.PI * 2,
          swaySpeed: Math.random() * 0.02 + 0.008,
          swayAmplitude: Math.random() * 1.2 + 0.4,
          opacity: Math.random() * 0.6 + 0.3,
          glow: Math.random() > 0.65 // larger flakes have soft glow
        });
      }

      // 2. Drizzle (fine, luminous rain streaks falling top to bottom)
      const drizzleCount = Math.min(65, Math.max(25, Math.floor((width * height) / 22000)));
      drizzles = [];
      for (let i = 0; i < drizzleCount; i++) {
        drizzles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          length: Math.random() * 18 + 10,  // 10px to 28px long
          vy: Math.random() * 6 + 6,        // 6px to 12px per frame
          wind: Math.random() * 0.8 + 0.2,  // gentle slant
          opacity: Math.random() * 0.35 + 0.15,
          width: Math.random() * 0.7 + 0.6
        });
      }

      // 3. Starlight Sparkles (occasional celestial twinkles)
      const sparkleCount = Math.min(35, Math.max(15, Math.floor((width * height) / 38000)));
      sparkles = [];
      for (let i = 0; i < sparkleCount; i++) {
        sparkles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.5 + 0.5,
          phase: Math.random() * Math.PI * 2,
          pulseSpeed: Math.random() * 0.03 + 0.015,
          baseAlpha: Math.random() * 0.4 + 0.2
        });
      }
    };

    initParticles();

    // Render loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // A. Render Sparkles / Twinkling Stars
      for (let i = 0; i < sparkles.length; i++) {
        const sp = sparkles[i];
        sp.phase += sp.pulseSpeed;
        const currentAlpha = sp.baseAlpha + Math.sin(sp.phase) * 0.25;
        if (currentAlpha > 0.05) {
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 242, 254, ${Math.min(1, currentAlpha)})`;
          ctx.fill();
        }
      }

      // B. Render Drizzle (Streaks falling top to bottom)
      for (let i = 0; i < drizzles.length; i++) {
        const d = drizzles[i];
        d.y += d.vy;
        d.x += d.wind;

        // Reset when passing bottom or edge
        if (d.y > height + d.length) {
          d.y = -d.length - Math.random() * 20;
          d.x = Math.random() * (width + 100) - 50;
        }
        if (d.x > width + 50) {
          d.x = -20;
        }

        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.wind * (d.length / d.vy), d.y + d.length);
        ctx.strokeStyle = `rgba(186, 230, 253, ${d.opacity})`;
        ctx.lineWidth = d.width;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // C. Render Snowflakes (Drifting and swaying gently)
      for (let i = 0; i < snowflakes.length; i++) {
        const s = snowflakes[i];
        s.swayAngle += s.swaySpeed;
        s.y += s.vy;
        s.x += Math.sin(s.swayAngle) * s.swayAmplitude + s.vx;

        // Reset snowflake when it moves off bottom
        if (s.y > height + 10) {
          s.y = -10;
          s.x = Math.random() * width;
        }
        if (s.x < -10) s.x = width + 10;
        if (s.x > width + 10) s.x = -10;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);

        if (s.glow) {
          const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 2.2);
          grad.addColorStop(0, `rgba(255, 255, 255, ${s.opacity})`);
          grad.addColorStop(0.5, `rgba(147, 197, 253, ${s.opacity * 0.7})`);
          grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
          ctx.fillStyle = grad;
          ctx.arc(s.x, s.y, s.radius * 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(147, 197, 253, ${s.opacity * 0.85})`;
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 1250,
      }}
    />
  );
};

export default GlobalAtmosphere;
