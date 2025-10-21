import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#6366f1', // Modern Indigo (Kept for primary branding)
      light: '#818cf8',
      dark: '#4f46e5',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#ec4899', // Vibrant Pink
      light: '#f472b6',
      dark: '#db2777',
      contrastText: '#ffffff',
    },
    success: {
      main: '#10b981', // Fresh Green
      light: '#34d399',
      dark: '#059669',
      contrastText: '#ffffff',
    },
    error: {
      main: '#ef4444', // Modern Red
      light: '#f87171',
      dark: '#dc2626',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#f59e0b', // Warm Orange
      light: '#fbbf24',
      dark: '#d97706',
      contrastText: '#ffffff',
    },
    info: {
      main: '#3b82f6', // Bright Blue
      light: '#60a5fa',
      dark: '#2563eb',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8fafc', // Soft Gray Background
      paper: '#ffffff',
      // UPDATED: Replaced dark violet (#764ba2) with sky blue/cyan (#06b6d4)
      gradient: 'linear-gradient(135deg, #667eea 0%, #06b6d4 100%)', // Purple to Sky Blue
      gradientAlt: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', // Pink gradient
      gradientSuccess: 'linear-gradient(135deg, #4ade80 0%, #22d3ee 100%)', // Green-cyan gradient
      gradientWarning: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', // Orange gradient
    },
    text: {
      primary: '#1e293b', // Dark Slate
      secondary: '#64748b', // Medium Slate
      disabled: '#cbd5e1',
    },
    divider: '#e2e8f0',
    grey: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
    },
    // Custom colors for healthcare theme
    health: {
      cardiology: '#ef4444', // Red
      neurology: '#8b5cf6', // Purple
      pediatrics: '#10b981', // Green
      orthopedics: '#3b82f6', // Blue
      dermatology: '#f59e0b', // Orange
      psychiatry: '#ec4899', // Pink
      ophthalmology: '#06b6d4', // Cyan (Sky Blue)
      ent: '#14b8a6', // Teal
      gynecology: '#a855f7', // Violet
      general: '#6366f1', // Indigo
    },
    status: {
      pending: '#f59e0b',
      confirmed: '#10b981',
      completed: '#3b82f6',
      cancelled: '#ef4444',
      noShow: '#6b7280',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '3rem',
      fontWeight: 800,
      lineHeight: 1.2,
      letterSpacing: '-0.02em',
      // UPDATED: Replaced dark violet (#764ba2) with sky blue/cyan (#06b6d4)
      background: 'linear-gradient(135deg, #667eea 0%, #06b6d4 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    h2: {
      fontSize: '2.5rem',
      fontWeight: 700,
      lineHeight: 1.3,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontSize: '2rem',
      fontWeight: 700,
      lineHeight: 1.4,
    },
    h4: {
      fontSize: '1.75rem',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    h5: {
      fontSize: '1.5rem',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    h6: {
      fontSize: '1.25rem',
      fontWeight: 600,
      lineHeight: 1.6,
    },
    subtitle1: {
      fontSize: '1rem',
      fontWeight: 500,
      lineHeight: 1.75,
    },
    subtitle2: {
      fontSize: '0.875rem',
      fontWeight: 500,
      lineHeight: 1.57,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.75,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.57,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '0.01em',
    },
    caption: {
      fontSize: '0.75rem',
      lineHeight: 1.66,
    },
    overline: {
      fontSize: '0.75rem',
      fontWeight: 600,
      lineHeight: 2.66,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0px 2px 4px rgba(15, 23, 42, 0.04)',
    '0px 4px 8px rgba(15, 23, 42, 0.06)',
    '0px 8px 16px rgba(15, 23, 42, 0.08)',
    '0px 12px 24px rgba(15, 23, 42, 0.1)',
    '0px 16px 32px rgba(15, 23, 42, 0.12)',
    '0px 20px 40px rgba(15, 23, 42, 0.14)',
    '0px 24px 48px rgba(15, 23, 42, 0.16)',
    '0px 2px 4px rgba(15, 23, 42, 0.04)',
    '0px 4px 8px rgba(15, 23, 42, 0.06)',
    '0px 8px 16px rgba(15, 23, 42, 0.08)',
    '0px 12px 24px rgba(15, 23, 42, 0.1)',
    '0px 16px 32px rgba(15, 23, 42, 0.12)',
    '0px 20px 40px rgba(15, 23, 42, 0.14)',
    '0px 24px 48px rgba(15, 23, 42, 0.16)',
    '0px 2px 4px rgba(15, 23, 42, 0.04)',
    '0px 4px 8px rgba(15, 23, 42, 0.06)',
    '0px 8px 16px rgba(15, 23, 42, 0.08)',
    '0px 12px 24px rgba(15, 23, 42, 0.1)',
    '0px 16px 32px rgba(15, 23, 42, 0.12)',
    '0px 20px 40px rgba(15, 23, 42, 0.14)',
    '0px 24px 48px rgba(15, 23, 42, 0.16)',
    '0px 2px 4px rgba(15, 23, 42, 0.04)',
    '0px 4px 8px rgba(15, 23, 42, 0.06)',
    '0px 8px 16px rgba(15, 23, 42, 0.08)',
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 24px',
          fontSize: '0.95rem',
          fontWeight: 600,
          boxShadow: 'none',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: '0px 8px 24px rgba(99, 102, 241, 0.25)',
            transform: 'translateY(-2px)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        },
        contained: {
          // UPDATED: Replaced dark violet (#8b5cf6) with sky blue/cyan (#06b6d4) for contained primary
          background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
          '&:hover': {
            // UPDATED: Replaced dark violet (#7c3aed) with a darker cyan for hover
            background: 'linear-gradient(135deg, #4f46e5 0%, #0e7490 100%)',
          },
        },
        containedPrimary: {
          // UPDATED: Replaced dark violet (#8b5cf6) with sky blue/cyan (#06b6d4)
          background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
          '&:hover': {
            // UPDATED: Replaced dark violet (#7c3aed) with a darker cyan for hover
            background: 'linear-gradient(135deg, #4f46e5 0%, #0e7490 100%)',
          },
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #db2777 0%, #ec4899 100%)',
          },
        },
        containedSuccess: {
          background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
          },
        },
        containedError: {
          background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
          },
        },
        outlined: {
          borderWidth: 2,
          '&:hover': {
            borderWidth: 2,
            backgroundColor: 'rgba(99, 102, 241, 0.04)',
          },
        },
        text: {
          '&:hover': {
            backgroundColor: 'rgba(99, 102, 241, 0.04)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0px 4px 20px rgba(15, 23, 42, 0.08)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0px 12px 40px rgba(15, 23, 42, 0.12)',
          },
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          '&:last-child': {
            paddingBottom: 16,
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            transition: 'all 0.3s',
            '&:hover': {
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: '#6366f1',
              },
            },
            '&.Mui-focused': {
              '& .MuiOutlinedInput-notchedOutline': {
                borderWidth: 2,
                borderColor: '#6366f1',
              },
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
          fontSize: '0.8125rem',
        },
        filled: {
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          fontSize: '1rem',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
        elevation1: {
          boxShadow: '0px 2px 8px rgba(15, 23, 42, 0.06)',
        },
        elevation2: {
          boxShadow: '0px 4px 16px rgba(15, 23, 42, 0.08)',
        },
        elevation3: {
          boxShadow: '0px 8px 24px rgba(15, 23, 42, 0.1)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0px 4px 20px rgba(15, 23, 42, 0.1)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRadius: 0,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          boxShadow: '0px 24px 48px rgba(15, 23, 42, 0.2)',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.95rem',
          '&.Mui-selected': {
            color: '#6366f1',
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 3,
          borderRadius: 3,
          // UPDATED: Replaced dark violet (#8b5cf6) with sky blue/cyan (#06b6d4)
          background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          fontWeight: 500,
        },
        standardSuccess: {
          backgroundColor: '#d1fae5',
          color: '#065f46',
        },
        standardError: {
          backgroundColor: '#fee2e2',
          color: '#991b1b',
        },
        standardWarning: {
          backgroundColor: '#fef3c7',
          color: '#92400e',
        },
        standardInfo: {
          backgroundColor: '#dbeafe',
          color: '#1e40af',
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          height: 8,
        },
        bar: {
          borderRadius: 10,
          // UPDATED: Replaced dark violet (#8b5cf6) with sky blue/cyan (#06b6d4)
          background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#1e293b',
          fontSize: '0.8125rem',
          fontWeight: 500,
          borderRadius: 8,
          padding: '8px 12px',
        },
        arrow: {
          color: '#1e293b',
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: {
          width: 42,
          height: 26,
          padding: 0,
        },
        switchBase: {
          padding: 1,
          '&.Mui-checked': {
            transform: 'translateX(16px)',
            color: '#fff',
            '& + .MuiSwitch-track': {
              backgroundColor: '#6366f1',
              opacity: 1,
            },
          },
        },
        thumb: {
          width: 24,
          height: 24,
        },
        track: {
          borderRadius: 13,
          backgroundColor: '#e2e8f0',
          opacity: 1,
        },
      },
    },
    MuiBadge: {
      styleOverrides: {
        badge: {
          fontWeight: 600,
          fontSize: '0.75rem',
        },
      },
    },
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 960,
      lg: 1280,
      xl: 1920,
    },
  },
  transitions: {
    easing: {
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
    },
    duration: {
      shortest: 150,
      shorter: 200,
      short: 250,
      standard: 300,
      complex: 375,
      enteringScreen: 225,
      leavingScreen: 195,
    },
  },
});

export default theme;