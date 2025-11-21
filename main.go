package main

import (
	"embed"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/windows"
)

//go:embed all:frontend/dist
var assets embed.FS

func main() {
	// Create an instance of the app structure
	app := NewApp()

	// Create application with options
	err := wails.Run(&options.App{
		Title:     "Matchino - Gamer Profile Manager",
		Width:     1200,
		Height:    840,
		MinWidth:  1200,
		MinHeight: 840,
		AssetServer: &assetserver.Options{
			Assets: assets,
		},
		Windows: &windows.Options{
			CustomTheme: &windows.ThemeSettings{
				DarkModeTitleBar:   windows.RGB(10, 10, 10),
				DarkModeTitleText:  windows.RGB(255, 255, 255),
				DarkModeBorder:     windows.RGB(0, 229, 255),
				LightModeTitleBar:  windows.RGB(245, 247, 250),
				LightModeTitleText: windows.RGB(26, 26, 26),
				LightModeBorder:    windows.RGB(0, 136, 204),
			},
			DisableWindowIcon:    true,
			WebviewIsTransparent: false,
		},
		BackgroundColour: &options.RGBA{R: 10, G: 10, B: 10, A: 1},

		OnStartup: app.startup,
		Bind: []interface{}{
			app,
		},
	})

	if err != nil {
		println("Error:", err.Error())
	}
}
