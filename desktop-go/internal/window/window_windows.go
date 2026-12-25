//go:build windows

package window

import (
	"os"
	"os/exec"
	"path/filepath"
)

func findAppBrowser() string {
	candidates := []string{
		filepath.Join(os.Getenv("ProgramFiles(x86)"), "Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join(os.Getenv("ProgramFiles"), "Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join(os.Getenv("LocalAppData"), "Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join(os.Getenv("ProgramFiles"), "Google", "Chrome", "Application", "chrome.exe"),
		filepath.Join(os.Getenv("ProgramFiles(x86)"), "Google", "Chrome", "Application", "chrome.exe"),
	}
	for _, p := range candidates {
		if p != "" {
			if _, err := os.Stat(p); err == nil {
				return p
			}
		}
	}
	return ""
}

// LaunchDesktopWindow opens a standalone Windows desktop app window (Edge/Chrome --app mode)
// pointing at the embedded Go HTTP app server and blocks until that app window exits.
func LaunchDesktopWindow(appURL string) error {
	browserExe := findAppBrowser()
	if browserExe == "" {
		return exec.Command("rundll32", "url.dll,FileProtocolHandler", appURL).Start()
	}

	profileDir := filepath.Join(os.TempDir(), "Clan1WindowsAppProfile")
	_ = os.MkdirAll(profileDir, 0o755)

	cmd := exec.Command(
		browserExe,
		"--app="+appURL,
		"--window-size=1420,900",
		"--user-data-dir="+profileDir,
		"--no-first-run",
		"--disable-extensions",
	)
	return cmd.Run()
}
