package main

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strings"

	"github.com/wailsapp/mimetype"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// App struct
type App struct {
	ctx context.Context
}

// Profile represents a gamer profile
type Profile struct {
	Username  string            `json:"username"`
	Name      string            `json:"name"`
	Avatar    string            `json:"avatar"`
	Platforms map[string]string `json:"platforms"`
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// GetProfile loads the user profile from disk
func (a *App) GetProfile() (*Profile, error) {
	homeDir, err := os.UserHomeDir()
	if err != nil {
		return nil, err
	}

	profilePath := filepath.Join(homeDir, ".matchino", "profile.json")

	// If file doesn't exist, return empty profile
	if _, err := os.Stat(profilePath); os.IsNotExist(err) {
		return &Profile{
			Platforms: make(map[string]string),
		}, nil
	}

	data, err := os.ReadFile(profilePath)
	if err != nil {
		return nil, err
	}

	var profile Profile
	if err := json.Unmarshal(data, &profile); err != nil {
		return nil, err
	}

	return &profile, nil
}

// SaveProfile saves the user profile to disk
func (a *App) SaveProfile(profile Profile) error {
	homeDir, err := os.UserHomeDir()
	if err != nil {
		return err
	}

	matchinoDIr := filepath.Join(homeDir, ".matchino")
	if err := os.MkdirAll(matchinoDIr, 0755); err != nil {
		return err
	}

	profilePath := filepath.Join(matchinoDIr, "profile.json")
	data, err := json.Marshal(profile)
	if err != nil {
		return err
	}

	return os.WriteFile(profilePath, data, 0644)
}

// OpenPlatformLink opens a platform URL in the default browser
func (a *App) OpenPlatformLink(url string) {
	runtime.BrowserOpenURL(a.ctx, url)
}

// SelectAvatar opens a file dialog to select an avatar image
func (a *App) SelectAvatar() (string, error) {
	file, err := runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "Select Avatar Image",
		Filters: []runtime.FileFilter{
			{
				DisplayName: "Images (*.png;*.jpg;*.jpeg;*.gif)",
				Pattern:     "*.png;*.jpg;*.jpeg;*.gif",
			},
		},
	})

	return file, err
}

// ReadImageAsDataURI reads an image file and returns a data URI string
func (a *App) ReadImageAsDataURI(path string) (string, error) {
	if path == "" {
		return "", errors.New("empty path")
	}
	data, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}
	mt := mimetype.Detect(data)
	if mt == nil || !strings.HasPrefix(mt.String(), "image/") {
		return "", errors.New("unsupported mime type")
	}
	b64 := base64.StdEncoding.EncodeToString(data)
	return "data:" + mt.String() + ";base64," + b64, nil
}

// SetTheme changes the window theme (dark or light)
func (a *App) SetTheme(isDark bool) error {
	if isDark {
		runtime.WindowSetBackgroundColour(a.ctx, 10, 10, 10, 255)
		runtime.WindowSetDarkTheme(a.ctx)
	} else {
		runtime.WindowSetBackgroundColour(a.ctx, 245, 247, 250, 255)
		runtime.WindowSetLightTheme(a.ctx);
	}
	return nil
}
