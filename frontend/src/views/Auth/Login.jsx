import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Stack,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  IconButton,
  Divider,
  Grid
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  PersonOutline,
  LockOutlined,
  EmailOutlined,
  BadgeOutlined,
  ArrowBack
} from '@mui/icons-material';
import {
  Users,
  FileText,
  HardDrive,
  Activity,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { toast } from 'react-toastify';
import MoonLogo from '../../components/Branding/MoonLogo';
import RotatingMoon3D from '../../components/Branding/RotatingMoon3D';

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" style={{ marginRight: 10 }}>
    <path fill="#4285F4" d="M17.64 9.2c0-.63-.06-1.25-.16-1.84H9v3.47h4.84c-.21 1.12-.84 2.07-1.79 2.7v2.24h2.9c1.7-1.57 2.69-3.88 2.69-6.57z" />
    <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.24c-.8.54-1.84.87-3.06.87-2.35 0-4.34-1.58-5.05-3.71H.92v2.32C2.4 16.02 5.48 18 9 18z" />
    <path fill="#FBBC05" d="M3.95 10.74c-.18-.54-.28-1.12-.28-1.74s.1-1.2.28-1.74V4.94H.92C.33 6.13 0 7.53 0 9s.33 2.87.92 4.06l3.03-2.32z" />
    <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.47.8 11.43 0 9 0 5.48 0 2.4 1.98.92 4.94l3.03 2.32C4.66 5.16 6.65 3.58 9 3.58z" />
  </svg>
);

const Login = () => {
  const { login, loginWithGoogle } = useContext(AuthContext);
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin@123');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleGoogleLoginCallback = async (response) => {
    setSubmitting(true);
    try {
      await loginWithGoogle(response.credential);
      toast.success('Successfully logged in with Google!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    /* global google */
    if (window.google && !isRegister) {
      google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '551245292613-is2tn639638iqvhpm7hggq3ku9111eh5.apps.googleusercontent.com',
        callback: handleGoogleLoginCallback
      });

      const btnContainer = document.getElementById('googleSignInBtn');
      if (btnContainer) {
        google.accounts.id.renderButton(
          btnContainer,
          { theme: 'outline', size: 'large', width: 340, text: 'continue_with' }
        );
      }
    }
  }, [isRegister]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isRegister) {
      if (!username || !password || !email || !fullName) {
        toast.error('Please fill in all fields.');
        return;
      }
      setSubmitting(true);
      try {
        await api.post('/api/auth/register', { username, password, email, fullName });
        toast.success('Registration successful! You can now log in.');
        setIsRegister(false);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Registration failed.');
      } finally {
        setSubmitting(false);
      }
    } else {
      if (!username || !password) {
        toast.error('Please enter both username and password.');
        return;
      }
      setSubmitting(true);
      try {
        await login(username, password);
        toast.success('Successfully authenticated!');
        navigate('/');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Login failed. Please verify credentials.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleGoogleClickDirect = () => {
    toast.info('Google SSO: Click the Google Sign-In button or enter credentials.');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#F8FAFC',
        position: 'relative',
        overflow: 'hidden',
        p: { xs: 2, sm: 4 },
        fontFamily: '"Inter", "Poppins", sans-serif'
      }}
    >
      {/* Top Left Navigation Back to Home */}
      <Button
        component={Link}
        to="/"
        startIcon={<ArrowBack />}
        sx={{
          position: 'absolute',
          top: { xs: 16, sm: 24 },
          left: { xs: 16, sm: 24 },
          color: '#475569',
          bgcolor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '10px',
          px: 2,
          py: 0.8,
          fontSize: '0.85rem',
          fontWeight: 700,
          textTransform: 'none',
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.03)',
          zIndex: 10,
          '&:hover': {
            bgcolor: '#F1F5F9',
            borderColor: '#CBD5E1',
            color: '#0F172A'
          }
        }}
      >
        Back to Home
      </Button>

      {/* Main Dual-Panel Enterprise Card Matching Dashboard Aesthetic */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{
          width: '100%',
          maxWidth: '1040px',
          zIndex: 2
        }}
      >
        <Card
          sx={{
            bgcolor: '#FFFFFF',
            borderRadius: '24px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 20px 45px -10px rgba(0, 0, 0, 0.06), 0 4px 15px -2px rgba(0, 0, 0, 0.03)',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            overflow: 'hidden'
          }}
        >
          {/* LEFT SIDE: Brand Showcase & Dashboard Metrics (Visible on md+) */}
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              flexDirection: 'column',
              justifyContent: 'space-between',
              width: '46%',
              p: 5,
              background: 'linear-gradient(135deg, #F0F4F8 0%, #E2E8F0 100%)',
              borderRight: '1px solid #E2E8F0',
              position: 'relative'
            }}
          >
            {/* Top Brand with Unique 3D Moon Logo */}
            <Box>
              <MoonLogo size="md" linkTo="/" />

              <Box sx={{ mt: 5 }}>
                <Typography
                  sx={{
                    fontSize: '0.725rem',
                    fontWeight: 800,
                    color: '#2563EB',
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    mb: 1
                  }}
                >
                  ENTERPRISE INTELLIGENCE CONSOLE
                </Typography>

                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 900,
                    color: '#0F172A',
                    fontSize: '1.9rem',
                    lineHeight: 1.2,
                    letterSpacing: '-0.8px',
                    fontFamily: '"Poppins", sans-serif',
                    mb: 2
                  }}
                >
                  Secure Access to Your Knowledge Universe
                </Typography>

                <Typography sx={{ color: '#475569', fontSize: '0.92rem', lineHeight: 1.6, mb: 4 }}>
                  Connect directly to your departmental RAG indexes, vector databases, and multi-modal vision analyzers.
                </Typography>

                {/* Dashboard Metrics Styled Exactly Like Screenshot 1 */}
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Box
                      sx={{
                        p: 1.75,
                        borderRadius: '14px',
                        bgcolor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.25
                      }}
                    >
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          bgcolor: 'rgba(37, 99, 235, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Users size={18} color="#2563EB" />
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: '0.68rem', color: '#64748B', fontWeight: 600 }}>
                          Total Users
                        </Typography>
                        <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                          8
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>

                  <Grid item xs={6}>
                    <Box
                      sx={{
                        p: 1.75,
                        borderRadius: '14px',
                        bgcolor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.25
                      }}
                    >
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          bgcolor: 'rgba(6, 182, 212, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <FileText size={18} color="#0891B2" />
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: '0.68rem', color: '#64748B', fontWeight: 600 }}>
                          Documents
                        </Typography>
                        <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                          3
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>

                  <Grid item xs={6}>
                    <Box
                      sx={{
                        p: 1.75,
                        borderRadius: '14px',
                        bgcolor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.25
                      }}
                    >
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          bgcolor: 'rgba(16, 185, 129, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <HardDrive size={18} color="#059669" />
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: '0.68rem', color: '#64748B', fontWeight: 600 }}>
                          Storage
                        </Typography>
                        <Typography sx={{ fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' }}>
                          207.58 KB
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>

                  <Grid item xs={6}>
                    <Box
                      sx={{
                        p: 1.75,
                        borderRadius: '14px',
                        bgcolor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.25
                      }}
                    >
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          bgcolor: 'rgba(139, 92, 246, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Activity size={18} color="#7C3AED" />
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: '0.68rem', color: '#64748B', fontWeight: 600 }}>
                          AI Inferences
                        </Typography>
                        <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                          49
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            </Box>

            {/* Bottom Security Note */}
            <Box display="flex" alignItems="center" gap={1} mt={4}>
              <ShieldCheck size={16} color="#2563EB" />
              <Typography sx={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>
                Protected by JWT Encryption & Spring Security 6
              </Typography>
            </Box>
          </Box>

          {/* RIGHT SIDE: Clean Modern Form */}
          <Box
            sx={{
              width: { xs: '100%', md: '54%' },
              p: { xs: 4, sm: 5.5 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}
          >
            {/* Header */}
            <Box mb={3.5}>
              <Box sx={{ display: { xs: 'block', md: 'none' }, mb: 2 }}>
                <MoonLogo size="sm" linkTo="/" />
              </Box>

              <Typography
                variant="h4"
                sx={{
                  fontWeight: 900,
                  color: '#0F172A',
                  letterSpacing: '-0.8px',
                  fontFamily: '"Poppins", sans-serif',
                  mb: 0.75
                }}
              >
                {isRegister ? 'Create Account' : 'Welcome back'}
              </Typography>

              <Typography sx={{ color: '#64748B', fontSize: '0.92rem' }}>
                {isRegister
                  ? 'Register your identity to access departmental workspaces'
                  : 'Please enter your credentials to access your console'}
              </Typography>
            </Box>

            {/* Clean Form */}
            <form onSubmit={handleSubmit}>
              <Stack spacing={2.5}>
                {isRegister && (
                  <>
                    <Box>
                      <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', mb: 0.75 }}>
                        Full Name
                      </Typography>
                      <TextField
                        fullWidth
                        placeholder="John Doe"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <BadgeOutlined sx={{ color: '#94A3B8', fontSize: 20 }} />
                            </InputAdornment>
                          )
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: '12px',
                            bgcolor: '#F8FAFC',
                            '& fieldset': { borderColor: '#E2E8F0' },
                            '&:hover fieldset': { borderColor: '#CBD5E1' },
                            '&.Mui-focused fieldset': { borderColor: '#2563EB', borderWidth: 2 }
                          }
                        }}
                      />
                    </Box>

                    <Box>
                      <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', mb: 0.75 }}>
                        Email Address
                      </Typography>
                      <TextField
                        fullWidth
                        placeholder="name@enterprise.com"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <EmailOutlined sx={{ color: '#94A3B8', fontSize: 20 }} />
                            </InputAdornment>
                          )
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: '12px',
                            bgcolor: '#F8FAFC',
                            '& fieldset': { borderColor: '#E2E8F0' },
                            '&:hover fieldset': { borderColor: '#CBD5E1' },
                            '&.Mui-focused fieldset': { borderColor: '#2563EB', borderWidth: 2 }
                          }
                        }}
                      />
                    </Box>
                  </>
                )}

                <Box>
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', mb: 0.75 }}>
                    Username or Email
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutline sx={{ color: '#94A3B8', fontSize: 20 }} />
                        </InputAdornment>
                      )
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '12px',
                        bgcolor: '#F8FAFC',
                        '& fieldset': { borderColor: '#E2E8F0' },
                        '&:hover fieldset': { borderColor: '#CBD5E1' },
                        '&.Mui-focused fieldset': { borderColor: '#2563EB', borderWidth: 2 }
                      }
                    }}
                  />
                </Box>

                <Box>
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', mb: 0.75 }}>
                    Password
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="••••••••"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined sx={{ color: '#94A3B8', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                            {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '12px',
                        bgcolor: '#F8FAFC',
                        '& fieldset': { borderColor: '#E2E8F0' },
                        '&:hover fieldset': { borderColor: '#CBD5E1' },
                        '&.Mui-focused fieldset': { borderColor: '#2563EB', borderWidth: 2 }
                      }
                    }}
                  />
                </Box>

                {!isRegister && (
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          size="small"
                          sx={{
                            color: '#2563EB',
                            '&.Mui-checked': { color: '#2563EB' }
                          }}
                        />
                      }
                      label={
                        <Typography sx={{ fontSize: '0.825rem', color: '#475569', fontWeight: 500 }}>
                          Remember me
                        </Typography>
                      }
                    />

                    <Typography
                      component={Link}
                      to="/forgot-password"
                      sx={{
                        fontSize: '0.825rem',
                        color: '#2563EB',
                        textDecoration: 'none',
                        fontWeight: 700,
                        '&:hover': { textDecoration: 'underline' }
                      }}
                    >
                      Forgot password?
                    </Typography>
                  </Box>
                )}

                {/* Primary Action Button */}
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  disabled={submitting}
                  sx={{
                    bgcolor: '#2563EB',
                    color: '#FFFFFF',
                    py: 1.4,
                    borderRadius: '12px',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    textTransform: 'none',
                    boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
                    '&:hover': {
                      bgcolor: '#1D4ED8',
                      boxShadow: '0 6px 18px rgba(37, 99, 235, 0.4)'
                    }
                  }}
                >
                  {submitting ? (
                    <CircularProgress size={22} sx={{ color: '#FFFFFF' }} />
                  ) : isRegister ? (
                    'Complete Registration'
                  ) : (
                    'Sign In →'
                  )}
                </Button>

                {/* Clean Divider */}
                <Box display="flex" alignItems="center" my={1}>
                  <Box sx={{ flexGrow: 1, height: '1px', bgcolor: '#E2E8F0' }} />
                  <Typography sx={{ mx: 2, color: '#94A3B8', fontWeight: 600, fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                    OR
                  </Typography>
                  <Box sx={{ flexGrow: 1, height: '1px', bgcolor: '#E2E8F0' }} />
                </Box>

                {/* Google OAuth Sign-in */}
                <Box id="googleSignInBtn" sx={{ display: 'flex', justifyContent: 'center', mt: 0.5 }} />

                {/* Sign up toggle link */}
                <Box textAlign="center" pt={1}>
                  <Typography sx={{ fontSize: '0.85rem', color: '#64748B' }}>
                    {isRegister ? 'Already have an account? ' : "Don't have an account? "}
                    <Typography
                      component="span"
                      onClick={() => setIsRegister(!isRegister)}
                      sx={{
                        color: '#2563EB',
                        fontWeight: 700,
                        cursor: 'pointer',
                        '&:hover': { textDecoration: 'underline' }
                      }}
                    >
                      {isRegister ? 'Sign in' : 'Sign up'}
                    </Typography>
                  </Typography>
                </Box>
              </Stack>
            </form>
          </Box>
        </Card>
      </motion.div>
    </Box>
  );
};

export default Login;
