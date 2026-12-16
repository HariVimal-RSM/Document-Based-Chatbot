import { createTheme } from '@mui/material/styles';

export const getTheme = (mode) => {
  return createTheme({
    palette: {
      mode,
      primary: {
        main: '#2563EB', // Enterprise Blue
        light: '#60A5FA',
        dark: '#1D4ED8',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: '#4F46E5', // Indigo
        light: '#818CF8',
        dark: '#3730A3',
      },
      info: {
        main: '#06B6D4', // Accent Cyan
      },
      success: {
        main: '#10B981', // emerald success
      },
      background: {
        default: mode === 'light' ? '#F8FAFC' : '#0F172A', // Slate 50 vs Slate 900
        paper: mode === 'light' ? '#FFFFFF' : '#1E293B',  // White vs Slate 800
      },
      text: {
        primary: mode === 'light' ? '#0F172A' : '#F8FAFC',
        secondary: mode === 'light' ? '#475569' : '#94A3B8',
      },
      divider: mode === 'light' ? '#E2E8F0' : '#334155',
    },
    typography: {
      fontFamily: '"Inter", "Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: { fontWeight: 800, letterSpacing: '-1.5px' },
      h2: { fontWeight: 800, letterSpacing: '-1px' },
      h3: { fontWeight: 700, letterSpacing: '-0.5px' },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      subtitle1: { fontWeight: 500 },
      subtitle2: { fontWeight: 500 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ':root': {
            colorScheme: mode,
          },
          '*': {
            boxSizing: 'border-box',
          },
          '::selection': {
            backgroundColor: mode === 'light' ? '#BFDBFE' : '#1E40AF',
          },
          'button:focus-visible, a:focus-visible, input:focus-visible, textarea:focus-visible': {
            outline: '3px solid rgba(37, 99, 235, 0.35)',
            outlineOffset: 2,
          },
          '::-webkit-scrollbar': {
            width: 8,
            height: 8,
          },
          '::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '::-webkit-scrollbar-thumb': {
            backgroundColor: mode === 'light' ? 'rgba(100, 116, 139, 0.25)' : 'rgba(148, 163, 184, 0.25)',
            borderRadius: 999,
          },
          '::-webkit-scrollbar-thumb:hover': {
            backgroundColor: mode === 'light' ? 'rgba(100, 116, 139, 0.45)' : 'rgba(148, 163, 184, 0.45)',
          },
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              animationDuration: '0.01ms !important',
              animationIterationCount: '1 !important',
              transitionDuration: '0.01ms !important',
              scrollBehavior: 'auto !important',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.92)' : 'rgba(30, 41, 59, 0.78)',
            backdropFilter: 'blur(12px)',
            boxShadow: mode === 'light' 
              ? '0 4px 16px -2px rgba(15, 23, 42, 0.06), 0 2px 6px -1px rgba(15, 23, 42, 0.04)' 
              : '0 8px 24px -4px rgba(0, 0, 0, 0.35), 0 2px 6px -1px rgba(0, 0, 0, 0.2)',
            border: mode === 'light' ? '1px solid rgba(226, 232, 240, 0.9)' : '1px solid rgba(51, 65, 85, 0.7)',
            borderRadius: 16,
            transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            boxShadow: 'none',
            transition: 'transform 0.15s ease, box-shadow 0.2s ease, background-color 0.2s ease',
            '&:active': {
              transform: 'scale(0.98)',
            },
            '&:hover': {
              boxShadow: 'none',
            },
          },
          containedPrimary: {
            background: 'linear-gradient(135deg, #2563EB 0%, #4F46E5 100%)',
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.28)',
            '&:hover': {
              background: 'linear-gradient(135deg, #1D4ED8 0%, #4338CA 100%)',
              boxShadow: '0 6px 16px rgba(37, 99, 235, 0.38)',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiTooltip: {
        defaultProps: { arrow: true },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 8, fontWeight: 700 },
        },
      },
      MuiTextField: {
        defaultProps: { size: 'small' },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(15, 23, 42, 0.8)',
            color: mode === 'light' ? '#0F172A' : '#F8FAFC',
            backdropFilter: 'blur(12px)',
            borderBottom: mode === 'light' ? '1px solid #E2E8F0' : '1px solid #334155',
            boxShadow: 'none',
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
            '&.Mui-focused': {
              boxShadow: mode === 'light'
                ? '0 0 0 3px rgba(37, 99, 235, 0.14)'
                : '0 0 0 3px rgba(96, 165, 250, 0.18)',
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 20,
            backgroundImage: 'none',
            backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.96)' : 'rgba(30, 41, 59, 0.94)',
            backdropFilter: 'blur(16px)',
            border: mode === 'light' ? '1px solid rgba(226, 232, 240, 0.9)' : '1px solid rgba(51, 65, 85, 0.8)',
            boxShadow: mode === 'light'
              ? '0 24px 48px -12px rgba(15, 23, 42, 0.18)'
              : '0 24px 48px -12px rgba(0, 0, 0, 0.6)',
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 14,
            backgroundImage: 'none',
            backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.95)' : 'rgba(30, 41, 59, 0.95)',
            backdropFilter: 'blur(14px)',
            border: mode === 'light' ? '1px solid rgba(226, 232, 240, 0.9)' : '1px solid rgba(51, 65, 85, 0.8)',
            boxShadow: mode === 'light'
              ? '0 12px 28px -6px rgba(15, 23, 42, 0.12)'
              : '0 12px 28px -6px rgba(0, 0, 0, 0.5)',
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            transition: 'background-color 0.18s ease, transform 0.15s ease',
            '&:hover': {
              transform: 'translateX(2px)',
            },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            transition: 'background-color 0.15s ease',
            '&:hover': {
              backgroundColor: mode === 'light'
                ? 'rgba(37, 99, 235, 0.035)'
                : 'rgba(96, 165, 250, 0.06)',
            },
          },
        },
      },
    },
  });
};
