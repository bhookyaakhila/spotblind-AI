import { useEffect, useState } from "react";
import heroImage from "./src/assets/hero.png";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [backgroundChoice, setBackgroundChoice] = useState("default");
  const [uploadedBackground, setUploadedBackground] = useState(null);
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });

  const [activities, setActivities] = useState([
    { name: "Coding", hours: 1, category: "Learning" },
    { name: "Online Learning", hours: 2, category: "Learning" },
    { name: "Social Media", hours: 3, category: "Entertainment" },
    { name: "Aptitude", hours: 0, category: "Placement" },
    { name: "Interview Preparation", hours: 0, category: "Placement" }
  ]);

  const [activityName, setActivityName] = useState("");
  const [hours, setHours] = useState("");
  const [category, setCategory] = useState("Learning");
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    if (!successMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setSuccessMessage(null);
    }, 3000);

    return () => window.clearTimeout(timeoutId);
  }, [successMessage]);

  useEffect(() => {
    if (!uploadedBackground) {
      return;
    }

    return () => URL.revokeObjectURL(uploadedBackground.src);
  }, [uploadedBackground]);

  const selectedBackground =
    backgroundChoice === "uploaded" && uploadedBackground
      ? uploadedBackground.src
      : heroImage;

  function uploadBackground(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("Choose a valid image file.");
      event.target.value = "";
      return;
    }

    setUploadedBackground({
      name: file.name,
      src: URL.createObjectURL(file)
    });
    setBackgroundChoice("uploaded");
    event.target.value = "";
  }

  function updateParallax(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) {
      return;
    }

    setParallaxOffset({
      x: ((event.clientX - bounds.left) / bounds.width - 0.5) * -10,
      y: ((event.clientY - bounds.top) / bounds.height - 0.5) * -10
    });
  }

  const totalHours = activities.reduce(
    (total, item) => total + Number(item.hours), 0
  );

  const blindSpots = activities.filter(
    (item) => Number(item.hours) === 0
  );

  const activeCategories = new Set(
    activities
      .filter(item => Number(item.hours) > 0)
      .map(item => item.category)
  ).size;

  function addActivity(e) {
    e.preventDefault();

    if (
      !activityName.trim() ||
      hours === "" ||
      Number(hours) < 0 ||
      Number(hours) > 24
    ) {
      alert("Enter a valid activity and hours between 0 and 24.");
      return;
    }

    const addedActivity = {
      name: activityName.trim(),
      hours: Number(hours),
      category
    };

    setActivities([
      ...activities,
      addedActivity
    ]);

    setSuccessMessage({ name: addedActivity.name });
    setActivityName("");
    setHours("");
    setCategory("Learning");
  }

  const menuItems = [
    "Dashboard",
    "Activity Tracker",
    "Blind Spots",
    "Recommendations"
  ];

  function renderContent() {
    switch (activePage) {

      case "Activity Tracker":
        return (
          <section className="content-card">
            <h2>Daily Activity Tracker</h2>
            <p>Enter the activities you completed today.</p>

            <form className="activity-form" onSubmit={addActivity}>
              <input
                type="text"
                placeholder="Activity name"
                value={activityName}
                onChange={(e) => setActivityName(e.target.value)}
                required
              />

              <input
                type="number"
                placeholder="Hours spent"
                min="0"
                max="24"
                step="0.5"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                required
              />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>Learning</option>
                <option>Placement</option>
                <option>Entertainment</option>
                <option>Personal</option>
              </select>

              <button type="submit">Add Activity</button>
            </form>

            <h3>Recorded Activities</h3>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Activity</th>
                    <th>Hours</th>
                    <th>Category</th>
                  </tr>
                </thead>

                <tbody>
                  {activities.map((item, index) => (
                    <tr key={index}>
                      <td>{item.name}</td>
                      <td>{item.hours}</td>
                      <td>{item.category}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );

      case "Blind Spots":
        return (
          <section className="content-card">
            <h2>Detected Blind Spots</h2>
            <p>Activities with zero recorded hours:</p>

            {blindSpots.length > 0 ? (
              blindSpots.map((item, index) => (
                <div className="insight-item warning" key={index}>
                  <span>⚠️</span>
                  <div>
                    <strong>{item.name}</strong>
                    <p>No activity hours recorded.</p>
                  </div>
                </div>
              ))
            ) : (
              <p>No zero-hour activities detected.</p>
            )}

            <p className="note">
              These are activity gaps based on recorded data,
              not proof that the activity was neglected.
            </p>
          </section>
        );

      case "Recommendations":
        return (
          <section className="content-card">
            <h2>AI Recommendations</h2>
            <p>Suggested actions based on your activity records.</p>

            {blindSpots.length > 0 ? (
              blindSpots.map((item, index) => (
                <div className="insight-item success" key={index}>
                  <span>💡</span>
                  <div>
                    <strong>{item.name}</strong>
                    <p>
                      Consider setting a small daily goal
                      for this activity.
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p>Keep following your activity goals!</p>
            )}

            <div className="insight-item">
              <span>🎯</span>
              <div>
                <strong>Daily improvement</strong>
                <p>Review your goals and update your progress daily.</p>
              </div>
            </div>
          </section>
        );

      default:
        return (
          <>
            <div className="welcome">
              <h2>Welcome Back! 👋</h2>
              <p>Understand your habits. Discover your blind spots.</p>
            </div>

            <div className="stats-grid">

              <div className="stat-card">
                <span>Total Activities</span>
                <h2>{activities.length}</h2>
                <small>Recorded activities</small>
              </div>

              <div className="stat-card">
                <span>Total Hours</span>
                <h2>{totalHours}</h2>
                <small>Hours recorded</small>
              </div>

              <div className="stat-card">
                <span>Blind Spots</span>
                <h2>{blindSpots.length}</h2>
                <small>Zero-hour activities</small>
              </div>

              <div className="stat-card">
                <span>Active Categories</span>
                <h2>{activeCategories}</h2>
                <small>Categories with activity</small>
              </div>

            </div>

            <div className="dashboard-grid">

              <div className="content-card">
                <h3>Activity Overview</h3>

                {activities.map((item, index) => (
                  <div className="bar-item" key={index}>
                    <div className="bar-label">
                      <span>{item.name}</span>
                      <span>{item.hours} hrs</span>
                    </div>

                    <div className="bar-background">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.min(item.hours / 24 * 100, 100)}%`
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="content-card">
                <h3>Recent Insights</h3>

                {blindSpots.length > 0 ? (
                  blindSpots.map((item, index) => (
                    <div className="insight-item warning" key={index}>
                      <span>⚠️</span>
                      <div>
                        <strong>{item.name}</strong>
                        <p>No hours recorded today.</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p>No zero-hour activities detected.</p>
                )}
              </div>

            </div>
          </>
        );
    }
  }

  return (
    <div
      className="app-container"
      onPointerMove={updateParallax}
      onPointerLeave={() => setParallaxOffset({ x: 0, y: 0 })}
    >
      <div
        className="app-background"
        aria-hidden="true"
        style={{
          "--background-image": `url("${selectedBackground}")`,
          "--parallax-x": `${parallaxOffset.x}px`,
          "--parallax-y": `${parallaxOffset.y}px`
        }}
      />

      <aside className="sidebar">

        <div className="logo">
          <span>🧠</span>
          <h2>BlindSpot AI</h2>
        </div>

        <p className="menu-title">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item}
              className={
                activePage === item
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => setActivePage(item)}
            >
              {item === "Dashboard" && "📊"}
              {item === "Activity Tracker" && "⏱️"}
              {item === "Blind Spots" && "🔍"}
              {item === "Recommendations" && "💡"}

              <span>{item}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span>AI-Powered Project</span>
          <small>Final Year B.Tech</small>
        </div>

      </aside>

      <main className="main-content">

        <header className="top-header">
          <div>
            <h2>{activePage}</h2>
            <p>Personal Digital Blind-Spot Detector</p>
          </div>

          <div className="header-actions">
            <div className="background-controls">
              <label htmlFor="background-choice">Background</label>
              <select
                id="background-choice"
                aria-label="Choose a background image"
                value={backgroundChoice}
                onChange={(event) => setBackgroundChoice(event.target.value)}
              >
                <option value="default">Project image</option>
                {uploadedBackground && (
                  <option value="uploaded">{uploadedBackground.name}</option>
                )}
              </select>
              <label className="background-upload">
                Upload image
                <input
                  type="file"
                  accept="image/*"
                  aria-label="Upload a background image"
                  onChange={uploadBackground}
                />
              </label>
            </div>

            <div className="profile">
              <span>👤</span>
              <strong>Student</strong>
            </div>
          </div>
        </header>

        <div className="page-content">
          {renderContent()}
        </div>

      </main>

      {successMessage && (
        <div className="success-toast" role="status" aria-live="polite">
          <span aria-hidden="true">✓</span>
          <span>“{successMessage.name}” added successfully.</span>
        </div>
      )}

    </div>
  );
}

export default App;
