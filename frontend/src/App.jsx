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
  ContentPaste,
  LightMode,
  DarkMode
} from '@mui/icons-material';
import { SiSteam, SiDiscord, SiTelegram } from "react-icons/si";

// --- بازگرداندن ایمپورت‌های اصلی Wails ---
import { GetProfile, SaveProfile, SelectAvatar, OpenPlatformLink, ReadImageAsDataURI, SetTheme } from '../wailsjs/go/main/App';

// --- بازگرداندن ایمپورت‌های اصلی تصاویر ---


const PLATFORMS = [
  { id: 'steam', name: 'Steam', color: '#00ADEE', Icon: SiSteam, baseUrl: 'https://steamcommunity.com/id/' },
  { id: 'discord', name: 'Discord', color: '#5865f2', Icon: SiDiscord, baseUrl: 'https://discord.com/users/' },
  { id: 'telegram', name: 'Telegram', color: '#0088cc', Icon: SiTelegram, baseUrl: 'https://t.me/' },
];

// Theme Colors - تم مدرن و نئونی
const DARK_THEME = {
  bg: '#0a0a0a',
  bgGradient: 'radial-gradient(circle at 30% 20%, rgba(205, 23, 23, 0.03) 0%, rgba(0,0,0,0) 60%)',
  glass: 'rgba(20, 20, 20, 0.7)',
  glassBorder: 'rgba(255, 255, 255, 0.08)',
  primary: '#00e5ff',
  primaryGlow: '0 0 15px rgba(0, 229, 255, 0.4)',
  text: '#ffffff',
  textSecondary: '#a0a0a0',
  inputBg: 'rgba(255, 255, 255, 0.03)',
  avatarBg: '#1a1a1a',
  platformBg: 'rgba(255, 3, 3, 0.02)',
  snackbarBg: '#1a1a1a',
  contextMenuBg: '#151515',
};

const LIGHT_THEME = {
  bg: '#f5f7fa',
  bgGradient: 'radial-gradient(circle at 30% 20%, rgba(0, 229, 255, 0.08) 0%, rgba(255,255,255,0) 60%)',
  glass: 'rgba(255, 255, 255, 0.85)',
  glassBorder: 'rgba(0, 0, 0, 0.08)',
  primary: '#0088cc',
  primaryGlow: '0 0 15px rgba(0, 136, 204, 0.3)',
  text: '#1a1a1a',
  textSecondary: '#666666',
  inputBg: 'rgba(0, 0, 0, 0.02)',
  avatarBg: '#e0e0e0',
  platformBg: 'rgba(0, 136, 204, 0.03)',
  snackbarBg: '#ffffff',
  contextMenuBg: '#ffffff',
};

const getDarkControllerSVG = () => encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100" viewBox="0 0 140 90" fill="none">
  <path d="M35 45c0-14 12-26 26-26h18c14 0 26 12 26 26 0 12-7 24-18 24l-12-6H65l-12 6c-11 0-18-12-18-24z"
        stroke="rgba(0, 229, 255, 0.85)" stroke-width="2.2" opacity="0.2" fill="none" />
  <rect x="42" y="38" width="18" height="18" rx="3" stroke="rgba(0, 229, 255, 0.85)" opacity="0.2"/>
  <rect x="48" y="34" width="6" height="26" rx="2" fill="rgba(0, 229, 255, 0.85)" opacity="0.2"/>
  <rect x="37" y="43" width="26" height="6" rx="2" fill="rgba(0, 229, 255, 0.85)" opacity="0.2"/>
  <circle cx="95" cy="38" r="5" fill="rgba(0, 229, 255, 0.85)" opacity="0.2"/>
  <circle cx="105" cy="48" r="5" fill="rgba(0, 229, 255, 0.85)" opacity="0.2"/>
  <circle cx="95" cy="58" r="5" fill="rgba(0, 229, 255, 0.85)" opacity="0.2"/>
  <circle cx="85" cy="48" r="5" fill="rgba(0, 229, 255, 0.85)" opacity="0.2"/>
</svg>`
);

const getLightControllerSVG = () => encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100" viewBox="0 0 140 90" fill="none">
  <path d="M35 45c0-14 12-26 26-26h18c14 0 26 12 26 26 0 12-7 24-18 24l-12-6H65l-12 6c-11 0-18-12-18-24z"
        stroke="rgba(0, 136, 204, 0.9)" stroke-width="2.2" opacity="0.2" fill="none" />
  <rect x="42" y="38" width="18" height="18" rx="3" stroke="rgba(0, 136, 204, 0.9)" opacity="0.2"/>
  <rect x="48" y="34" width="6" height="26" rx="2" fill="rgba(0, 136, 204, 0.9)" opacity="0.2"/>
  <rect x="37" y="43" width="26" height="6" rx="2" fill="rgba(0, 136, 204, 0.9)" opacity="0.2"/>
  <circle cx="95" cy="38" r="5" fill="rgba(0, 136, 204, 0.9)" opacity="0.2"/>
  <circle cx="105" cy="48" r="5" fill="rgba(0, 136, 204, 0.9)" opacity="0.2"/>
  <circle cx="95" cy="58" r="5" fill="rgba(0, 136, 204, 0.9)" opacity="0.2"/>
  <circle cx="85" cy="48" r="5" fill="rgba(0, 136, 204, 0.9)" opacity="0.2"/>
</svg>`
);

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
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isThemeTransitioning, setIsThemeTransitioning] = useState(false);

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
        } catch (e) { }
        setEditedProfile((prev) => ({ ...(prev ?? profile), avatar: file }));
        return;
      }
    } catch (error) {
      console.error('Failed to select avatar:', error);
    }
    // try {
    //   const url = await new Promise((resolve) => {
    //     const input = document.createElement('input');
    //     input.type = 'file';
    //     input.accept = 'image/*';
    //     input.onchange = () => {
    //       const f = input.files && input.files[0];
    //       if (!f) {
    //         resolve(null);
    //         return;
    //       }
    //       const reader = new FileReader();
    //       reader.onload = () => resolve(reader.result);
    //       reader.onerror = () => resolve(null);
    //       reader.readAsDataURL(f);
    //     };
    //     input.click();
    //   });
    //   if (url) {
    //     setEditedProfile((prev) => ({ ...(prev ?? profile), avatar: url }));
    //   }
    // } catch (err) {}
  };

  const handleAvatarClick = async () => {
    if (isEditing) {
      setEditedProfile({ ...profile });
      setIsEditing(true);
      await handleAvatarSelect();
    }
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

  const toggleTheme = async () => {
    setIsThemeTransitioning(true);
    const newTheme = !isDarkMode;

    setTimeout(() => {
      setIsDarkMode(newTheme);
      setTimeout(async () => {
        setIsThemeTransitioning(false)
        try {
          await SetTheme(newTheme);
        } catch (err) {
          console.error('Failed to set theme:', err);
        }
      }, 350);

    }, 100);
  };

  const currentProfile = isEditing ? editedProfile : profile;
  const hasProfile = profile.username || profile.name;
  const THEME = isDarkMode ? DARK_THEME : LIGHT_THEME;
  const BG_PATTERN = `url("data:image/svg+xml,${isDarkMode ? getDarkControllerSVG() : getLightControllerSVG()}")`;

  // Custom Styles for TextFields to match the Dark/Cyber Theme
  const textFieldSx = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: THEME.inputBg,
      color: THEME.text,
      WebkitTextFillColor: THEME.text,
      borderRadius: 2,
      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      '& fieldset': {
        borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      },
      '&:hover fieldset': {
        borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
      },
      '&.Mui-focused': {
        backgroundColor: isDarkMode ? 'rgba(0, 229, 255, 0.05)' : 'rgba(0, 136, 204, 0.05)',
        boxShadow: `0 0 0 2px ${isDarkMode ? 'rgba(0, 229, 255, 0.1)' : 'rgba(0, 136, 204, 0.1)'}`,
        '& fieldset': {
          borderColor: THEME.primary,
          borderWidth: 1,
          boxShadow: THEME.primaryGlow,
        }
      },
      '&.Mui-disabled': {
        color: isDarkMode ? 'rgba(255,255,255, 0.7)' : 'rgba(0,0,0, 0.7)',
        WebkitTextFillColor: isDarkMode ? 'rgba(255,255,255, 0.7)' : 'rgba(0,0,0, 0.7)',
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: 'transparent'
        }
      }
    },
    '& .MuiInputLabel-root': {
      color: THEME.textSecondary,
      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      '&.Mui-focused': {
        color: THEME.primary,
      }
    },
    '& .MuiFilledInput-root': {
      backgroundColor: 'transparent',
      color: THEME.text,
      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      '&:before, &:after': {
        display: 'none'
      },
      '&.Mui-disabled': {
        backgroundColor: 'transparent'
      }
    },
    '& .MuiInputBase-input': {
      color: THEME.text,
      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      '&.Mui-disabled': {
        color: isDarkMode ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.9)',
        WebkitTextFillColor: isDarkMode ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.9)'
      },
      '&.Mui-readOnly': {
        color: isDarkMode ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.9)'
      }
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'transparent',
        py: 4,
        color: THEME.text,
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
        opacity: isThemeTransitioning ? 0.3 : 1,
        transform: isThemeTransitioning ? 'scale(0.98)' : 'scale(1)',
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
          backgroundBlendMode: isDarkMode ? 'screen' : 'multiply',
          backgroundRepeat: 'repeat',
          backgroundSize: '180px 120px',
          color: THEME.text,
          transition: 'background-color 0.8s cubic-bezier(0.4, 0, 0.2, 1), background-image 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
        },
        '#root': {
          minHeight: '100vh',
        },
        '::selection': {
          backgroundColor: isDarkMode ? 'rgba(0, 229, 255, 0.3)' : 'rgba(0, 136, 204, 0.3)',
          color: THEME.text,
        },
        '*::-webkit-scrollbar': {
          width: '8px',
        },
        '*::-webkit-scrollbar-track': {
          background: THEME.bg,
          transition: 'background 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
        },
        '*::-webkit-scrollbar-thumb': {
          background: isDarkMode ? '#333' : '#ccc',
          borderRadius: '4px',
          transition: 'background 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
        },
        '*::-webkit-scrollbar-thumb:hover': {
          background: isDarkMode ? '#444' : '#aaa',
        }
      }} />

      <Container maxWidth="md" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <Paper
          elevation={0}
          sx={{
            borderRadius: 4,
            overflow: 'hidden',
            background: THEME.glass,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${THEME.glassBorder}`,
            boxShadow: isDarkMode ? '0 20px 50px rgba(0,0,0,0.5)' : '0 20px 50px rgba(0,0,0,0.15)',
            width: '100%',
            transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <Box
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${THEME.glassBorder}`,
              background: isDarkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)',
              transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <SportsEsports sx={{ fontSize: 40, color: THEME.primary, filter: `drop-shadow(${THEME.primaryGlow})`, transition: 'all 0.6s ease' }} />
              <Typography variant="h4" fontWeight="bold" sx={{ letterSpacing: 1, color: THEME.text, transition: 'color 0.6s ease' }}>
                MATCHINO
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton
                onClick={toggleTheme}
                sx={{
                  color: THEME.text,
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  transform: isThemeTransitioning ? 'rotate(180deg) scale(0.8)' : 'rotate(0deg) scale(1)',
                  '&:hover': {
                    color: THEME.primary,
                    transform: 'rotate(20deg) scale(1.1)',
                  }
                }}
              >
                {isDarkMode ? <LightMode /> : <DarkMode />}
              </IconButton>
              {hasProfile && !isEditing && (
                <IconButton
                  sx={{ color: THEME.text, transition: 'color 0.6s ease', '&:hover': { color: THEME.primary } }}
                  onClick={handleEdit}
                >
                  <Edit />
                </IconButton>
              )}
            </Box>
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
                    bgcolor: THEME.avatarBg,
                    cursor: isEditing ? 'pointer' : 'default',
                    transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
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
                value={currentProfile?.name || ''}
                onChange={(e) => setEditedProfile(prev => ({ ...(prev || profile), name: e.target.value }))}
                disabled={!isEditing}
                variant={isEditing ? 'outlined' : 'filled'}
                onContextMenu={handleContextMenu}
                sx={textFieldSx}
                slotProps={{ input: { readOnly: !isEditing } }}
              />

              <TextField
                fullWidth
                label="Username"
                value={currentProfile?.username || ''}
                onChange={(e) => setEditedProfile(prev => ({ ...(prev || profile), username: e.target.value }))}
                disabled={!isEditing}
                variant={isEditing ? 'outlined' : 'filled'}
                onContextMenu={handleContextMenu}
                sx={textFieldSx}
                slotProps={{ input: { readOnly: !isEditing } }}
              />

              <Divider sx={{ my: 2, borderColor: THEME.glassBorder, transition: 'all 0.6s ease' }}>
                <Chip
                  label="CONNECTED ACCOUNTS"
                  sx={{
                    bgcolor: isDarkMode ? 'rgba(0, 229, 255, 0.1)' : 'rgba(0, 136, 204, 0.1)',
                    color: THEME.primary,
                    fontWeight: 'bold',
                    border: `1px solid ${THEME.primary}`,
                    transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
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
                        bgcolor: THEME.platformBg,
                        border: `1px solid ${THEME.glassBorder}`,
                        borderRadius: 3,
                        transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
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
                        <Typography variant="subtitle2" sx={{ color: THEME.textSecondary, fontWeight: 600, letterSpacing: 0.5, transition: 'color 0.6s ease' }}>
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
                        value={currentProfile?.platforms?.[platform.id] || ''}
                        onChange={(e) => {
                          setEditedProfile(prev => {
                            const current = prev || profile;
                            const newPlatforms = { ...(current.platforms || {}) };
                            newPlatforms[platform.id] = e.target.value;
                            return { ...current, platforms: newPlatforms };
                          });
                        }}
                        disabled={!isEditing}
                        variant={isEditing ? 'outlined' : 'standard'}
                        onContextMenu={handleContextMenu}
                        sx={{
                          ...textFieldSx,
                          '& .MuiInputBase-input': {
                            py: 0.5,
                            fontSize: '0.95rem',
                            color: currentProfile?.platforms?.[platform.id] ? THEME.text : THEME.textSecondary,
                            userSelect: !isEditing ? 'none' : 'text',
                            cursor: !isEditing ? 'pointer' : 'text',
                            transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                          },
                          '& .Mui-disabled': {
                            color: isDarkMode ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.9)',
                            WebkitTextFillColor: isDarkMode ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.9)'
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
            bgcolor: THEME.snackbarBg,
            color: THEME.text,
            border: `1px solid ${snackbar.severity === 'success' ? THEME.primary : '#ff4444'}`,
            '& .MuiAlert-icon': { color: snackbar.severity === 'success' ? THEME.primary : '#ff4444' },
            transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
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
              bgcolor: THEME.contextMenuBg,
              color: THEME.text,
              minWidth: 180,
              borderRadius: 2,
              py: 1,
              border: `1px solid ${THEME.glassBorder}`,
              boxShadow: isDarkMode ? '0 10px 30px rgba(0,0,0,0.8)' : '0 10px 30px rgba(0,0,0,0.2)',
              pointerEvents: 'auto',
              transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
            onMouseDown={(e) => e.preventDefault()}
          >
            <MenuItem
              onClick={performCut}
              disabled={!contextMenu.hasSelection}
              sx={{
                fontSize: '0.9rem',
                color: THEME.text,
                '&:hover': { bgcolor: isDarkMode ? 'rgba(0, 229, 255, 0.15)' : 'rgba(0, 136, 204, 0.15)', color: THEME.primary },
                '&.Mui-disabled': { opacity: 0.3 },
                transition: 'all 0.3s ease',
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
                color: THEME.text,
                '&:hover': { bgcolor: isDarkMode ? 'rgba(0, 229, 255, 0.15)' : 'rgba(0, 136, 204, 0.15)', color: THEME.primary },
                '&.Mui-disabled': { opacity: 0.3 },
                transition: 'all 0.3s ease',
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
                color: THEME.text,
                '&:hover': { bgcolor: isDarkMode ? 'rgba(0, 229, 255, 0.15)' : 'rgba(0, 136, 204, 0.15)', color: THEME.primary },
                transition: 'all 0.3s ease',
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