import { useState, useEffect } from 'react';
import {
  Container,
  Box,
  CardContent,
  TextField,
  Button,
  Avatar,
  Typography,
  Grid,
  IconButton,
  Chip,
  Stack,
  Paper,
  Divider,
  Alert,
  Snackbar,
  MenuItem,
  ListItemIcon,
  ListItemText,
  ClickAwayListener,
  GlobalStyles
} from '@mui/material';
import {
  SportsEsports,
  Edit,
  Save,
  Cancel,
  PhotoCamera,
  OpenInNew,
  ContentCut,
  ContentCopy,
  ContentPaste
} from '@mui/icons-material';
import { SiSteam, SiDiscord, SiTelegram } from "react-icons/si";

// --- بازگرداندن ایمپورت‌های اصلی Wails ---
import { GetProfile, SaveProfile, SelectAvatar, OpenPlatformLink, ReadImageAsDataURI } from '../wailsjs/go/main/App';
import { CanResolveFilePaths, ResolveFilePaths } from '../wailsjs/runtime/runtime';

// --- بازگرداندن ایمپورت‌های اصلی تصاویر ---


const PLATFORMS = [
  { id: 'steam', name: 'Steam', color: '#00ADEE', Icon: SiSteam, baseUrl: 'https://steamcommunity.com/id/' },
  { id: 'discord', name: 'Discord', color: '#5865f2', Icon: SiDiscord, baseUrl: 'https://discord.com/users/' },
  { id: 'telegram', name: 'Telegram', color: '#0088cc', Icon: SiTelegram, baseUrl: 'https://t.me/' },
];

// Theme Colors - تم مدرن و نئونی
const THEME = {
  bg: '#0a0a0a',
  bgGradient: 'radial-gradient(circle at 50% -20%, #1a2a3a, #050505)',
  glass: 'rgba(20, 20, 20, 0.7)',
  glassBorder: 'rgba(255, 255, 255, 0.08)',
  primary: '#00e5ff', // Sky Blue Neon
  primaryGlow: '0 0 15px rgba(0, 229, 255, 0.4)',
  text: '#ffffff',
  textSecondary: '#a0a0a0',
  inputBg: 'rgba(255, 255, 255, 0.03)',
};

const CONTROLLER_SVG = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100" viewBox="0 0 120 80" fill="none"><path d="M30 40c0-12 10-22 22-22h16c12 0 22 10 22 22 0 10-6 20-16 20l-10-5H56l-10 5c-10 0-16-10-16-20z" stroke="#ffffff" stroke-width="2" opacity="0.07"/><circle cx="40" cy="40" r="5" fill="#ffffff" opacity="0.07"/><rect x="36" y="36" width="8" height="8" fill="none" stroke="#ffffff" opacity="0.07"/><circle cx="82" cy="36" r="4" fill="#ffffff" opacity="0.07"/><circle cx="90" cy="44" r="4" fill="#ffffff" opacity="0.07"/></svg>'
);
const BG_PATTERN = `url("data:image/svg+xml,${CONTROLLER_SVG}")`;

function App() {
  const [profile, setProfile] = useState({
    username: '',
    name: '',
    avatar: '',
    platforms: {}
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [contextMenu, setContextMenu] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await GetProfile();
      if (data) {
        let avatarUrl = data.avatar;
        try {
          if (avatarUrl && !/^data:/.test(avatarUrl)) {
            const uri = await ReadImageAsDataURI(avatarUrl);
            if (uri) {
              avatarUrl = uri;
            }
          }
        } catch (e) { }
        setProfile({ ...data, avatar: avatarUrl });
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
      showSnackbar('Failed to load profile', 'error');
    }
  };

  const handleEdit = () => {
    setEditedProfile({ ...profile });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditedProfile(null);
    setIsEditing(false);
  };

  const handleSave = async () => {
    try {
      await SaveProfile(editedProfile);
      setProfile(editedProfile);
      setIsEditing(false);
      setEditedProfile(null);
      showSnackbar('Profile saved successfully!', 'success');
    } catch (error) {
      console.error('Failed to save profile:', error);
      showSnackbar('Failed to save profile', 'error');
    }
  };

  const handleAvatarSelect = async () => {
    try {
      const file = await SelectAvatar();
      if (file) {
        try {
          const uri = await ReadImageAsDataURI(file);
          if (uri) {
            setEditedProfile((prev) => ({ ...(prev ?? profile), avatar: uri }));
            return;
          }
        } catch (e) {}
        setEditedProfile((prev) => ({ ...(prev ?? profile), avatar: file }));
        return;
      }
    } catch (error) {
      console.error('Failed to select avatar:', error);
    }
    try {
      const url = await new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = () => {
          const f = input.files && input.files[0];
          if (!f) {
            resolve(null);
            return;
          }
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(f);
        };
        input.click();
      });
      if (url) {
        setEditedProfile((prev) => ({ ...(prev ?? profile), avatar: url }));
      }
    } catch (err) {}
  };

  const handleAvatarClick = async () => {
    if (!isEditing) {
      setEditedProfile({ ...profile });
      setIsEditing(true);
    }
    await handleAvatarSelect();
  };

  const handlePlatformClick = (platform) => {
    const username = profile.platforms[platform.id];
    if (username) {
      const url = platform.baseUrl + username;
      OpenPlatformLink(url);
    }
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  // --- Context Menu Logic ---

  const handleContextMenu = (event) => {
    if (!isEditing) return;

    let targetInput = event.target;
    if (targetInput.tagName !== 'INPUT') {
      targetInput = event.currentTarget.querySelector('input');
    }

    if (!targetInput || targetInput.disabled || targetInput.readOnly) return;

    event.preventDefault();
    targetInput.focus();

    setContextMenu({
      mouseX: event.clientX,
      mouseY: event.clientY,
      target: targetInput,
      selectionStart: targetInput.selectionStart,
      selectionEnd: targetInput.selectionEnd,
      value: targetInput.value,
      hasSelection: targetInput.selectionStart !== targetInput.selectionEnd
    });
  };

  const handleCloseContextMenu = () => {
    setContextMenu(null);
  };

  // --- Logic for Cut, Copy, Paste (Supports Undo/Redo) ---

  const performCopy = async () => {
    if (!contextMenu) return;
    const { value, selectionStart, selectionEnd } = contextMenu;

    const textToCopy = value.substring(selectionStart, selectionEnd);
    if (textToCopy) {
      try {
        await navigator.clipboard.writeText(textToCopy);
        showSnackbar('Copied to clipboard', 'success');
      } catch (err) {
        console.error('Copy failed', err);
      }
    }
    handleCloseContextMenu();
  };

  const performCut = async () => {
    if (!contextMenu) return;
    const { target, value, selectionStart, selectionEnd } = contextMenu;

    const textToCut = value.substring(selectionStart, selectionEnd);
    if (textToCut) {
      try {
        await navigator.clipboard.writeText(textToCut);
        target.focus();
        document.execCommand('delete');
        showSnackbar('Cut to clipboard', 'success');
      } catch (err) {
        console.error('Cut failed', err);
      }
    }
    handleCloseContextMenu();
  };

  const performPaste = async () => {
    if (!contextMenu) return;
    const { target } = contextMenu;

    try {
      const textToPaste = await navigator.clipboard.readText();
      if (textToPaste) {
        target.focus();
        document.execCommand('insertText', false, textToPaste);
        showSnackbar('Pasted from clipboard', 'success');
      }
    } catch (err) {
      console.error('Paste failed', err);
      showSnackbar('Failed to paste', 'error');
    }
    handleCloseContextMenu();
  };

  const currentProfile = isEditing ? editedProfile : profile;
  const hasProfile = profile.username || profile.name;

  // Custom Styles for TextFields to match the Dark/Cyber Theme
  const textFieldSx = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: THEME.inputBg,
      color: 'white',
      WebkitTextFillColor: 'white',
      borderRadius: 2,
      transition: 'all 0.3s ease',
      '& fieldset': {
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
      '&:hover fieldset': {
        borderColor: 'rgba(255, 255, 255, 0.3)',
      },
      '&.Mui-focused': {
        backgroundColor: 'rgba(0, 229, 255, 0.05)',
        boxShadow: `0 0 0 2px rgba(0, 229, 255, 0.1)`,
        '& fieldset': {
          borderColor: THEME.primary,
          borderWidth: 1,
          boxShadow: THEME.primaryGlow,
        }
      },
      '&.Mui-disabled': {
        color: 'rgba(255,255,255, 0.7)',
        WebkitTextFillColor: 'rgba(255,255,255, 0.7)',
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: 'transparent'
        }
      }
    },
    '& .MuiInputLabel-root': {
      color: THEME.textSecondary,
      '&.Mui-focused': {
        color: THEME.primary,
      }
    },
    '& .MuiFilledInput-root': {
      backgroundColor: 'transparent',
      color: 'white',
      '&:before, &:after': {
        display: 'none'
      },
      '&.Mui-disabled': {
        backgroundColor: 'transparent'
      }
    },
    '& .MuiInputBase-input': {
      color: 'white',
      '&.Mui-disabled': {
        color: 'rgba(255,255,255,0.9)',
        WebkitTextFillColor: 'rgba(255,255,255,0.9)'
      },
      '&.Mui-readOnly': {
        color: 'rgba(255,255,255,0.9)'
      }
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'transparent',
        py: 4,
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto'
      }}
      onMouseDown={(e) => {
        if (contextMenu && !e.target.closest('.custom-context-menu')) {
          handleCloseContextMenu();
        }
      }}
    >
      <GlobalStyles styles={{
        body: {
          minHeight: '100vh',
          backgroundColor: THEME.bg,
          backgroundImage: `${THEME.bgGradient}, ${BG_PATTERN}`,
          backgroundBlendMode: 'screen',
          backgroundRepeat: 'repeat',
          backgroundSize: '180px 120px',
          color: '#ffffff',
        },
        '#root': {
          minHeight: '100vh',
        },
        '::selection': {
          backgroundColor: 'rgba(0, 229, 255, 0.3)',
          color: '#ffffff',
        },
        'MuiInputBase-input-MuiFilledInput-input.Mui-disabled': {
          color: '#e75a5aff',
          WebkitTextFillColor: '#ffffff'
        },
        '*::-webkit-scrollbar': {
          width: '8px',
        },
        '*::-webkit-scrollbar-track': {
          background: '#0a0a0a',
        },
        '*::-webkit-scrollbar-thumb': {
          background: '#333',
          borderRadius: '4px',
        },
        '*::-webkit-scrollbar-thumb:hover': {
          background: '#444',
        }
      }} />

      <Container maxWidth="md">
        <Paper
          elevation={0}
          sx={{
            borderRadius: 4,
            overflow: 'hidden',
            background: THEME.glass,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${THEME.glassBorder}`,
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
          }}
        >
          <Box
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${THEME.glassBorder}`,
              background: 'rgba(255,255,255,0.02)'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <SportsEsports sx={{ fontSize: 40, color: THEME.primary, filter: `drop-shadow(${THEME.primaryGlow})` }} />
              <Typography variant="h4" fontWeight="bold" sx={{ letterSpacing: 1, color: THEME.text }}>
                MATCHINO
              </Typography>
            </Box>
            {hasProfile && !isEditing && (
              <IconButton
                sx={{ color: 'white', '&:hover': { color: THEME.primary } }}
                onClick={handleEdit}
              >
                <Edit />
              </IconButton>
            )}
          </Box>

          <CardContent sx={{ p: 5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 5 }}>
              <Box sx={{ position: 'relative' }}>
                <Avatar
                  src={currentProfile.avatar && (/^(https?:\/\/|data:|file:\/\/\/)/.test(currentProfile.avatar)) ? currentProfile.avatar : undefined}
                  sx={{
                    width: 160,
                    height: 160,
                    border: `3px solid ${THEME.primary}`,
                    boxShadow: THEME.primaryGlow,
                    bgcolor: '#1a1a1a',
                    cursor: 'pointer'
                  }}
                  onError={(e) => {
                    e.currentTarget.src = '';
                  }}
                  onClick={handleAvatarClick}
                >
                  {currentProfile.name ? currentProfile.name[0].toUpperCase() : '?'}
                </Avatar>
                {isEditing && (
                  <IconButton
                    sx={{
                      position: 'absolute',
                      bottom: 5,
                      right: 5,
                      bgcolor: THEME.primary,
                      color: 'black',
                      '&:hover': { bgcolor: '#fff' },
                      boxShadow: THEME.primaryGlow
                    }}
                    onClick={handleAvatarSelect}
                  >
                    <PhotoCamera />
                  </IconButton>
                )}
              </Box>
            </Box>

            <Stack spacing={4}>
              <TextField
                fullWidth
                label="Display Name"
                value={currentProfile.name || ''}
                onChange={(e) => setEditedProfile({ ...editedProfile, name: e.target.value })}
                disabled={!isEditing}
                variant={isEditing ? 'outlined' : 'filled'}
                onContextMenu={handleContextMenu}
                sx={textFieldSx}
                slotProps={{ input: { readOnly: !isEditing } }}
              />

              <TextField
                fullWidth
                label="Username"
                value={currentProfile.username || ''}
                onChange={(e) => setEditedProfile({ ...editedProfile, username: e.target.value })}
                disabled={!isEditing}
                variant={isEditing ? 'outlined' : 'filled'}
                onContextMenu={handleContextMenu}
                sx={textFieldSx}
                slotProps={{ input: { readOnly: !isEditing } }}
              />

              <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.1)' }}>
                <Chip
                  label="CONNECTED ACCOUNTS"
                  sx={{
                    bgcolor: 'rgba(0, 229, 255, 0.1)',
                    color: THEME.primary,
                    fontWeight: 'bold',
                    border: `1px solid rgba(0, 229, 255, 0.2)`
                  }}
                />
              </Divider>

              <Grid container spacing={2}>
                {PLATFORMS.map((platform) => (
                  <Grid item xs={12} sm={6} key={platform.id}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        bgcolor: 'rgba(255, 3, 3, 0.02)',
                        border: '1px solid rgba(255,255,255,0.05)',
                        borderRadius: 3,
                        transition: 'all 0.2s',
                        position: 'relative',
                        overflow: 'hidden',
                        '&:hover': !isEditing && currentProfile.platforms[platform.id] ? {
                          borderColor: THEME.primary,
                          boxShadow: `inset 0 0 20px rgba(0, 229, 255, 0.05)`,
                          cursor: 'pointer',
                          transform: 'translateY(-2px)'
                        } : {}
                      }}
                      onClick={() => !isEditing && handlePlatformClick(platform)}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
                        <platform.Icon
                          style={{
                            width: 28,
                            height: 28,
                            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
                            flexShrink: 0,
                          }}
                          color={platform.color} // اگه می‌خوای رنگش هم‌خوان باشه
                        />
                        <Typography variant="subtitle2" sx={{ color: '#ccc', fontWeight: 600, letterSpacing: 0.5 }}>
                          {platform.name.toUpperCase()}
                        </Typography>
                        {!isEditing && currentProfile.platforms[platform.id] && (
                          <OpenInNew sx={{ ml: 'auto', fontSize: 16, color: THEME.primary, bgcolor: 'transparent' }} />
                        )}
                      </Box>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Not Connected"
                        value={currentProfile.platforms[platform.id] || ''}
                        onChange={(e) => {
                          const newPlatforms = { ...editedProfile.platforms };
                          newPlatforms[platform.id] = e.target.value;
                          setEditedProfile({ ...editedProfile, platforms: newPlatforms });
                        }}
                        disabled={!isEditing}
                        variant={isEditing ? 'outlined' : 'standard'}
                        onContextMenu={handleContextMenu}
                        sx={{
                          ...textFieldSx,
                          '& .MuiInputBase-input': {
                            py: 0.5,
                            fontSize: '0.95rem',
                            color: currentProfile.platforms[platform.id] ? 'white' : '#555',
                            userSelect: !isEditing ? 'none' : 'text',
                            cursor: !isEditing ? 'pointer' : 'text'
                          },
                          // تغییر رنگ به حالت غیرفعال
                          '& .Mui-disabled': {
                            color: 'rgba(255,255,255,0.9)',
                            WebkitTextFillColor: 'rgba(255,255,255,0.9)'
                          },
                          '& .MuiInput-underline:before': { borderBottom: 'none' },
                          '& .MuiInput-underline:after': { borderBottom: 'none' },
                          '& .MuiInput-underline:hover:not(.Mui-disabled):before': { borderBottom: 'none' }
                        }}
                        slotProps={{
                          input: {
                            readOnly: !isEditing,
                            disableUnderline: !isEditing,
                          }
                        }}
                      />
                    </Paper>
                  </Grid>
                ))}
              </Grid>

              {isEditing && (
                <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 4 }}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<Save />}
                    onClick={handleSave}
                    sx={{
                      minWidth: 140,
                      bgcolor: THEME.primary,
                      color: 'black',
                      fontWeight: 'bold',
                      boxShadow: THEME.primaryGlow,
                      '&:hover': { bgcolor: '#fff' }
                    }}
                  >
                    Save
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    startIcon={<Cancel />}
                    onClick={handleCancel}
                    sx={{
                      minWidth: 140,
                      borderColor: 'rgba(255,255,255,0.3)',
                      color: 'white',
                      '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.05)' }
                    }}
                  >
                    Cancel
                  </Button>
                </Stack>
              )}

              {!hasProfile && !isEditing && (
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  onClick={handleEdit}
                  sx={{
                    mt: 2,
                    bgcolor: THEME.primary,
                    color: 'black',
                    fontWeight: 'bold',
                    py: 1.5,
                    boxShadow: THEME.primaryGlow,
                    '&:hover': { bgcolor: '#fff' }
                  }}
                >
                  INITIALIZE PROFILE
                </Button>
              )}
            </Stack>
          </CardContent>
        </Paper>
      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          sx={{
            width: '100%',
            bgcolor: '#1a1a1a',
            color: 'white',
            border: `1px solid ${snackbar.severity === 'success' ? THEME.primary : '#ff4444'}`,
            '& .MuiAlert-icon': { color: snackbar.severity === 'success' ? THEME.primary : '#ff4444' }
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {contextMenu && (
        <ClickAwayListener onClickAway={handleCloseContextMenu}>
          <Paper
            className="custom-context-menu"
            elevation={24}
            sx={{
              position: 'fixed',
              top: contextMenu.mouseY,
              left: contextMenu.mouseX,
              zIndex: 9999,
              bgcolor: '#151515',
              color: 'white',
              minWidth: 180,
              borderRadius: 2,
              py: 1,
              border: `1px solid rgba(255,255,255,0.1)`,
              boxShadow: '0 10px 30px rgba(0,0,0,0.8)',
              pointerEvents: 'auto',
            }}
            onMouseDown={(e) => e.preventDefault()}
          >
            <MenuItem
              onClick={performCut}
              disabled={!contextMenu.hasSelection}
              sx={{
                fontSize: '0.9rem',
                '&:hover': { bgcolor: 'rgba(0, 229, 255, 0.15)', color: THEME.primary },
                '&.Mui-disabled': { opacity: 0.3, color: 'white' }
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
                <ContentCut fontSize="small" />
              </ListItemIcon>
              <ListItemText>Cut</ListItemText>
              <Typography variant="caption" sx={{ opacity: 0.5 }}>Ctrl+X</Typography>
            </MenuItem>

            <MenuItem
              onClick={performCopy}
              disabled={!contextMenu.hasSelection}
              sx={{
                fontSize: '0.9rem',
                '&:hover': { bgcolor: 'rgba(0, 229, 255, 0.15)', color: THEME.primary },
                '&.Mui-disabled': { opacity: 0.3, color: 'white' }
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
                <ContentCopy fontSize="small" />
              </ListItemIcon>
              <ListItemText>Copy</ListItemText>
              <Typography variant="caption" sx={{ opacity: 0.5 }}>Ctrl+C</Typography>
            </MenuItem>

            <MenuItem
              onClick={performPaste}
              sx={{
                fontSize: '0.9rem',
                '&:hover': { bgcolor: 'rgba(0, 229, 255, 0.15)', color: THEME.primary }
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
                <ContentPaste fontSize="small" />
              </ListItemIcon>
              <ListItemText>Paste</ListItemText>
              <Typography variant="caption" sx={{ opacity: 0.5 }}>Ctrl+V</Typography>
            </MenuItem>
          </Paper>
        </ClickAwayListener>
      )}
    </Box>
  );
}

export default App;