import { useState } from "react";
import "./App.css";

function App() {
  const [language, setLanguage] = useState("en");
  const [profile, setProfile] = useState({
    name: "",
    age: "",
    gender: "",
    grade: "",
    curriculum: "Egyptian",
    learningStyle: "",
    interests: [],
  });

  const [started, setStarted] = useState(false);

  const isArabic = language === "ar";

  const updateProfile = (field, value) => {
    setProfile({ ...profile, [field]: value });
  };

  const interests = ["Science", "Space", "Animals", "History", "Sports", "Art"];

  const toggleInterest = (interest) => {
    const updated = profile.interests.includes(interest)
      ? profile.interests.filter((item) => item !== interest)
      : [...profile.interests, interest];

    updateProfile("interests", updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStarted(true);
  };

  return (
    <main className="app" dir={isArabic ? "rtl" : "ltr"}>
      <header className="topbar">
        <h2>
          Learn<span>AI</span>
        </h2>

        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="en">English</option>
          <option value="ar">العربية</option>
        </select>
      </header>

      {!started ? (
        <section className="onboarding">
          <div className="welcome">
            <span className="tag">
              {isArabic
                ? "رحلتك التعليمية تبدأ هنا"
                : "YOUR LEARNING JOURNEY STARTS HERE"}
            </span>

            <h1>{isArabic ? "دعنا نتعرف عليك!" : "Let's get to know you!"}</h1>

            <p>
              {isArabic
                ? "سنخصص تجربة التعلم لتناسب شخصيتك واهتماماتك."
                : "We'll personalize your learning experience around you."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <h3>{isArabic ? "معلومات الطالب" : "Student Information"}</h3>

            <label>{isArabic ? "الاسم" : "Your Name"}</label>
            <input
              required
              placeholder={isArabic ? "اكتب اسمك" : "Enter your name"}
              value={profile.name}
              onChange={(e) => updateProfile("name", e.target.value)}
            />

            <div className="form-row">
              <div>
                <label>{isArabic ? "العمر" : "Age"}</label>
                <input
                  required
                  type="number"
                  min="5"
                  max="18"
                  value={profile.age}
                  onChange={(e) => updateProfile("age", e.target.value)}
                  placeholder="e.g. 10"
                />
              </div>

              <div>
                <label>
                  {isArabic ? "النوع (اختياري)" : "Gender (Optional)"}
                </label>
                <select
                  value={profile.gender}
                  onChange={(e) => updateProfile("gender", e.target.value)}
                >
                  <option value="">Select</option>
                  <option value="Boy">Boy</option>
                  <option value="Girl">Girl</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            <label>{isArabic ? "الصف الدراسي" : "Academic Grade"}</label>
            <select
              required
              value={profile.grade}
              onChange={(e) => updateProfile("grade", e.target.value)}
            >
              <option value="">Select your grade</option>
              {[1, 2, 3, 4, 5, 6].map((grade) => (
                <option key={grade} value={`Grade ${grade}`}>
                  {isArabic ? `الصف ${grade} الابتدائي` : `Grade ${grade}`}
                </option>
              ))}
            </select>

            <label>{isArabic ? "المنهج الدراسي" : "Curriculum"}</label>
            <select
              value={profile.curriculum}
              onChange={(e) => updateProfile("curriculum", e.target.value)}
            >
              <option value="Egyptian">Egyptian National Curriculum</option>
            </select>

            <h3>{isArabic ? "تفضيلات التعلم" : "Learning Preferences"}</h3>

            <label>
              {isArabic ? "كيف تحب أن تتعلم؟" : "How do you prefer to learn?"}
            </label>
            <div className="choices">
              {["Visual", "Auditory", "Interactive", "Reading"].map((style) => (
                <button
                  type="button"
                  key={style}
                  className={
                    profile.learningStyle === style ? "choice active" : "choice"
                  }
                  onClick={() => updateProfile("learningStyle", style)}
                >
                  {style}
                </button>
              ))}
            </div>

            <label>
              {isArabic ? "ما اهتماماتك؟" : "What are you interested in?"}
            </label>
            <div className="choices">
              {interests.map((interest) => (
                <button
                  type="button"
                  key={interest}
                  className={
                    profile.interests.includes(interest)
                      ? "choice active"
                      : "choice"
                  }
                  onClick={() => toggleInterest(interest)}
                >
                  {interest}
                </button>
              ))}
            </div>

            <button className="submit" type="submit">
              {isArabic ? "ابدأ رحلتك التعليمية" : "Create My Learning Profile"}
            </button>
          </form>
        </section>
      ) : (
        <section className="onboarding">
          <h1>
            {isArabic ? `أهلاً ${profile.name}!` : `Welcome, ${profile.name}!`}
          </h1>
          <p>
            {isArabic
              ? "تم إعداد ملفك التعليمي بنجاح."
              : "Your learning profile has been created!"}
          </p>
          <button className="submit" onClick={() => setStarted(false)}>
            {isArabic ? "تعديل الملف الشخصي" : "Edit Profile"}
          </button>
        </section>
      )}
    </main>
  );
}

export default App;
