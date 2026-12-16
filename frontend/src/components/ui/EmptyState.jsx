import React from 'react';
import { Box, Button, Typography } from '@mui/material';

const EmptyState = ({ icon, title, description, actionLabel, onAction, compact = false }) => (
  <Box
    role="status"
    sx={{
      py: compact ? 4 : 8,
      px: 2,
      minHeight: compact ? 180 : 260,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      gap: 1.25,
    }}
  >
    {icon && (
      <Box sx={{ color: 'primary.main', mb: 0.5, '& svg': { fontSize: 52, opacity: 0.82 } }}>
        {icon}
      </Box>
    )}
    <Typography variant="h6" sx={{ fontWeight: 800 }}>{title}</Typography>
    {description && (
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 460, lineHeight: 1.7 }}>
        {description}
      </Typography>
    )}
    {actionLabel && onAction && (
      <Button variant="contained" onClick={onAction} sx={{ mt: 1 }}>{actionLabel}</Button>
    )}
  </Box>
);

export default EmptyState;
