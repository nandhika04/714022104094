import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Tabs,
  Tab,
} from '@mui/material';
import { Link as LinkIcon, BarChart3 } from 'lucide-react';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const currentTab = location.pathname === '/' ? 0 : 1;

  const handleTabChange = (event, newValue) => {
    navigate(newValue === 0 ? '/' : '/statistics');
  };

  return (
    <div className="gradient-background">
      <AppBar position="static" sx={{ backgroundColor: '#7B1FA2' }}>
        <Toolbar>
          <LinkIcon size={28} style={{ marginRight: 12, color: 'white' }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
            URL Shortener
          </Typography>
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="lg">
        <Box sx={{ borderBottom: 1, borderColor: 'divider', backgroundColor: 'white', borderRadius: '0 0 16px 16px' }}>
          <Tabs
            value={currentTab}
            onChange={handleTabChange}
            sx={{
              '& .MuiTab-root': {
                minHeight: 64,
                fontSize: '1rem',
                fontWeight: 500,
              },
            }}
          >
            <Tab
              icon={<LinkIcon size={20} />}
              label="Shorten URLs"
              iconPosition="start"
              sx={{ color: '#7B1FA2' }}
            />
            <Tab
              icon={<BarChart3 size={20} />}
              label="Statistics"
              iconPosition="start"
              sx={{ color: '#7B1FA2' }}
            />
          </Tabs>
        </Box>
        
        <Box sx={{ py: 4 }}>
          <Outlet />
        </Box>
      </Container>
    </div>
  );
};

export default Layout;