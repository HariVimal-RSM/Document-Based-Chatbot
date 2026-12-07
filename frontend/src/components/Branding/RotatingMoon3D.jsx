import React, { useEffect, useRef } from 'react';
import { Box } from '@mui/material';

/**
 * RotatingMoon3D Component
 * Renders a true 3D-shaded celestial moon sphere that continuously rotates
 * with realistic spherical lighting, lunar craters, maria, and radiant halo.
 */
const RotatingMoon3D = ({
  size = 140,
  speed = 0.015,
  glow = true,
  onClick = null
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;
    const radius = size / 2;
    canvas.width = size;
    canvas.height = size;

    // Procedural lunar surface features (craters, seas, starlight AI nodes)
    const craters = [
      { lat: 0.2, lon: 0.3, r: 0.25, depth: 0.4 },
      { lat: -0.3, lon: -0.4, r: 0.3, depth: 0.35 },
      { lat: 0.5, lon: -0.6, r: 0.18, depth: 0.3 },
      { lat: -0.5, lon: 0.5, r: 0.22, depth: 0.38 },
      { lat: 0.1, lon: 1.1, r: 0.28, depth: 0.4 },
      { lat: -0.2, lon: 1.8, r: 0.32, depth: 0.36 },
      { lat: 0.6, lon: 2.2, r: 0.19, depth: 0.3 },
      { lat: -0.6, lon: -1.5, r: 0.24, depth: 0.35 },
      { lat: 0.35, lon: -2.2, r: 0.22, depth: 0.38 },
      { lat: -0.15, lon: 2.9, r: 0.26, depth: 0.35 },
      { lat: 0.45, lon: 3.6, r: 0.2, depth: 0.32 },
      { lat: -0.4, lon: -2.8, r: 0.25, depth: 0.35 }
    ];

    // AI Neural nodes & constellation lines on the moon surface
    const aiNodes = [
      { lat: 0.05, lon: 0.0 },
      { lat: 0.3, lon: 0.5 },
      { lat: -0.2, lon: 0.7 },
      { lat: 0.1, lon: 1.2 },
      { lat: -0.35, lon: 1.9 },
      { lat: 0.25, lon: 2.4 },
      { lat: -0.1, lon: -0.8 },
      { lat: 0.35, lon: -1.3 }
    ];

    let rotationAngle = 0;

    const render = () => {
      rotationAngle += speed;
      ctx.clearRect(0, 0, size, size);

      // 1. Draw Base Moon Sphere with Radial Spherical Gradient
      ctx.save();
      ctx.beginPath();
      ctx.arc(radius, radius, radius - 2, 0, Math.PI * 2);
      ctx.clip();

      // Spherical light source from top-left (35%, 35%)
      const lightX = radius * 0.7;
      const lightY = radius * 0.7;
      const sphereGrad = ctx.createRadialGradient(
        lightX, lightY, radius * 0.1,
        radius, radius, radius
      );
      sphereGrad.addColorStop(0, '#FFFFFF');
      sphereGrad.addColorStop(0.35, '#F1F5F9');
      sphereGrad.addColorStop(0.7, '#CBD5E1');
      sphereGrad.addColorStop(0.95, '#64748B');
      sphereGrad.addColorStop(1, '#334155');

      ctx.fillStyle = sphereGrad;
      ctx.fillRect(0, 0, size, size);

      // 2. Draw 3D Projected Rotating Craters
      craters.forEach((c) => {
        // Current longitude after rotation
        const currentLon = (c.lon + rotationAngle) % (Math.PI * 2);
        // Normalize to [-PI, PI]
        const normLon = ((currentLon + Math.PI * 3) % (Math.PI * 2)) - Math.PI;

        // Only draw if visible on front hemisphere (-PI/2 to PI/2)
        if (normLon > -Math.PI / 2 && normLon < Math.PI / 2) {
          // Spherical orthographic projection
          const cosLat = Math.cos(c.lat);
          const sinLat = Math.sin(c.lat);
          const sinLon = Math.sin(normLon);
          const cosLon = Math.cos(normLon);

          const projX = radius + (radius - 3) * cosLat * sinLon;
          const projY = radius - (radius - 3) * sinLat;
          const projR = c.r * radius * cosLon;

          if (projR > 0.5) {
            // Crater inner shadow and rim highlight
            ctx.beginPath();
            ctx.ellipse(projX, projY, Math.abs(projR), Math.abs(c.r * radius), 0, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(100, 116, 139, ${c.depth * cosLon * 0.7})`;
            ctx.fill();

            // Rim highlight
            ctx.beginPath();
            ctx.ellipse(projX - 1, projY - 1, Math.abs(projR * 0.8), Math.abs(c.r * radius * 0.8), 0, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${0.4 * cosLon})`;
            ctx.fill();
          }
        }
      });

      // 3. Draw Unique AI Neural Constellation on the Moon Surface
      const projectedNodes = [];
      aiNodes.forEach((node) => {
        const currentLon = (node.lon + rotationAngle) % (Math.PI * 2);
        const normLon = ((currentLon + Math.PI * 3) % (Math.PI * 2)) - Math.PI;

        if (normLon > -Math.PI / 2 && normLon < Math.PI / 2) {
          const cosLat = Math.cos(node.lat);
          const sinLat = Math.sin(node.lat);
          const sinLon = Math.sin(normLon);
          const cosLon = Math.cos(normLon);

          const px = radius + (radius - 4) * cosLat * sinLon;
          const py = radius - (radius - 4) * sinLat;
          projectedNodes.push({ x: px, y: py, alpha: cosLon });
        } else {
          projectedNodes.push(null);
        }
      });

      // Connect adjacent visible nodes with glowing cyan/starlight lines
      ctx.lineWidth = 1;
      for (let i = 0; i < projectedNodes.length; i++) {
        const n1 = projectedNodes[i];
        if (!n1) continue;
        const nextIdx = (i + 1) % projectedNodes.length;
        const n2 = projectedNodes[nextIdx];
        if (n2) {
          ctx.beginPath();
          ctx.moveTo(n1.x, n1.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${Math.min(n1.alpha, n2.alpha) * 0.6})`;
          ctx.stroke();
        }

        // Draw node star dot
        ctx.beginPath();
        ctx.arc(n1.x, n1.y, Math.max(1.5, radius * 0.035), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${n1.alpha * 0.95})`;
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 4. Crescent Edge Shadow (Day/Night terminator for 3D realism)
      const shadowGrad = ctx.createRadialGradient(
        radius * 1.5, radius * 1.5, radius * 0.2,
        radius, radius, radius
      );
      shadowGrad.addColorStop(0, 'rgba(15, 23, 42, 0.6)');
      shadowGrad.addColorStop(0.6, 'rgba(15, 23, 42, 0.3)');
      shadowGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.fillRect(0, 0, size, size);

      ctx.restore();

      // 5. Outer Spherical Rim Shine
      ctx.beginPath();
      ctx.arc(radius, radius, radius - 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [size, speed]);

  return (
    <Box
      onClick={onClick}
      sx={{
        position: 'relative',
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none'
      }}
    >
      {/* Outer Radiant Lunar Atmosphere Halo */}
      {glow && (
        <Box
          sx={{
            position: 'absolute',
            inset: -size * 0.22,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.7) 0%, rgba(186, 230, 253, 0.45) 35%, rgba(96, 165, 250, 0.2) 65%, transparent 85%)',
            filter: 'blur(16px)',
            animation: 'moonAuraBreath 4s ease-in-out infinite alternate',
            pointerEvents: 'none'
          }}
        />
      )}

      {/* 3D Inclined Starlight Orbit Ring */}
      <Box
        sx={{
          position: 'absolute',
          width: size * 1.42,
          height: size * 0.65,
          borderRadius: '50%',
          border: '1.5px solid rgba(186, 230, 253, 0.75)',
          transform: 'rotate(-26deg)',
          boxShadow: '0 0 16px rgba(56, 189, 248, 0.5), inset 0 0 10px rgba(255, 255, 255, 0.4)',
          pointerEvents: 'none',
          animation: 'orbitGleam 6s linear infinite'
        }}
      />

      {/* The 3D Rotating Canvas Moon */}
      <canvas
        ref={canvasRef}
        style={{
          borderRadius: '50%',
          boxShadow: glow
            ? `
              0 0 ${size * 0.25}px rgba(255, 255, 255, 0.95),
              0 0 ${size * 0.5}px rgba(186, 230, 253, 0.75),
              0 0 ${size * 0.8}px rgba(96, 165, 250, 0.45)
            `
            : 'none',
          display: 'block'
        }}
      />
    </Box>
  );
};

export default RotatingMoon3D;
