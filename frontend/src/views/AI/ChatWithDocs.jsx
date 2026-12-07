import React, { useState, useContext, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import {
  Box,
  Card,
  Grid,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  TextField,
  IconButton,
  Divider,
  Paper,
  Avatar,
  CircularProgress
} from '@mui/material';
import {
  Description as DocIcon,
  Send as SendIcon,
  Psychology as AiIcon,
  Person as UserIcon,
  RadioButtonChecked as SelectedIcon,
  RadioButtonUnchecked as UnselectedIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';

const MarkdownRenderer = ({ content }) => {
  if (!content) return null;

  const lines = content.split('\n');
  const renderedElements = [];

  const parseInline = (text) => {
    let html = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    // Match bold **text**
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong style="font-weight: 700; color: #1E293B;">$1</strong>');
    // Match inline code `code`
    html = html.replace(/`(.*?)`/g, '<code style="background-color: rgba(0,0,0,0.05); padding: 2px 4px; border-radius: 4px; font-family: monospace; font-size: 0.9em; color: #E11D48;">$1</code>');
    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Horizontal Rule/Divider
    if (line.match(/^={3,}$/) || line.match(/^-{3,}$/)) {
      renderedElements.push(<Divider key={`div-${i}`} sx={{ my: 2 }} />);
      continue;
    }

    // Headers
    if (line.startsWith('# ')) {
      renderedElements.push(
        <Typography key={i} variant="h5" sx={{ fontWeight: 800, mt: 3, mb: 1.5, color: 'text.primary', fontFamily: 'Poppins' }}>
          {parseInline(line.substring(2))}
        </Typography>
      );
      continue;
    }
    if (line.startsWith('## ')) {
      renderedElements.push(
        <Typography key={i} variant="h6" sx={{ fontWeight: 750, mt: 2.5, mb: 1.25, color: 'text.primary', fontFamily: 'Poppins' }}>
          {parseInline(line.substring(3))}
        </Typography>
      );
      continue;
    }
    if (line.startsWith('### ')) {
      renderedElements.push(
        <Typography key={i} variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: 'primary.main', fontFamily: 'Poppins' }}>
          {parseInline(line.substring(4))}
        </Typography>
      );
      continue;
    }

    // Bullet points
    if (line.startsWith('* ') || line.startsWith('- ')) {
      const cleanLine = line.substring(2);
      renderedElements.push(
        <Box key={i} display="flex" alignItems="flex-start" gap={1.5} my={0.75} pl={1}>
          <Box sx={{ minWidth: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main', mt: 1.1 }} />
          <Typography variant="body2" sx={{ lineHeight: 1.7, color: 'text.secondary' }}>
            {parseInline(cleanLine)}
          </Typography>
        </Box>
      );
      continue;
    }

    // Numbered lists
    const numberedMatch = line.match(/^(\d+)\.\s+(.*)/);
    if (numberedMatch) {
      const num = numberedMatch[1];
      const rest = numberedMatch[2];
      renderedElements.push(
        <Box key={i} display="flex" alignItems="flex-start" gap={1.5} my={0.75} pl={1}>
          <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main', minWidth: 16 }}>
            {num}.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.7, color: 'text.secondary' }}>
            {parseInline(rest)}
          </Typography>
        </Box>
      );
      continue;
    }

    // Regular paragraphs
    if (line === '') {
      renderedElements.push(<Box key={i} sx={{ height: 12 }} />);
    } else {
      renderedElements.push(
        <Typography key={i} variant="body2" sx={{ lineHeight: 1.7, mb: 1.5, color: 'text.secondary' }}>
          {parseInline(line)}
        </Typography>
      );
    }
  }

  return <Box>{renderedElements}</Box>;
};

const ChatWithDocs = () => {
  const { user } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState(null);

  const messagesEndRef = useRef(null);

  // Fetch Department Documents
  const { data: documents, isLoading } = useQuery({
    queryKey: ['chatDocuments'],
    queryFn: async () => {
      const res = await api.get('/api/documents');
      // Only approved documents can be queried
      return res.data.filter(doc => doc.status === 'APPROVED');
    }
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMsg = { sender: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await api.post('/api/ai/chat', {
        question: input,
        documentId: selectedDocId
      });

      const aiMsg = { sender: 'ai', text: res.data.answer, timestamp: new Date() };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      toast.error('Failed to get response from AI Engine.');
      const errMsg = { sender: 'ai', text: 'Error: Could not retrieve answer. Make sure the AI Engine backend is running.', timestamp: new Date() };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setSending(false);
    }
  };

  return (
    <Grid container spacing={3} sx={{ height: 'calc(100vh - 140px)' }}>
      
      {/* Left Panel: Available Documents */}
      <Grid item xs={12} md={4} sx={{ height: '100%' }}>
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
            Context Documents
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2 }}>
            Select a specific document to lock context, or query across the whole department database.
          </Typography>
          <Divider />
          <Box sx={{ flexGrow: 1, overflowY: 'auto', maxHeight: 'calc(100vh - 280px)', mt: 1 }}>
            {isLoading ? (
              <Box display="flex" justifyContent="center" py={4}>
                <CircularProgress size={28} />
              </Box>
            ) : documents?.length === 0 ? (
              <Box py={4} textAlign="center">
                <Typography variant="body2" color="text.secondary">No indexed files found.</Typography>
              </Box>
            ) : (
              <List>
                <ListItem disablePadding>
                  <ListItemButton 
                    selected={selectedDocId === null}
                    onClick={() => setSelectedDocId(null)}
                    sx={{ borderRadius: 2 }}
                  >
                    <ListItemIcon>
                      {selectedDocId === null ? <SelectedIcon color="primary" /> : <UnselectedIcon />}
                    </ListItemIcon>
                    <ListItemText 
                      primary="Entire Department Database" 
                      primaryTypographyProps={{ fontWeight: 700, fontSize: '0.85rem' }} 
                    />
                  </ListItemButton>
                </ListItem>
                
                {documents?.map((doc) => (
                  <ListItem key={doc.id} disablePadding>
                    <ListItemButton
                      selected={selectedDocId === doc.id}
                      onClick={() => setSelectedDocId(doc.id)}
                      sx={{ borderRadius: 2 }}
                    >
                      <ListItemIcon>
                        {selectedDocId === doc.id ? <SelectedIcon color="primary" /> : <DocIcon />}
                      </ListItemIcon>
                      <ListItemText
                        primary={doc.name}
                        secondary={`${doc.category} • v${doc.version}`}
                        primaryTypographyProps={{ fontWeight: 600, fontSize: '0.85rem' }}
                        secondaryTypographyProps={{ fontSize: '0.75rem' }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        </Card>
      </Grid>

      {/* Right Panel: Chat Thread */}
      <Grid item xs={12} md={8} sx={{ height: '100%' }}>
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 3 }}>
          {/* Header */}
          <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <AiIcon />
            </Avatar>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Intelligent RAG Assistant
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {selectedDocId 
                  ? `Focusing on document: "${documents?.find(d => d.id === selectedDocId)?.name}"` 
                  : 'Context window: All approved department documents'}
              </Typography>
            </Box>
          </Box>
          <Divider />

          {/* Chat scrolling feed */}
          <Box sx={{ flexGrow: 1, overflowY: 'auto', py: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {messages.length === 0 ? (
              <Box sx={{ m: 'auto', textAlign: 'center', maxWidth: 360 }}>
                <AiIcon sx={{ fontSize: 48, color: 'primary.main', opacity: 0.8, mb: 1.5 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  Start Contextual Dialogue
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Ask questions about deadlines, guidelines, formulas, or general records. The AI will cite source contexts.
                </Typography>
              </Box>
            ) : (
              messages.map((msg, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '80%',
                    gap: 1.5
                  }}
                >
                  {msg.sender === 'ai' && (
                    <Avatar sx={{ bgcolor: 'secondary.main', width: 32, height: 32 }}>
                      <AiIcon sx={{ fontSize: 18 }} />
                    </Avatar>
                  )}
                  <Paper
                    sx={{
                      p: 2,
                      bgcolor: msg.sender === 'user' ? 'primary.main' : 'background.paper',
                      color: msg.sender === 'user' ? '#fff' : 'text.primary',
                      borderRadius: msg.sender === 'user' ? '18px 18px 2px 18px' : '2px 18px 18px 18px',
                      boxShadow: 1
                    }}
                  >
                    {msg.sender === 'ai' ? (
                      <MarkdownRenderer content={msg.text} />
                    ) : (
                      <Typography variant="body2" style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</Typography>
                    )}
                  </Paper>
                  {msg.sender === 'user' && (
                    <Avatar sx={{ bgcolor: 'primary.light', width: 32, height: 32 }}>
                      <UserIcon sx={{ fontSize: 18 }} />
                    </Avatar>
                  )}
                </Box>
              ))
            )}

            {sending && (
              <Box sx={{ display: 'flex', alignSelf: 'flex-start', gap: 1.5 }}>
                <Avatar sx={{ bgcolor: 'secondary.main', width: 32, height: 32 }}>
                  <CircularProgress size={16} color="inherit" />
                </Avatar>
                <Paper sx={{ p: 2, bgcolor: 'background.paper', borderRadius: '2px 18px 18px 18px' }}>
                  <Typography variant="body2" color="text.secondary">Synthesizing context, please wait...</Typography>
                </Paper>
              </Box>
            )}
            <div ref={messagesEndRef} />
          </Box>
          <Divider sx={{ mb: 2 }} />

          {/* Message Input Box */}
          <Box component="form" onSubmit={handleSend} sx={{ display: 'flex', gap: 1 }}>
            <TextField
              fullWidth
              placeholder="Ask a question..."
              variant="outlined"
              size="small"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              autoComplete="off"
            />
            <IconButton 
              type="submit" 
              color="primary" 
              disabled={!input.trim() || sending}
              sx={{ bgcolor: 'primary.main', color: '#fff', '&:hover': { bgcolor: 'primary.dark' } }}
            >
              <SendIcon />
            </IconButton>
          </Box>
        </Card>
      </Grid>
    </Grid>
  );
};

export default ChatWithDocs;
