package store

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"github.com/clan1/desktop/internal/crypto"
	"github.com/clan1/desktop/internal/models"
	"github.com/clan1/desktop/internal/updater"
)

type Store struct {
	mu        sync.RWMutex
	dataPath  string
	state     models.WorkspaceState
}

func NewStore() *Store {
	baseDir, err := os.UserConfigDir()
	if err != nil || baseDir == "" {
		baseDir = os.TempDir()
	}
	appDir := filepath.Join(baseDir, "Clan1")
	_ = os.MkdirAll(appDir, 0o755)
	dataPath := filepath.Join(appDir, "workspace.json")

	defaultUpdateURL := strings.TrimSpace(os.Getenv("CLAN1_UPDATE_SERVER_URL"))
	if defaultUpdateURL == "" {
		defaultUpdateURL = "https://go-backend-three.vercel.app"
	}
	defaultCfg := models.AppConfig{
		UpdateServerURL: defaultUpdateURL,
		SupabaseURL:     os.Getenv("CLAN1_SUPABASE_URL"),
		SupabaseAnonKey: os.Getenv("CLAN1_SUPABASE_ANON_KEY"),
	}

	s := &Store{
		dataPath: dataPath,
		state:    models.SeedState(defaultCfg, updater.AppVersionName, updater.AppVersionCode),
	}
	s.load()
	return s
}

func (s *Store) load() {
	raw, err := os.ReadFile(s.dataPath)
	if err != nil {
		s.saveLocked()
		return
	}
	var loaded models.WorkspaceState
	if err := json.Unmarshal(raw, &loaded); err == nil && len(loaded.People) > 0 {
		loaded.AppVersion = updater.AppVersionName
		loaded.VersionCode = updater.AppVersionCode
		if loaded.Config.UpdateServerURL == "" && os.Getenv("CLAN1_UPDATE_SERVER_URL") != "" {
			loaded.Config.UpdateServerURL = os.Getenv("CLAN1_UPDATE_SERVER_URL")
		}
		s.state = loaded
	}
}

func (s *Store) saveLocked() {
	data, err := json.MarshalIndent(s.state, "", "  ")
	if err != nil {
		return
	}
	_ = os.WriteFile(s.dataPath, data, 0o644)
}

func (s *Store) Snapshot() models.WorkspaceState {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.state
}

func (s *Store) UpdateConfig(cfg models.AppConfig) models.AppConfig {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.state.Config.UpdateServerURL = strings.TrimRight(strings.TrimSpace(cfg.UpdateServerURL), "/")
	s.state.Config.SupabaseURL = strings.TrimRight(strings.TrimSpace(cfg.SupabaseURL), "/")
	s.state.Config.SupabaseAnonKey = strings.TrimSpace(cfg.SupabaseAnonKey)
	s.saveLocked()
	return s.state.Config
}

func (s *Store) AddMember(name, relation, city, country string, generation int, parentID string) models.Person {
	s.mu.Lock()
	defer s.mu.Unlock()
	parts := strings.Fields(name)
	initials := "C1"
	if len(parts) > 0 {
		initials = strings.ToUpper(string([]rune(parts[0])[0]))
		if len(parts) > 1 {
			initials += strings.ToUpper(string([]rune(parts[1])[0]))
		}
	}
	bg := "#2D6A4F"
	if generation <= 1 {
		bg = "#6D4C41"
	} else if generation >= 3 {
		bg = "#E07A5F"
	}
	var parents []string
	if parentID != "" {
		parents = []string{parentID}
	}
	p := models.Person{
		ID:                    fmt.Sprintf("ph-%d", time.Now().UnixMilli()),
		Name:                  strings.TrimSpace(name),
		IsPlaceholder:         true,
		Gender:                "M",
		BirthYear:             2000,
		Generation:            generation,
		RoleLabel:             relation,
		RelationToCurrentUser: relation,
		City:                  city,
		Country:               country,
		Initials:              initials,
		AvatarBg:              bg,
		Bio:                   "Added via Clan1 Windows Go App.",
		ParentIDs:             parents,
		SpouseIDs:             []models.SpouseLink{},
		NetworkTags:           []string{"Family"},
	}
	s.state.People = append(s.state.People, p)
	s.saveLocked()
	return p
}

func (s *Store) AddEvent(title, yearStr, category, place, description string) models.TimelineEvent {
	s.mu.Lock()
	defer s.mu.Unlock()
	year := 2026
	fmt.Sscanf(yearStr, "%d", &year)
	ev := models.TimelineEvent{
		ID:          fmt.Sprintf("ev-%d", time.Now().UnixMilli()),
		Title:       strings.TrimSpace(title),
		Date:        fmt.Sprintf("%04d-01-01", year),
		Year:        year,
		Category:    category,
		Description: description,
		Place:       place,
		PeopleIDs:   []string{s.state.CurrentUserID},
	}
	s.state.Events = append(s.state.Events, ev)
	s.saveLocked()
	return ev
}

func (s *Store) SendMessage(circleID, text string) models.ClanMessage {
	s.mu.Lock()
	defer s.mu.Unlock()
	// Verify round-trip AES-256-GCM encryption engine in Go
	cipherText := crypto.Encrypt(text, circleID)
	plainText := crypto.Decrypt(cipherText, circleID)
	msg := models.ClanMessage{
		ID:        fmt.Sprintf("m-%d", time.Now().UnixMilli()),
		CircleID:  circleID,
		SenderID:  s.state.CurrentUserID,
		Text:      plainText,
		Timestamp: time.Now().Format("15:04"),
	}
	s.state.Messages = append(s.state.Messages, msg)
	s.saveLocked()
	return msg
}

func (s *Store) CreatePost(circleID, text string) models.FeedPost {
	s.mu.Lock()
	defer s.mu.Unlock()
	post := models.FeedPost{
		ID:        fmt.Sprintf("fp-%d", time.Now().UnixMilli()),
		AuthorID:  s.state.CurrentUserID,
		CircleID:  circleID,
		Text:      strings.TrimSpace(text),
		CreatedAt: "Just now",
		Place:     "Chennai, India",
		Likes:     []string{},
		Comments:  []models.FeedComment{},
	}
	s.state.Posts = append([]models.FeedPost{post}, s.state.Posts...)
	s.saveLocked()
	return post
}

func (s *Store) ToggleLike(postID string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	uid := s.state.CurrentUserID
	for i := range s.state.Posts {
		if s.state.Posts[i].ID == postID {
			found := false
			next := make([]string, 0, len(s.state.Posts[i].Likes))
			for _, id := range s.state.Posts[i].Likes {
				if id == uid {
					found = true
				} else {
					next = append(next, id)
				}
			}
			if !found {
				next = append(next, uid)
			}
			s.state.Posts[i].Likes = next
			break
		}
	}
	s.saveLocked()
}

func (s *Store) SeedFiftyCousins() int {
	s.mu.Lock()
	defer s.mu.Unlock()
	existing := make(map[string]bool, len(s.state.People))
	for _, p := range s.state.People {
		existing[p.ID] = true
	}
	cousinNames := []string{
		"Aarav Iyer", "Diya Menon", "Vikram Nair", "Kavya Subramanian", "Rohan Krishnan",
		"Meera Srinivasan", "Siddharth Balaji", "Nandini Venkatesh", "Karthik Rajan", "Shruti Narayanan",
		"Aditya Sundaram", "Lakshmi Prasanna", "Pranav Raghavan", "Ishita Ramamurthy", "Devansh Natarajan",
		"Anjali Viswanathan", "Gautam Balu", "Sneha Sekhar", "Varun Jayaraman", "Priyanka Sankaran",
		"Nikhil Padmanabhan", "Tanvi Raman", "Harshith Gopalan", "Riya Partha", "Arjun Thirumalai",
		"Kriti Swaminathan", "Yash Deshmukh", "Sahana Murthy", "Kiran Rajagopal", "Aishwarya Mahadevan",
		"Tarun Seshadri", "Neha Vaidya", "Raghav Ananth", "Pooja Kannan", "Surya Prakash",
		"Bhavana Jagan", "Abhinav Rangan", "Charu Sundar", "Dhruv Kalyan", "Esha Ramaswamy",
		"Farhan Noor", "Gayathri Rajan", "Hemanth Vasu", "Indira Mohan", "Jagan Krishnan",
		"Keerthi Madhavan", "Lokesh Ravi", "Manasa Prabhu", "Naveen Subbiah", "Oviya Shanmugam",
	}
	cities := []string{"Chennai", "Bengaluru", "London", "San Francisco", "Singapore", "Toronto", "Dubai", "Sydney", "Kochi", "Berlin"}
	countries := []string{"India", "India", "UK", "USA", "Singapore", "Canada", "UAE", "Australia", "India", "Germany"}
	colors := []string{"#1B4D2B", "#2D6A4F", "#40916C", "#6D4C41", "#2B6CB0"}
	added := 0
	for i, name := range cousinNames {
		id := fmt.Sprintf("p-cousin-%02d", i+1)
		if existing[id] {
			continue
		}
		parts := strings.Fields(name)
		initials := strings.ToUpper(string([]rune(parts[0])[0]) + string([]rune(parts[1])[0]))
		cityIdx := i % len(cities)
		s.state.People = append(s.state.People, models.Person{
			ID:                    id,
			Name:                  name,
			IsVerified:            true,
			Gender:                map[bool]string{true: "F", false: "M"}[i%2 == 1],
			BirthYear:             1991 + (i % 14),
			Generation:            2,
			RoleLabel:             fmt.Sprintf("Cousin #%d", i+1),
			RelationToCurrentUser: "Cousin",
			City:                  cities[cityIdx],
			Country:               countries[cityIdx],
			Initials:              initials,
			AvatarBg:              colors[i%len(colors)],
			Bio:                   fmt.Sprintf("Cousin #%d in the 50 Cousins Mega Reunion.", i+1),
			ParentIDs:             []string{"p-dhanabal", "p-sasikala"},
			SpouseIDs:             []models.SpouseLink{},
			NetworkTags:           []string{"Family", "Cousins"},
		})
		added++
	}
	s.saveLocked()
	return added
}
