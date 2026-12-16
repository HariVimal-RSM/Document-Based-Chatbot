import React from 'react';
import { motion } from 'framer-motion';
import { Alert, Box, Button, CircularProgress, LinearProgress, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { formatElapsedTime } from '../../hooks/useOperationTimer';

const OperationLoader = ({
  title,
  status = 'idle',
  message,
  elapsedMs = 0,
  completedInMs,
  progress,
  error,
  onRetry,
  centered = false,
  compact = false,
}) => {
  if (status === 'idle') return null;

  const running = status === 'running';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      role="status"
      aria-live="polite"
      style={{ width: '100%' }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: centered ? 520 : 'none',
          mx: centered ? 'auto' : 0,
          py: compact ? 2 : 3,
          px: compact ? 2 : 3,
          borderRadius: 3,
          border: '1px solid',
          borderColor: status === 'error' ? 'error.light' : status === 'success' ? 'success.light' : 'divider',
          background: status === 'error'
            ? 'rgba(239,68,68,0.06)'
            : status === 'success'
              ? 'rgba(16,185,129,0.06)'
              : 'rgba(255,255,255,0.68)',
          backdropFilter: 'blur(14px)',
          boxShadow: '0 12px 30px rgba(15,23,42,0.08)',
          textAlign: 'center',
        }}
      >
        {running && (
          <Box sx={{ position: 'relative', display: 'inline-flex', mb: 1.25 }}>
            <CircularProgress size={compact ? 38 : 56} thickness={3} />
            <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'primary.main' }}>
              <AutoAwesomeRoundedIcon sx={{ fontSize: compact ? 18 : 24 }} />
            </Box>
          </Box>
        )}
        {status === 'success' && (
          <CheckCircleRoundedIcon sx={{ fontSize: compact ? 36 : 52, color: 'success.main', mb: 1 }} />
        )}
        {status === 'error' && (
          <ErrorRoundedIcon sx={{ fontSize: compact ? 36 : 52, color: 'error.main', mb: 1 }} />
        )}

        <Typography variant={compact ? 'subtitle1' : 'h6'} sx={{ fontWeight: 800 }}>
          {title}
        </Typography>

        {(running || status === 'success') && (
          <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: '0.08em', mt: 0.5, color: status === 'success' ? 'success.main' : 'primary.main' }}>
            {formatElapsedTime(status === 'success' && completedInMs != null ? completedInMs : elapsedMs)}
          </Typography>
        )}

        {running && (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, minHeight: 22 }}>
              {message}
            </Typography>
            {typeof progress === 'number' ? (
              <Box sx={{ mt: 1.5 }}>
                <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 999 }} />
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                  {Math.round(progress)}% complete
                </Typography>
              </Box>
            ) : (
              <LinearProgress sx={{ mt: 1.5, height: 5, borderRadius: 999 }} />
            )}
          </>
        )}

        {status === 'success' && (
          <Typography variant="body2" color="success.main" sx={{ mt: 0.75, fontWeight: 700 }}>
            {message || 'Operation completed.'}
          </Typography>
        )}

        {status === 'error' && (
          <Box sx={{ mt: 1.5 }}>
            <Alert severity="error" sx={{ textAlign: 'left', borderRadius: 2 }}>{error || message}</Alert>
            {onRetry && (
              <Button variant="outlined" color="error" onClick={onRetry} sx={{ mt: 1.5 }}>Retry</Button>
            )}
          </Box>
        )}
      </Box>
    </motion.div>
  );
};

export default OperationLoader;
