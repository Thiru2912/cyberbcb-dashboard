const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../db");

const router = express.Router();

const isMissingTableError = (err) => err && (err.code === "ER_NO_SUCH_TABLE" || err.errno === 1146);

/* ---------------- SIGNUP ---------------- */
router.post("/signup", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields required" });
  }

  // Check if user already exists
  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Signup failed" });
      }

      if (result.length > 0) {
        return res.status(409).json({ message: "User already exists" });
      }

      // Hash password
      bcrypt
        .hash(password, 10)
        .then((hashedPassword) => {
          db.query(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email, hashedPassword],
            (err, result) => {
              if (err) {
                return res.status(500).json({ message: "Signup failed" });
              }
              res.status(201).json({
                message: "Signup successful",
                userId: result.insertId
              });
            }
          );
        })
        .catch(() => {
          res.status(500).json({ message: "Signup failed" });
        });
    }
  );
});

/* ---------------- LOGIN ---------------- */
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    (err, results) => {
      if (err) {
        return res.status(500).json({ message: "Server error" });
      }

      if (results.length === 0) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      const user = results[0];

      bcrypt.compare(password, user.password)
        .then((isMatch) => {
          if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
          }

          const fromUserRow = !!(
            user.pre_assessment_acknowledged ||
            user.pre_assessment_acknowledged === 1 ||
            user.has_completed_pre_assessment ||
            user.has_completed_pre_assessment === 1 ||
            user.pre_assessment_completed ||
            user.pre_assessment_completed === 1
          );

          // Since we only have the users table, use the acknowledgment status directly
          const hasCompletedPreAssessment = fromUserRow;

          return res.json({
            message: "Login successful",
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              hasCompletedPreAssessment,
              preAssessmentScore: user.pre_assessment_score ?? null,
              preAssessmentLevel: user.pre_assessment_level ?? null,
              profileCompleted: user.profile_completed || false
            }
          });
        })
        .catch(() => res.status(500).json({ message: "Server error" }));
    }
  );
});

/* ---------------- FORGOT PASSWORD ---------------- */
router.post("/forgot-password", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  db.query("SELECT * FROM users WHERE email = ?", [email], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: "User with this email does not exist" });
    }

    // In a real application, we would generate a token and send an email
    // For now, we simulate a successful request
    res.json({ message: "Password reset link sent to your email" });
  });
});

/* ---------------- PROFILE ---------------- */
router.get("/profile/:userId", (req, res) => {
  const { userId } = req.params;

  // Also fetch assessment results to calculate stats
  const userQuery = "SELECT id, name, email, college_email, bio, phone, profile_image, qualification, college, graduation_year, role, skills, linkedin_url, github_url, pre_assessment_completed, pre_assessment_level FROM users WHERE id = ?";
  const assessmentQuery = "SELECT COUNT(*) as badgeCount FROM assessment_results WHERE user_id = ?";

  db.query(userQuery, [userId], (err, userResults) => {
    if (err) return res.status(500).json({ message: "Server error" });
    if (userResults.length === 0) return res.status(404).json({ message: "User not found" });

    const user = userResults[0];

    db.query(assessmentQuery, [userId], (err, assessmentResults) => {
      if (err) return res.status(500).json({ message: "Server error while fetching stats" });

      const badgeCount = assessmentResults[0].badgeCount || 0;

      // Calculate profile completion percentage
      const fields = ['name', 'bio', 'phone', 'qualification', 'college', 'graduation_year', 'role', 'skills', 'linkedin_url', 'github_url', 'college_email'];
      const filledFields = fields.filter(field => user[field] && user[field] !== '').length;
      let completion = Math.round((filledFields / fields.length) * 80); // Up to 80% for profile info
      if (user.pre_assessment_completed) completion += 20; // 20% for assessment

      res.json({
        ...user,
        stats: {
          completion: `${completion}%`,
          badges: badgeCount,
          level: user.pre_assessment_level || "Explorer"
        }
      });
    });
  });
});

router.put("/profile/:userId", (req, res) => {
  const { userId } = req.params;
  const { bio, phone, profile_image, qualification, college, graduation_year, role, skills, linkedin_url, github_url, college_email } = req.body;

  const query = `
    UPDATE users 
    SET bio = ?, phone = ?, profile_image = ?, qualification = ?, 
        college = ?, graduation_year = ?, role = ?, skills = ?, 
        linkedin_url = ?, github_url = ?, college_email = ?, profile_completed = TRUE
    WHERE id = ?
  `;

  db.query(query, [bio, phone, profile_image, qualification, college, graduation_year, role, skills, linkedin_url, github_url, college_email, userId], (err) => {
    if (err) {
      console.error("Profile update error:", err);
      return res.status(500).json({ message: "Update failed", error: err.message });
    }
    res.json({ message: "Profile updated successfully" });
  });
});

module.exports = router;
