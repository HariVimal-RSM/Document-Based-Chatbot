import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Box,
  Button,
  Card,
  Grid,
  Typography,
  Container,
  Stack,
  Chip
} from '@mui/material';
import {
  ArrowRight,
  MessageSquare,
  Search,
  Calendar,
  Cpu,
  FileText,
  Shield,
  Users,
  HardDrive,
  Activity,
  CheckCircle2
} from 'lucide-react';
import RotatingMoon3D from '../../components/Branding/RotatingMoon3D';
import MoonLogo from '../../components/Branding/MoonLogo';

const LandingPage = () => {
  const navigate = useNavigate();

  // Intro Splash screen: automatically redirects to landing page after 2.4s (no button)
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    // Automatically transition to the landing page after 2.4 seconds
    const timer = setTimeout(() => {
      setHasEntered(true);
    }, 2400);

    return () => clearTimeout(timer);
  }, []);

  const handleStart = () => {
    navigate('/login');
  };

  const featureCards = [
    {
      id: 'rag',
      icon: <MessageSquare size={22} color="#2563EB" />,
      bg: 'rgba(37, 99, 235, 0.1)',
      title: 'RAG Document Chat',
      desc: 'Converse directly with complex PDFs, reports, and manuals with strict citation backing.'
    },
    {
      id: 'semantic',
      icon: <Search size={22} color="#9333EA" />,
      bg: 'rgba(147, 51, 234, 0.1)',
      title: 'Semantic Vector Search',
      desc: 'Sub-second high-dimensional similarity search across documents powered by ChromaDB.'
    },
    {
      id: 'deadlines',
      icon: <Calendar size={22} color="#0891B2" />,
      bg: 'rgba(6, 182, 212, 0.1)',
      title: 'Deadline Extractor',
      desc: 'Automated OCR date and milestone extraction to isolate expiration dates and renewal obligations.'
    },
    {
      id: 'circuit',
      icon: <Cpu size={22} color="#059669" />,
      bg: 'rgba(16, 185, 129, 0.1)',
      title: 'Circuit & Blueprint Analysis',
      desc: 'Computer vision pipeline decoding engineering schematics, op-amp topologies, and wiring.'
    },
    {
      id: 'summary',
      icon: <FileText size={22} color="#7C3AED" />,
      bg: 'rgba(139, 92, 246, 0.1)',
      title: 'AI Document Summarizer',
      desc: 'Condense lengthy legal contracts and technical specs into crisp executive summaries.'
    },
    {
      id: 'security',
      icon: <Shield size={22} color="#E11D48" />,
      bg: 'rgba(244, 63, 94, 0.1)',
      title: 'Enterprise Governance',
      desc: 'Department-level boundary isolation, role-based controls, and security audit log trails.'
    }
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#F8FAFC',
        color: '#0F172A',
        position: 'relative',
        overflowX: 'hidden',
        fontFamily: '"Inter", "Poppins", sans-serif'
      }}
    >
      {/* =========================================================================
          1. SPLASH INTRO SCREEN (Before entering landing page)
             - Unique 3D Rotating Moon glowing in the dark night sky
             - NO BUTTON (automatic redirect after ~2.4s, or click anywhere to speed up)
          ========================================================================= */}
      <AnimatePresence>
        {!hasEntered && (
          <motion.div
            key="moon-intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.5, ease: 'easeInOut' } }}
            onClick={() => setHasEntered(true)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 3000,
              background: 'radial-gradient(circle at 50% 48%, #0f1d40 0%, #070d22 50%, #02040f 100%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
            >
              {/* Unique 3D Rotating Moon */}
              <RotatingMoon3D size={160} speed={0.015} glow={true} />

              <Typography
                variant="h2"
                sx={{
                  mt: 4,
                  fontWeight: 900,
                  fontSize: { xs: '2.5rem', sm: '3.4rem' },
                  letterSpacing: '-1.5px',
                  fontFamily: '"Poppins", sans-serif',
                  background: 'linear-gradient(135deg, #FFFFFF 0%, #F1F5F9 40%, #BAE6FD 80%, #60A5FA 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textAlign: 'center'
                }}
              >
                AeroRAG
              </Typography>

              <Typography
                sx={{
                  color: 'rgba(186, 230, 253, 0.85)',
                  fontSize: '0.95rem',
                  letterSpacing: '2px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  mt: 1,
                  textAlign: 'center'
                }}
              >
                Intelligent Document & Knowledge System
              </Typography>

              {/* Luminous Automatic Loading Pulse Bar (No button) */}
              <Box
                sx={{
                  width: '180px',
                  height: '3px',
                  borderRadius: '3px',
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                  mt: 4,
                  overflow: 'hidden',
                  position: 'relative'
                }}
              >
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
                  style={{
                    width: '50%',
                    height: '100%',
                    background: 'linear-gradient(90deg, transparent, #38BDF8, #FFFFFF, transparent)'
                  }}
                />
              </Box>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          2. LANDING PAGE UI
             - Clean, light, modern aesthetic matching the dashboard in screenshot
             - Crisp white cards with soft borders, blue accents, and icon badges
          ========================================================================= */}

      {/* Modern Clean Navbar */}
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          backdropFilter: 'blur(16px)',
          bgcolor: 'rgba(255, 255, 255, 0.85)',
          borderBottom: '1px solid #E2E8F0',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)'
        }}
      >
        <Container maxWidth="lg">
          <Box display="flex" justifyContent="space-between" alignItems="center" py={1.8}>
            {/* Unique 3D Moon Logo */}
            <MoonLogo size="sm" linkTo="/" />

            {/* Right Action Button */}
            <Button
              variant="contained"
              onClick={handleStart}
              sx={{
                bgcolor: '#2563EB',
                color: '#FFFFFF',
                borderRadius: '10px',
                px: 3,
                py: 0.9,
                fontWeight: 700,
                fontSize: '0.9rem',
                textTransform: 'none',
                boxShadow: '0 4px 14px rgba(37, 99, 235, 0.25)',
                '&:hover': {
                  bgcolor: '#1D4ED8',
                  boxShadow: '0 6px 18px rgba(37, 99, 235, 0.35)'
                }
              }}
            >
              Sign In
            </Button>
          </Box>
        </Container>
      </Box>

      {/* HERO SECTION */}
      <Container maxWidth="lg" sx={{ pt: { xs: 8, md: 12 }, pb: { xs: 8, md: 10 } }}>
        <Grid container spacing={6} alignItems="center">
          {/* Left Column: Title, Subtitle, and Clean CTAs */}
          <Grid item xs={12} md={7}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Category Eyebrow Badge */}
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  px: 1.75,
                  py: 0.5,
                  borderRadius: '9999px',
                  bgcolor: 'rgba(37, 99, 235, 0.08)',
                  border: '1px solid rgba(37, 99, 235, 0.2)',
                  color: '#2563EB',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  letterSpacing: '0.8px',
                  textTransform: 'uppercase',
                  mb: 2.5
                }}
              >
                ENTERPRISE KNOWLEDGE MANAGEMENT PLATFORM
              </Box>

              {/* Main Headline */}
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: '2.8rem', sm: '3.6rem', md: '4.2rem' },
                  fontWeight: 900,
                  color: '#0F172A',
                  letterSpacing: '-1.5px',
                  lineHeight: 1.1,
                  fontFamily: '"Poppins", sans-serif',
                  mb: 3
                }}
              >
                Unlock the Power of{' '}
                <Box
                  component="span"
                  sx={{
                    background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}
                >
                  Enterprise AI
                </Box>
              </Typography>

              {/* Clean Subtitle */}
              <Typography
                variant="body1"
                sx={{
                  fontSize: { xs: '1.05rem', md: '1.15rem' },
                  color: '#475569',
                  lineHeight: 1.6,
                  maxWidth: 540,
                  mb: 4.5
                }}
              >
                Seamlessly search, chat with, and analyze text passages, images, and circuit blueprints.
                AeroRAG indexes your enterprise records dynamically, keeping context secure and accessible.
              </Typography>

              {/* Action Buttons matching screenshot */}
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleStart}
                  sx={{
                    bgcolor: '#2563EB',
                    color: '#FFFFFF',
                    borderRadius: '12px',
                    px: 3.5,
                    py: 1.5,
                    fontWeight: 700,
                    fontSize: '1rem',
                    textTransform: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
                    '&:hover': {
                      bgcolor: '#1D4ED8',
                      boxShadow: '0 6px 20px rgba(37, 99, 235, 0.4)'
                    }
                  }}
                >
                  Go to Console
                  <ArrowRight size={18} />
                </Button>

                <Button
                  variant="outlined"
                  size="large"
                  component="a"
                  href="#features"
                  sx={{
                    bgcolor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    color: '#0F172A',
                    borderRadius: '12px',
                    px: 3.5,
                    py: 1.5,
                    fontWeight: 700,
                    fontSize: '1rem',
                    textTransform: 'none',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                    '&:hover': {
                      bgcolor: '#F8FAFC',
                      borderColor: '#CBD5E1'
                    }
                  }}
                >
                  Explore Features
                </Button>
              </Stack>
            </motion.div>
          </Grid>

          {/* Right Column: Clean White Dashboard Overview Showcase Card */}
          <Grid item xs={12} md={5}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <Card
                sx={{
                  bgcolor: '#FFFFFF',
                  borderRadius: '20px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.05), 0 4px 10px -2px rgba(0, 0, 0, 0.03)',
                  p: { xs: 3, sm: 3.5 }
                }}
              >
                {/* Header: System Overview with 3D Rotating Moon Emblem */}
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                  <Box>
                    <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748B', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                      LIVE ENGINE
                    </Typography>
                    <Typography sx={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>
                      System Overview
                    </Typography>
                  </Box>

                  <RotatingMoon3D size={48} speed={0.016} glow={true} />
                </Box>

                {/* Metric Badges Styled Exactly Like Screenshot 1 */}
                <Grid container spacing={2} mb={3}>
                  <Grid item xs={6}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: '14px',
                        border: '1px solid #F1F5F9',
                        bgcolor: '#F8FAFC',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5
                      }}
                    >
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          bgcolor: 'rgba(37, 99, 235, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Users size={20} color="#2563EB" />
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>
                          Total Users
                        </Typography>
                        <Typography sx={{ fontSize: '1.2rem', fontWeight: 800, color: '#0F172A' }}>
                          8
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>

                  <Grid item xs={6}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: '14px',
                        border: '1px solid #F1F5F9',
                        bgcolor: '#F8FAFC',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5
                      }}
                    >
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          bgcolor: 'rgba(6, 182, 212, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <FileText size={20} color="#0891B2" />
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>
                          Documents
                        </Typography>
                        <Typography sx={{ fontSize: '1.2rem', fontWeight: 800, color: '#0F172A' }}>
                          3
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>

                  <Grid item xs={6}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: '14px',
                        border: '1px solid #F1F5F9',
                        bgcolor: '#F8FAFC',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5
                      }}
                    >
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          bgcolor: 'rgba(16, 185, 129, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <HardDrive size={20} color="#059669" />
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>
                          Storage Size
                        </Typography>
                        <Typography sx={{ fontSize: '1rem', fontWeight: 800, color: '#0F172A' }}>
                          207.58 KB
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>

                  <Grid item xs={6}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: '14px',
                        border: '1px solid #F1F5F9',
                        bgcolor: '#F8FAFC',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5
                      }}
                    >
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          bgcolor: 'rgba(139, 92, 246, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Activity size={20} color="#7C3AED" />
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>
                          AI Inferences
                        </Typography>
                        <Typography sx={{ fontSize: '1.2rem', fontWeight: 800, color: '#0F172A' }}>
                          49
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>

                {/* Interactive Console Button */}
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={handleStart}
                  sx={{
                    borderRadius: '10px',
                    borderColor: '#E2E8F0',
                    color: '#2563EB',
                    fontWeight: 700,
                    textTransform: 'none',
                    py: 1.1,
                    '&:hover': {
                      borderColor: '#2563EB',
                      bgcolor: 'rgba(37, 99, 235, 0.04)'
                    }
                  }}
                >
                  Enter Workspace Console →
                </Button>
              </Card>
            </motion.div>
          </Grid>
        </Grid>
      </Container>

      {/* CORE CAPABILITIES SECTION (Clean White Cards) */}
      <Container id="features" maxWidth="lg" sx={{ py: 8 }}>
        <Box textAlign="center" mb={6}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 900,
              fontSize: { xs: '1.8rem', md: '2.5rem' },
              color: '#0F172A',
              letterSpacing: '-1px',
              fontFamily: '"Poppins", sans-serif',
              mb: 1.5
            }}
          >
            Core Capabilities
          </Typography>
          <Typography sx={{ color: '#64748B', fontSize: '1rem', maxWidth: 520, mx: 'auto' }}>
            Built for enterprise teams requiring contextual intelligence, accuracy, and department isolation.
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {featureCards.map((feat) => (
            <Grid item xs={12} sm={6} md={4} key={feat.id}>
              <Card
                sx={{
                  bgcolor: '#FFFFFF',
                  borderRadius: '18px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 4px 15px -2px rgba(0, 0, 0, 0.04)',
                  p: 3.5,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    boxShadow: '0 10px 25px -4px rgba(0, 0, 0, 0.08)',
                    borderColor: '#CBD5E1'
                  }
                }}
                onClick={handleStart}
              >
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '12px',
                    bgcolor: feat.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2.5
                  }}
                >
                  {feat.icon}
                </Box>
                <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, color: '#0F172A', mb: 1 }}>
                  {feat.title}
                </Typography>
                <Typography sx={{ color: '#64748B', fontSize: '0.9rem', lineHeight: 1.6, flexGrow: 1 }}>
                  {feat.desc}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* FOOTER */}
      <Box
        component="footer"
        sx={{
          py: 3.5,
          borderTop: '1px solid #E2E8F0',
          bgcolor: '#FFFFFF'
        }}
      >
        <Container maxWidth="lg">
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
            <MoonLogo size="sm" linkTo="/" />
            <Typography sx={{ color: '#94A3B8', fontSize: '0.85rem' }}>
              © 2026 AeroRAG Enterprise Platform.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
