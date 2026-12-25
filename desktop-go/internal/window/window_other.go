//go:build !windows

package window

import "os/exec"

func LaunchDesktopWindow(appURL string) error {
	return exec.Command("xdg-open", appURL).Start()
}
