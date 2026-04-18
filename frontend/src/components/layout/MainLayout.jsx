import React, { useState, useEffect } from 'react';
import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import { createAppTheme } from '../../theme/Theme';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { motion, AnimatePresence } from 'framer-motion';

const MainLayout = ({ children }) => {
  const [open, setOpen] = useState(true);
  const [mode, setMode] = useState(localStorage.getItem('theme') || 'light');
  const theme = createAppTheme(mode);

  const toggleDrawer = () => setOpen(!open);
  const toggleTheme = () => {
    const newMode = mode === 'light' ? 'dark' : 'light';
    setMode(newMode);
    localStorage.setItem('theme', newMode);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
        <CssBaseline />
        <Sidebar open={open} toggleDrawer={toggleDrawer} />
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          <Navbar toggleTheme={toggleTheme} mode={mode} />
          <Box
            component="main"
            sx={{
              p: 3,
              flexGrow: 1,
              transition: 'margin 0.3s ease-in-out',
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={window.location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default MainLayout;
