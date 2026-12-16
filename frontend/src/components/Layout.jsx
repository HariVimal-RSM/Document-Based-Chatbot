import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import CommandPalette from './CommandPalette';
import RotatingMoon3D from './Branding/RotatingMoon3D';
import { Box } from '@mui/material';

const Layout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <TopNav 
        handleDrawerToggle={handleDrawerToggle} 
        toggleCollapse={toggleCollapse} 
        collapsed={collapsed} 
      />
      <Sidebar 
        mobileOpen={mobileOpen} 
        handleDrawerToggle={handleDrawerToggle} 
        collapsed={collapsed} 
        toggleCollapse={toggleCollapse} 
      />
      <Box
        component="main"
        sx={{
          position: 'relative',
          flexGrow: 1,
          p: { xs: 2, sm: 4 },
          width: { md: `calc(100% - ${collapsed ? 80 : 260}px)` },
          transition: 'width 0.2s ease',
          mt: '64px',
          overflowX: 'hidden',
          backgroundImage: (theme) =>
            theme.palette.mode === 'light'
              ? 'radial-gradient(at 15% 10%, rgba(37, 99, 235, 0.05) 0px, transparent 50%), radial-gradient(at 85% 90%, rgba(79, 70, 229, 0.05) 0px, transparent 50%)'
              : 'radial-gradient(at 15% 10%, rgba(37, 99, 235, 0.14) 0px, transparent 50%), radial-gradient(at 85% 90%, rgba(79, 70, 229, 0.14) 0px, transparent 50%)',
        }}
      >
        <Box
          sx={{
            position: 'fixed',
            top: 84,
            right: 28,
            pointerEvents: 'none',
            zIndex: 0,
            opacity: (theme) => (theme.palette.mode === 'light' ? 0.08 : 0.18),
            filter: 'drop-shadow(0 0 24px rgba(96, 165, 250, 0.35))',
          }}
        >
          <RotatingMoon3D size={110} speed={0.01} glow={true} />
        </Box>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          style={{ minHeight: '100%' }}
        >
          <Outlet />
        </motion.div>
      </Box>
      <CommandPalette />
    </Box>
  );
};

export default Layout;
