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
  CircularProgress,
  Chip,
  Collapse,
  Tooltip
} from '@mui/material';
import {
  Description as DocIcon,
  Send as SendIcon,
  Psychology as AiIcon,
  Person as UserIcon,
  RadioButtonChecked as SelectedIcon,
  RadioButtonUnchecked as UnselectedIcon,
  ContentCopy as CopyIcon,
  Refresh as RefreshIcon,
  ExpandMore as ExpandMoreIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import OperationLoader from '../../components/common/OperationLoader';
import useOperationTimer from '../../hooks/useOperationTimer';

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

const SourcesUsed = ({ sources }) => {
  const [open, setOpen] = useState(true);
  if (!Array.isArray(sources) || sources.length === 0) return null;

  const cleanSourceName = (filename) => {
    if (typeof filename !== 'string') return '';
    return filename.replace(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}_/i, '').trim();
  };

  const uniqueSources = [...new Set(sources.map(cleanSourceName).filter(Boolean))];
  if (uniqueSources.length === 0) return null;

  return (
    <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
      <Box
        role="button"
        tabIndex={0}
        onClick={() => setOpen(prev => !prev)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') setOpen(prev => !prev);
        }}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', mb: open ? 1 : 0 }}
      >
        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Sources Used · {uniqueSources.length}
        </Typography>
        <ExpandMoreIcon sx={{ fontSize: 18, transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
      </Box>
      <Collapse in={open}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
          {uniqueSources.map((source, index) => (
            <Chip
              key={`${source}-${index}`}
              icon={<DocIcon sx={{ fontSize: '16px !important' }} />}
              label={source}
              size="small"
              variant="outlined"
              sx={{
                maxWidth: '100%',
                height: 'auto',
                py: 0.25,
                '& .MuiChip-label': { whiteSpace: 'normal', overflowWrap: 'anywhere', textAlign: 'left' }
              }}
            />
          ))}
        </Box>
      </Collapse>
    </Box>
  );
};

const ChatWithDocs = () => {
  const { user } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState(null);
  const chatTimer = useOperationTimer();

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

  const handleRegenerate = async () => {
    if (sending) return;
    const lastUserMessage = [...messages].reverse().find(msg => msg.sender === 'user');
    if (!lastUserMessage) return;

    setSending(true);
    chatTimer.start('Understanding your question...');
    try {
      const res = await api.post('/api/ai/chat', {
        question: lastUserMessage.text,
        documentId: selectedDocId
      });
      setMessages(prev => {
        const next = [...prev];
        const lastAiIndex = next.map((msg, index) => ({ msg, index })).reverse().find(({ msg }) => msg.sender === 'ai')?.index;
        if (lastAiIndex !== undefined) {
          next[lastAiIndex] = {
            sender: 'ai',
            text: res.data.answer,
            sources: Array.isArray(res.data.sources) ? res.data.sources : [],
            timestamp: new Date()
          };
        }
        return next;
      });
      chatTimer.finish('Answer regenerated successfully.');
    } catch (err) {
      chatTimer.fail('Failed to regenerate the AI answer.');
      toast.error('Failed to regenerate the AI answer.');
    } finally {
      setSending(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMsg = { sender: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSending(true);
    chatTimer.start('Understanding your question...');

    try {
      const res = await api.post('/api/ai/chat', {
        question: input,
        documentId: selectedDocId
      });

      const aiMsg = {
        sender: 'ai',
        text: res.data.answer,
        sources: Array.isArray(res.data.sources) ? res.data.sources : [],
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);
      chatTimer.finish('AI response generated successfully.');
    } catch (err) {
      chatTimer.fail('Failed to get a response from the AI Engine.');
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
                    maxWidth: { xs: '92%', sm: '80%' },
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
                      <>
                        <MarkdownRenderer content={msg.text} />
                        <SourcesUsed sources={msg.sources} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.25 }}>
                          <Typography variant="caption" color="text.secondary">
                            {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </Typography>
                          <Box>
                            <Tooltip title="Regenerate answer">
                              <IconButton size="small" aria-label="Regenerate AI answer" onClick={handleRegenerate} disabled={sending}>
                                <RefreshIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Copy answer">
                              <IconButton
                                size="small"
                                aria-label="Copy AI answer"
                                onClick={() => navigator.clipboard?.writeText(msg.text).then(() => toast.success('Answer copied.'))}
                              >
                                <CopyIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>
                      </>
                    ) : (
                      <>
                        <Typography variant="body2" style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</Typography>
                        <Typography variant="caption" sx={{ display: 'block', mt: 0.75, opacity: 0.75, textAlign: 'right' }}>
                          {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </Typography>
                      </>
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
              <Box sx={{ alignSelf: 'flex-start', width: { xs: '92%', sm: '70%' } }}>
                <OperationLoader
                  title="AI Chat"
                  status="running"
                  message={chatTimer.message || 'Understanding your question...'}
                  elapsedMs={chatTimer.elapsedMs}
                  compact
                />
              </Box>
            )}

            {!sending && chatTimer.status !== 'idle' && chatTimer.status !== 'running' && (
              <OperationLoader
                title="AI Chat"
                status={chatTimer.status}
                message={chatTimer.message}
                elapsedMs={chatTimer.elapsedMs}
                completedInMs={chatTimer.completedInMs}
                error={chatTimer.error}
                compact
                onRetry={chatTimer.status === 'error' ? handleRegenerate : undefined}
              />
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
