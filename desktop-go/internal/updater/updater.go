package updater

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"time"

	"github.com/clan1/desktop/internal/models"
)

const (
	AppVersionName = "2.15"
	AppVersionCode = 21
)

func CheckUpdate(serverURL string) models.UpdateCheckResponse {
	cleanURL := strings.TrimRight(strings.TrimSpace(serverURL), "/")
	if cleanURL == "" {
		return models.UpdateCheckResponse{
			OK:                 false,
			Platform:           "windows",
			CurrentVersion:     AppVersionName,
			CurrentVersionCode: AppVersionCode,
			VersionName:        AppVersionName,
			VersionCode:        AppVersionCode,
			Error:              "Set your Vercel Update Server URL in Settings to enable live updates.",
		}
	}

	endpoint := fmt.Sprintf(
		"%s/api/update?platform=windows&versionCode=%d&version=%s&t=%d",
		cleanURL,
		AppVersionCode,
		url.QueryEscape(AppVersionName),
		time.Now().Unix(),
	)

	client := &http.Client{Timeout: 12 * time.Second}
	resp, err := client.Get(endpoint)
	if err != nil {
		return models.UpdateCheckResponse{
			OK:                 false,
			Platform:           "windows",
			CurrentVersion:     AppVersionName,
			CurrentVersionCode: AppVersionCode,
			Error:              "Could not reach update backend: " + err.Error(),
		}
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return models.UpdateCheckResponse{
			OK:                 false,
			Platform:           "windows",
			CurrentVersion:     AppVersionName,
			CurrentVersionCode: AppVersionCode,
			Error:              fmt.Sprintf("Update server returned HTTP %d", resp.StatusCode),
		}
	}

	var parsed models.UpdateCheckResponse
	if err := json.NewDecoder(resp.Body).Decode(&parsed); err != nil {
		return models.UpdateCheckResponse{
			OK:                 false,
			Platform:           "windows",
			CurrentVersion:     AppVersionName,
			CurrentVersionCode: AppVersionCode,
			Error:              "Invalid update response JSON",
		}
	}
	if parsed.CurrentVersion == "" {
		parsed.CurrentVersion = AppVersionName
	}
	if parsed.CurrentVersionCode == 0 {
		parsed.CurrentVersionCode = AppVersionCode
	}
	return parsed
}

func DownloadAndApplyWindowsUpdate(downloadURL, expectedSHA256 string) (string, error) {
	if runtime.GOOS != "windows" {
		return "", errors.New("self-update apply is supported on Windows EXE builds")
	}
	if strings.TrimSpace(downloadURL) == "" {
		return "", errors.New("missing downloadUrl from update backend")
	}

	exePath, err := os.Executable()
	if err != nil {
		return "", err
	}
	tempDir := os.TempDir()
	stagedExe := filepath.Join(tempDir, "Clan1-Windows-update.exe")

	client := &http.Client{Timeout: 120 * time.Second}
	resp, err := client.Get(downloadURL)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return "", fmt.Errorf("download failed with HTTP %d", resp.StatusCode)
	}

	out, err := os.Create(stagedExe)
	if err != nil {
		return "", err
	}
	hasher := sha256.New()
	if _, err := io.Copy(io.MultiWriter(out, hasher), resp.Body); err != nil {
		out.Close()
		return "", err
	}
	out.Close()

	if expectedSHA256 != "" {
		got := hex.EncodeToString(hasher.Sum(nil))
		if !strings.EqualFold(got, strings.TrimSpace(expectedSHA256)) {
			_ = os.Remove(stagedExe)
			return "", fmt.Errorf("SHA-256 mismatch: expected %s got %s", expectedSHA256, got)
		}
	}

	batPath := filepath.Join(tempDir, "clan1-apply-update.cmd")
	script := fmt.Sprintf(
		"@echo off\r\ntimeout /t 2 /nobreak >nul\r\ncopy /Y \"%s\" \"%s\" >nul\r\nstart \"\" \"%s\"\r\ndel \"%%~f0\"\r\n",
		stagedExe, exePath, exePath,
	)
	if err := os.WriteFile(batPath, []byte(script), 0o644); err != nil {
		return "", err
	}

	cmd := exec.Command("cmd.exe", "/C", batPath)
	if err := cmd.Start(); err != nil {
		return "", err
	}
	return stagedExe, nil
}
