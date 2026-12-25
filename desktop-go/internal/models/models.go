package models

type SpouseLink struct {
	PartnerID string `json:"partnerId"`
	Status    string `json:"status"`
	Year      int    `json:"year,omitempty"`
}

type Person struct {
	ID                    string       `json:"id"`
	Name                  string       `json:"name"`
	Username              string       `json:"username,omitempty"`
	IsVerified            bool         `json:"isVerified"`
	IsPlaceholder         bool         `json:"isPlaceholder"`
	Gender                string       `json:"gender"`
	BirthYear             int          `json:"birthYear"`
	Generation            int          `json:"generation"`
	BirthOrder            int          `json:"birthOrder,omitempty"`
	RoleLabel             string       `json:"roleLabel"`
	RelationToCurrentUser string       `json:"relationToCurrentUser"`
	City                  string       `json:"city"`
	Country               string       `json:"country"`
	Initials              string       `json:"initials"`
	AvatarBg              string       `json:"avatarBg"`
	Bio                   string       `json:"bio"`
	ParentIDs             []string     `json:"parentIds"`
	SpouseIDs             []SpouseLink `json:"spouseIds"`
	IsNonCordialMuted     bool         `json:"isNonCordialMuted"`
	NetworkTags           []string     `json:"networkTags"`
}

type TimelineEvent struct {
	ID          string   `json:"id"`
	Title       string   `json:"title"`
	Date        string   `json:"date"`
	Year        int      `json:"year"`
	Category    string   `json:"category"`
	Description string   `json:"description"`
	Place       string   `json:"place"`
	PeopleIDs   []string `json:"peopleIds"`
}

type ClanCircle struct {
	ID              string   `json:"id"`
	Name            string   `json:"name"`
	Type            string   `json:"type"`
	MemberIDs       []string `json:"memberIds"`
	Description     string   `json:"description"`
	IsDirectMessage bool     `json:"isDirectMessage"`
	IsEventCircle   bool     `json:"isEventCircle"`
	EventDate       string   `json:"eventDate,omitempty"`
	EventPlace      string   `json:"eventPlace,omitempty"`
	PrivacyRule     string   `json:"privacyRule"`
}

type ClanMessage struct {
	ID        string `json:"id"`
	CircleID  string `json:"circleId"`
	SenderID  string `json:"senderId"`
	Text      string `json:"text"`
	Timestamp string `json:"timestamp"`
}

type FeedComment struct {
	ID        string `json:"id"`
	AuthorID  string `json:"authorId"`
	Text      string `json:"text"`
	CreatedAt string `json:"createdAt"`
}

type FeedPost struct {
	ID        string        `json:"id"`
	AuthorID  string        `json:"authorId"`
	CircleID  string        `json:"circleId"`
	Text      string        `json:"text"`
	CreatedAt string        `json:"createdAt"`
	Place     string        `json:"place,omitempty"`
	Likes     []string      `json:"likes"`
	Comments  []FeedComment `json:"comments"`
}

type ClanConnection struct {
	ID         string `json:"id"`
	FromUserID string `json:"fromUserId"`
	ToUserID   string `json:"toUserId"`
	Status     string `json:"status"`
	CreatedAt  string `json:"createdAt"`
}

type AppConfig struct {
	UpdateServerURL string `json:"updateServerUrl"`
	SupabaseURL     string `json:"supabaseUrl"`
	SupabaseAnonKey string `json:"supabaseAnonKey"`
}

type UpdateCheckResponse struct {
	OK                 bool   `json:"ok"`
	Platform           string `json:"platform"`
	HasUpdate          bool   `json:"hasUpdate"`
	Mandatory          bool   `json:"mandatory"`
	CurrentVersion     string `json:"currentVersion"`
	CurrentVersionCode int    `json:"currentVersionCode"`
	VersionName        string `json:"versionName"`
	VersionCode        int    `json:"versionCode"`
	DownloadURL        string `json:"downloadUrl"`
	ReleaseNotes       string `json:"releaseNotes"`
	SHA256             string `json:"sha256,omitempty"`
	Error              string `json:"error,omitempty"`
}

type WorkspaceState struct {
	CurrentUserID string           `json:"currentUserId"`
	AppVersion    string           `json:"appVersion"`
	VersionCode   int              `json:"versionCode"`
	Config        AppConfig        `json:"config"`
	People        []Person         `json:"people"`
	Events        []TimelineEvent  `json:"events"`
	Circles       []ClanCircle     `json:"circles"`
	Messages      []ClanMessage    `json:"messages"`
	Posts         []FeedPost       `json:"posts"`
	Connections   []ClanConnection `json:"connections"`
}

func SeedState(cfg AppConfig, version string, code int) WorkspaceState {
	return WorkspaceState{
		CurrentUserID: "p-karthik",
		AppVersion:    version,
		VersionCode:   code,
		Config:        cfg,
		People: []Person{
			{
				ID: "p-dhanabal", Name: "Dhanabal", Username: "dhanabal", IsVerified: true,
				Gender: "M", BirthYear: 1948, Generation: 1, RoleLabel: "Father", RelationToCurrentUser: "Father",
				City: "Chennai", Country: "India", Initials: "DB", AvatarBg: "#6D4C41",
				Bio: "Family elder and keeper of ancestral stories.", ParentIDs: []string{},
				SpouseIDs: []SpouseLink{{PartnerID: "p-sasikala", Status: "married", Year: 1972}},
				NetworkTags: []string{"Family"},
			},
			{
				ID: "p-sasikala", Name: "Sasikala", Username: "sasikala", IsVerified: true,
				Gender: "F", BirthYear: 1952, Generation: 1, RoleLabel: "Mother", RelationToCurrentUser: "Mother",
				City: "Chennai", Country: "India", Initials: "SK", AvatarBg: "#8D5B4C",
				Bio: "Heart of our family home and traditions.", ParentIDs: []string{},
				SpouseIDs: []SpouseLink{{PartnerID: "p-dhanabal", Status: "married", Year: 1972}},
				NetworkTags: []string{"Family"},
			},
			{
				ID: "p-karthik", Name: "Karthik", Username: "karthik", IsVerified: true,
				Gender: "M", BirthYear: 1976, Generation: 2, BirthOrder: 1, RoleLabel: "You", RelationToCurrentUser: "You",
				City: "Chennai", Country: "India", Initials: "KT", AvatarBg: "#1B4D2B",
				Bio: "Building Clan1 to keep every generation connected.",
				ParentIDs: []string{"p-dhanabal", "p-sasikala"},
				SpouseIDs: []SpouseLink{{PartnerID: "p-jansi", Status: "married", Year: 2010}},
				NetworkTags: []string{"Family", "Friends", "College", "Professional"},
			},
			{
				ID: "p-jansi", Name: "Jansi", Username: "jansi_rani", IsVerified: true,
				Gender: "F", BirthYear: 1978, Generation: 2, RoleLabel: "Wife", RelationToCurrentUser: "Wife",
				City: "Chennai", Country: "India", Initials: "JR", AvatarBg: "#9E2A2B",
				Bio: "Design strategist behind Clan1.", ParentIDs: []string{},
				SpouseIDs: []SpouseLink{{PartnerID: "p-karthik", Status: "married", Year: 2010}},
				NetworkTags: []string{"Family", "Professional"},
			},
			{
				ID: "p-kanisk", Name: "Kanisk", Username: "kanisk", IsVerified: true,
				Gender: "M", BirthYear: 2012, Generation: 3, BirthOrder: 1, RoleLabel: "Son", RelationToCurrentUser: "Son",
				City: "Chennai", Country: "India", Initials: "KN", AvatarBg: "#2D6A4F",
				Bio: "Curious nature explorer.", ParentIDs: []string{"p-karthik", "p-jansi"},
				SpouseIDs: []SpouseLink{}, NetworkTags: []string{"Family"},
			},
			{
				ID: "p-iniyan", Name: "Iniyan", Username: "iniyan", IsVerified: true,
				Gender: "M", BirthYear: 2016, Generation: 3, BirthOrder: 2, RoleLabel: "Son", RelationToCurrentUser: "Son",
				City: "Chennai", Country: "India", Initials: "IN", AvatarBg: "#E07A5F",
				Bio: "Newest flower on our family tree.", ParentIDs: []string{"p-karthik", "p-jansi"},
				SpouseIDs: []SpouseLink{}, NetworkTags: []string{"Family"},
			},
			{
				ID: "p-priya", Name: "Priya Sharma", Username: "priya_sharma", IsVerified: true,
				Gender: "F", BirthYear: 1982, Generation: 2, RoleLabel: "Sister", RelationToCurrentUser: "Sister",
				City: "San Francisco", Country: "United States", Initials: "PS", AvatarBg: "#1D6FA5",
				Bio: "AI researcher in San Francisco.", ParentIDs: []string{}, SpouseIDs: []SpouseLink{},
				NetworkTags: []string{"Family", "College"},
			},
			{
				ID: "p-fathima", Name: "Fathima Noor", Username: "fathima_noor", IsVerified: true,
				Gender: "F", BirthYear: 1994, Generation: 2, RoleLabel: "Cousin", RelationToCurrentUser: "Cousin",
				City: "London", Country: "United Kingdom", Initials: "FN", AvatarBg: "#7F5539",
				Bio: "Urban planner in London.", ParentIDs: []string{}, SpouseIDs: []SpouseLink{},
				NetworkTags: []string{"Family", "Professional"},
			},
		},
		Events: []TimelineEvent{
			{ID: "ev-1972", Title: "Dhanabal & Sasikala Married", Date: "1972-05-14", Year: 1972, Category: "marriage", Description: "Where our family roots began.", Place: "Chennai, India", PeopleIDs: []string{"p-dhanabal", "p-sasikala"}},
			{ID: "ev-1976", Title: "Karthik Born", Date: "1976-07-24", Year: 1976, Category: "birth", Description: "Welcome to the trunk generation.", Place: "Chennai, India", PeopleIDs: []string{"p-karthik"}},
			{ID: "ev-1978", Title: "Jansi Born", Date: "1978-10-12", Year: 1978, Category: "birth", Description: "Born in Madurai.", Place: "Madurai, India", PeopleIDs: []string{"p-jansi"}},
			{ID: "ev-2005", Title: "Karthik First Job", Date: "2005-06-01", Year: 2005, Category: "career", Description: "First engineering milestone.", Place: "Chennai, India", PeopleIDs: []string{"p-karthik"}},
			{ID: "ev-2010", Title: "Karthik Trip to Ooty", Date: "2010-05-04", Year: 2010, Category: "reunion", Description: "Mountain family retreat.", Place: "Ooty, India", PeopleIDs: []string{"p-karthik", "p-jansi"}},
			{ID: "ev-2012", Title: "Kanisk Born", Date: "2012-08-21", Year: 2012, Category: "birth", Description: "First blossom on our branch.", Place: "Chennai, India", PeopleIDs: []string{"p-kanisk"}},
			{ID: "ev-2016", Title: "Iniyan Born", Date: "2016-02-04", Year: 2016, Category: "birth", Description: "Second flower on our tree.", Place: "Chennai, India", PeopleIDs: []string{"p-iniyan"}},
			{ID: "ev-2019", Title: "Iniyan First Day School", Date: "2019-06-10", Year: 2019, Category: "education", Description: "First morning school portrait.", Place: "Chennai, India", PeopleIDs: []string{"p-iniyan"}},
			{ID: "ev-2022", Title: "Karthik & Jansi Anniversary", Date: "2022-11-27", Year: 2022, Category: "marriage", Description: "12 years together.", Place: "Chennai, India", PeopleIDs: []string{"p-karthik", "p-jansi"}},
			{ID: "ev-2025", Title: "Iyer Family Reunion", Date: "2025-05-24", Year: 2025, Category: "reunion", Description: "All generations together in Chennai.", Place: "Chennai, India", PeopleIDs: []string{"p-dhanabal", "p-sasikala", "p-karthik", "p-jansi", "p-kanisk", "p-iniyan"}},
		},
		Circles: []ClanCircle{
			{ID: "c-family", Name: "Immediate Family", Type: "immediate", MemberIDs: []string{"p-dhanabal", "p-sasikala", "p-karthik", "p-jansi", "p-kanisk", "p-iniyan"}, Description: "Daily updates & family moments", PrivacyRule: "Immediate Family Only"},
			{ID: "c-reunion", Name: "Iyer Family Reunion 2025", Type: "event", MemberIDs: []string{"p-dhanabal", "p-sasikala", "p-karthik", "p-jansi", "p-priya"}, Description: "24 May 2025 • Chennai, India", IsEventCircle: true, EventDate: "2025-05-24", EventPlace: "Chennai, India", PrivacyRule: "Invited Family Only"},
			{ID: "c-cousins", Name: "Global Cousins", Type: "custom", MemberIDs: []string{"p-karthik", "p-priya", "p-fathima"}, Description: "Global diaspora circle", PrivacyRule: "Verified Family Only"},
			{ID: "dm-karthik-priya", Name: "Priya Sharma", Type: "custom", MemberIDs: []string{"p-karthik", "p-priya"}, Description: "Direct chat", IsDirectMessage: true, PrivacyRule: "E2E Encrypted"},
			{ID: "dm-karthik-sasikala", Name: "Vidhya Raj", Type: "custom", MemberIDs: []string{"p-karthik", "p-sasikala"}, Description: "Direct chat", IsDirectMessage: true, PrivacyRule: "E2E Encrypted"},
			{ID: "dm-karthik-fathima", Name: "Fathima Noor", Type: "custom", MemberIDs: []string{"p-karthik", "p-fathima"}, Description: "Direct chat", IsDirectMessage: true, PrivacyRule: "E2E Encrypted"},
		},
		Messages: []ClanMessage{
			{ID: "m-1", CircleID: "dm-karthik-priya", SenderID: "p-priya", Text: "Did you see the old wedding album?", Timestamp: "09:12"},
			{ID: "m-2", CircleID: "dm-karthik-sasikala", SenderID: "p-sasikala", Text: "Reach early on the 20th dad.", Timestamp: "08:40"},
			{ID: "m-3", CircleID: "dm-karthik-fathima", SenderID: "p-fathima", Text: "Let's review the design doc at 4.", Timestamp: "Yesterday"},
		},
		Posts: []FeedPost{
			{
				ID: "fp-1", AuthorID: "p-karthik", CircleID: "c-family",
				Text: "Thatha's 81st birthday lunch is confirmed for the 20th at home. Everyone please reach by 11.",
				CreatedAt: "2h ago", Place: "Chennai, India",
				Likes: []string{"p-dhanabal", "p-sasikala", "p-jansi", "p-priya"},
				Comments: []FeedComment{{ID: "fc-1", AuthorID: "p-priya", Text: "Joining live from San Francisco!", CreatedAt: "1h ago"}},
			},
		},
		Connections: []ClanConnection{
			{ID: "conn-1", FromUserID: "p-karthik", ToUserID: "p-priya", Status: "accepted", CreatedAt: "2026-01-01"},
			{ID: "conn-2", FromUserID: "p-karthik", ToUserID: "p-jansi", Status: "accepted", CreatedAt: "2026-01-01"},
		},
	}
}
