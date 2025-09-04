import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, CircularProgress, Alert, Button } from '@mui/material';
import { getUrlMappings, updateUrlClick } from '../utils/urlUtils.js';
import { logInfo, logError, logWarning } from '../utils/logger.js';

const RedirectHandler = () => {
  const { shortcode } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    handleRedirection();
  }, [shortcode]);

  const handleRedirection = async () => {
    try {
      logInfo('Handling URL redirection', { shortcode });
      
      const urlMappings = getUrlMappings();
      const mapping = urlMappings.find(url => url.shortcode === shortcode);

      if (!mapping) {
        logWarning('Short URL not found', { shortcode });
        setError('Short URL not found. It may have been removed or never existed.');
        setLoading(false);
        return;
      }

      // Check if URL has expired
      if (new Date() > new Date(mapping.expiryDate)) {
        logWarning('Short URL has expired', { shortcode, expiryDate: mapping.expiryDate });
        setError('This short URL has expired and is no longer valid.');
        setLoading(false);
        return;
      }

      // Record the click
      const clickData = {
        timestamp: new Date().toISOString(),
        source: getClickSource(),
        location: await getClickLocation(),
      };

      updateUrlClick(shortcode, clickData);
      
      logInfo('Redirecting to original URL', { 
        shortcode, 
        originalUrl: mapping.originalUrl,
        clickData 
      });

      // Redirect to original URL
      window.location.href = mapping.originalUrl;
      
    } catch (err) {
      logError('Error during URL redirection', err);
      setError('An error occurred while processing the redirect. Please try again.');
      setLoading(false);
    }
  };

  const getClickSource = () => {
    const referrer = document.referrer;
    if (referrer.includes(window.location.origin)) {
      return 'Internal';
    }
    if (referrer) {
      return new URL(referrer).hostname;
    }
    return 'Direct';
  };

  const getClickLocation = async () => {
    try {
      // Simulate getting location data (in real app, you'd use IP geolocation service)
      const locations = ['New York, US', 'London, UK', 'Tokyo, JP', 'Sydney, AU', 'Berlin, DE', 'Toronto, CA'];
      return locations[Math.floor(Math.random() * locations.length)];
    } catch {
      return 'Unknown';
    }
  };

  if (loading) {
    return (
      <Box 
        className="gradient-background"
        sx={{ 
          minHeight: '100vh', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 2
        }}
      >
        <CircularProgress size={60} sx={{ color: '#7B1FA2' }} />
        <Typography variant="h6" sx={{ color: '#7B1FA2' }}>
          Redirecting...
        </Typography>
      </Box>
    );
  }

  return (
    <Box 
      className="gradient-background"
      sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        p: 3
      }}
    >
      <Card sx={{ maxWidth: 500, width: '100%', textAlign: 'center' }}>
        <CardContent sx={{ p: 4 }}>
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
          
          <Button
            variant="contained"
            onClick={() => navigate('/')}
            sx={{
              bgcolor: '#7B1FA2',
              '&:hover': {
                bgcolor: '#4A148C',
              },
            }}
          >
            Go to URL Shortener
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default RedirectHandler;