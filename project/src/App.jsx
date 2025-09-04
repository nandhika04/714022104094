import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import Layout from './components/Layout.jsx';
import URLShortenerPage from './pages/URLShortenerPage.jsx';
import StatisticsPage from './pages/StatisticsPage.jsx';
import RedirectHandler from './components/RedirectHandler.jsx';
import './App.css';

const theme = createTheme({
  palette: {
    primary: {
      main: '#7B1FA2',
      light: '#9C27B0',
      dark: '#4A148C',
    },
    secondary: {
      main: '#512DA8',
      light: '#7C4DFF',
      dark: '#311B92',
    },
    background: {
      default: '#F3E5F5',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#2E1065',
      secondary: '#7B1FA2',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
      color: '#2E1065',
    },
    h6: {
      fontWeight: 500,
      color: '#7B1FA2',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 12,
          fontWeight: 500,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(123, 31, 162, 0.1)',
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<URLShortenerPage />} />
            <Route path="/statistics" element={<StatisticsPage />} />
          </Route>
          <Route path="/:shortcode" element={<RedirectHandler />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;