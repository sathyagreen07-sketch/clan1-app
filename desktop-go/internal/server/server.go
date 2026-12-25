package server

import (
	"encoding/json"
	"io/fs"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/clan1/desktop/internal/models"
	"github.com/clan1/desktop/internal/store"
	"github.com/clan1/desktop/internal/ui"
	"github.com/clan1/desktop/internal/updater"
)

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func NewMux(st *store.Store) http.Handler {
	mux := http.NewServeMux()
	staticSub, _ := fs.Sub(ui.StaticFS, "static")
	fileSrv := http.StripPrefix("/static/", http.FileServer(http.FS(staticSub)))

	mux.Handle("/static/", fileSrv)

	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		data, err := fs.ReadFile(staticSub, "index.html")
		if err != nil {
			http.Error(w, "Missing embedded UI", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		_, _ = w.Write(data)
	})

	mux.HandleFunc("/api/state", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, st.Snapshot())
	})

	mux.HandleFunc("/api/config", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "POST required"})
			return
		}
		var cfg models.AppConfig
		if err := json.NewDecoder(r.Body).Decode(&cfg); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		updated := st.UpdateConfig(cfg)
		writeJSON(w, http.StatusOK, updated)
	})

	mux.HandleFunc("/api/members", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "POST required"})
			return
		}
		var body struct {
			Name       string `json:"name"`
			Relation   string `json:"relation"`
			Generation int    `json:"generation"`
			City       string `json:"city"`
			Country    string `json:"country"`
			ParentID   string `json:"parentId"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		if strings.TrimSpace(body.Name) != "" {
			st.AddMember(body.Name, body.Relation, body.City, body.Country, body.Generation, body.ParentID)
		}
		writeJSON(w, http.StatusOK, st.Snapshot())
	})

	mux.HandleFunc("/api/cousins50", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "POST required"})
			return
		}
		st.SeedFiftyCousins()
		writeJSON(w, http.StatusOK, st.Snapshot())
	})

	mux.HandleFunc("/api/events", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "POST required"})
			return
		}
		var body struct {
			Title       string `json:"title"`
			Year        string `json:"year"`
			Category    string `json:"category"`
			Place       string `json:"place"`
			Description string `json:"description"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		if strings.TrimSpace(body.Title) != "" {
			st.AddEvent(body.Title, body.Year, body.Category, body.Place, body.Description)
		}
		writeJSON(w, http.StatusOK, st.Snapshot())
	})

	mux.HandleFunc("/api/messages", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "POST required"})
			return
		}
		var body struct {
			CircleID string `json:"circleId"`
			Text     string `json:"text"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		if strings.TrimSpace(body.Text) != "" {
			st.SendMessage(body.CircleID, body.Text)
		}
		writeJSON(w, http.StatusOK, st.Snapshot())
	})

	mux.HandleFunc("/api/posts", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "POST required"})
			return
		}
		var body struct {
			CircleID string `json:"circleId"`
			Text     string `json:"text"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		if strings.TrimSpace(body.Text) != "" {
			st.CreatePost(body.CircleID, body.Text)
		}
		writeJSON(w, http.StatusOK, st.Snapshot())
	})

	mux.HandleFunc("/api/posts/like", func(w http.ResponseWriter, r *http.Request) {
		var body struct {
			PostID string `json:"postId"`
		}
		_ = json.NewDecoder(r.Body).Decode(&body)
		if body.PostID != "" {
			st.ToggleLike(body.PostID)
		}
		writeJSON(w, http.StatusOK, st.Snapshot())
	})

	mux.HandleFunc("/api/update/check", func(w http.ResponseWriter, r *http.Request) {
		snap := st.Snapshot()
		res := updater.CheckUpdate(snap.Config.UpdateServerURL)
		writeJSON(w, http.StatusOK, res)
	})

	mux.HandleFunc("/api/update/apply", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "POST required"})
			return
		}
		var body struct {
			DownloadURL string `json:"downloadUrl"`
			SHA256      string `json:"sha256"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		staged, err := updater.DownloadAndApplyWindowsUpdate(body.DownloadURL, body.SHA256)
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusOK, map[string]string{"status": "updating", "staged": staged})
		go func() {
			time.Sleep(400 * time.Millisecond)
			os.Exit(0)
		}()
	})

	return mux
}
