import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  Box,
  InputBase,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Chip,
  Divider,
} from '@mui/material';
import {
  Search,
  LayoutDashboard,
  FileText,
  MessageSquare,
  Sparkles,
  Clock,
  Image as ImageIcon,
  Cpu,
  BarChart3,
  Users,
  ShieldCheck,
  GitCompare,
  Compass,
} from 'lucide-react';

const COMMAND_ITEMS = [
  { label: 'Dashboard', path: '/', category: 'Navigation', icon: LayoutDashboard },
  { label: 'Documents Repository', path: '/documents', category: 'Navigation', icon: FileText },
  { label: 'Document Comparison', path: '/compare', category: 'AI Tools', icon: GitCompare },
  { label: 'AI Chat (RAG)', path: '/ai-chat', category: 'AI Tools', icon: MessageSquare },
  { label: 'AI Summarizer', path: '/summarizer', category: 'AI Tools', icon: Sparkles },
  { label: 'Semantic Search', path: '/semantic-search', category: 'AI Tools', icon: Compass },
  { label: 'Deadline Extractor', path: '/deadlines', category: 'AI Tools', icon: Clock },
  { label: 'Image Analysis', path: '/image-analysis', category: 'Vision AI', icon: ImageIcon },
  { label: 'Circuit Analysis', path: '/circuit-analysis', category: 'Vision AI', icon: Cpu },
  { label: 'Analytics', path: '/analytics', category: 'Admin', icon: BarChart3 },
  { label: 'Users', path: '/users', category: 'Admin', icon: Users },
  { label: 'Audit Logs', path: '/audit-logs', category: 'Admin', icon: ShieldCheck },
];

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelect = (path) => {
    setOpen(false);
    setQuery('');
    navigate(path);
  };

  return (
    <>
      {/* Floating Quick-Jump Pill */}
      <Box
        onClick={() => setOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1200,
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          px: 2,
          py: 1,
          borderRadius: 999,
          cursor: 'pointer',
          bgcolor: (theme) =>
            theme.palette.mode === 'light'
              ? 'rgba(255, 255, 255, 0.88)'
              : 'rgba(30, 41, 59, 0.88)',
          backdropFilter: 'blur(12px)',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.16)',
          transition: 'transform 0.18s ease, box-shadow 0.18s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 12px 28px rgba(37, 99, 235, 0.22)',
          },
        }}
      >
        <Search size={16} />
        <Typography variant="body2" fontWeight={600}>
          Quick Jump
        </Typography>
        <Chip
          label="⌘K"
          size="small"
          sx={{
            height: 22,
            fontSize: '0.72rem',
            fontWeight: 700,
            bgcolor: 'action.hover',
          }}
        />
      </Box>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            overflow: 'hidden',
            mt: -10,
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', px: 2.5, py: 1.75, gap: 1.5 }}>
          <Search size={18} style={{ opacity: 0.6 }} />
          <InputBase
            autoFocus
            fullWidth
            placeholder="Jump to any page or AI tool..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{ fontSize: '1rem', fontWeight: 500 }}
          />
          <Chip label="ESC" size="small" sx={{ height: 22, fontSize: '0.7rem' }} />
        </Box>
        <Divider />
        <List sx={{ maxHeight: 360, overflowY: 'auto', p: 1 }}>
          {filtered.length === 0 ? (
            <Box sx={{ py: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No matching views found.
              </Typography>
            </Box>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <ListItemButton
                  key={item.path}
                  onClick={() => handleSelect(item.path)}
                  sx={{ py: 1.1, px: 1.5, mb: 0.5 }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: 'primary.main' }}>
                    <Icon size={18} />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontWeight: 600, fontSize: '0.92rem' }}
                  />
                  <Chip
                    label={item.category}
                    size="small"
                    variant="outlined"
                    sx={{ height: 22, fontSize: '0.7rem' }}
                  />
                </ListItemButton>
              );
            })
          )}
        </List>
      </Dialog>
    </>
  );
};

export default CommandPalette;
