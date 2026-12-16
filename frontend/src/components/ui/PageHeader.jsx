import React from 'react';
import { Box, Typography } from '@mui/material';

const PageHeader = ({ title, description, action }) => (
  <Box
    sx={{
      mb: { xs: 2.5, sm: 3.5 },
      display: 'flex',
      alignItems: { xs: 'flex-start', sm: 'center' },
      justifyContent: 'space-between',
      flexDirection: { xs: 'column', sm: 'row' },
      gap: 2,
    }}
  >
    <Box>
      <Typography
        component="h1"
        variant="h4"
        sx={{ fontWeight: 800, letterSpacing: '-0.04em', fontSize: { xs: '1.65rem', sm: '2.125rem' } }}
      >
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 760 }}>
          {description}
        </Typography>
      )}
    </Box>
    {action && <Box sx={{ flexShrink: 0, width: { xs: '100%', sm: 'auto' } }}>{action}</Box>}
  </Box>
);

export default PageHeader;
