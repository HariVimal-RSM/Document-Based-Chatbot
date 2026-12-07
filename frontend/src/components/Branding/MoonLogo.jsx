import React from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import RotatingMoon3D from './RotatingMoon3D';

/**
 * Unique MoonLogo Component
 * Features the 3D rotating celestial moon with AI constellations and radiant halo,
 * paired with clean modern enterprise typography.
 */
const MoonLogo = ({
  size = 'md',
  showText = true,
  linkTo = '/',
  subtitle = null,
  isIntro = false
}) => {
  const navigate = useNavigate();

  const sizeMap = {
    xs: { diameter: 28, fontSize: '1.1rem' },
    sm: { diameter: 38, fontSize: '1.25rem' },
    md: { diameter: 48, fontSize: '1.45rem' },
    lg: { diameter: 64, fontSize: '1.85rem' },
    xl: { diameter: 92, fontSize: '2.4rem' },
    intro: { diameter: 160, fontSize: '3.4rem' }
  };

  const config = sizeMap[size] || sizeMap.md;

  const handleClick = (e) => {
    if (linkTo) {
      e.stopPropagation();
      navigate(linkTo);
    }
  };

  return (
    <Box
      onClick={handleClick}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size === 'intro' ? 2.5 : size === 'lg' ? 2 : 1.5,
        flexDirection: isIntro ? 'column' : 'row',
        cursor: linkTo ? 'pointer' : 'default',
        userSelect: 'none',
        position: 'relative',
        textDecoration: 'none',
        transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        '&:hover': {
          transform: linkTo ? 'scale(1.03)' : 'none'
        }
      }}
    >
      {/* 3D Rotating Moon Sphere */}
      <RotatingMoon3D
        size={config.diameter}
        speed={size === 'intro' ? 0.012 : 0.018}
        glow={true}
      />

      {/* Clean Brand Typography */}
      {showText && (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: isIntro ? 'center' : 'flex-start' }}>
          <Typography
            component="span"
            sx={{
              fontSize: config.fontSize,
              fontWeight: 900,
              letterSpacing: '-1px',
              fontFamily: '"Poppins", "Inter", sans-serif',
              lineHeight: 1.1,
              background: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 50%, #2563EB 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5
            }}
          >
            AeroRAG
          </Typography>

          {subtitle && (
            <Typography
              component="span"
              sx={{
                fontSize: isIntro ? '1rem' : '0.72rem',
                color: '#64748B',
                letterSpacing: '1px',
                fontWeight: 600,
                textTransform: 'uppercase',
                mt: 0.5
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
};

export default MoonLogo;
