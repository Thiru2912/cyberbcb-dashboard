const express = require("express");
const router = express.Router();
const db = require("../db");

 const isMissingTableError = (err) => err && (err.code === "ER_NO_SUCH_TABLE" || err.errno === 1146);
 const isMissingColumnError = (err) => err && (err.code === "ER_BAD_FIELD_ERROR" || err.errno === 1054);

 const queryWithTimeout = (sql, params, cb) => {
   db.query({ sql, timeout: 8000 }, params, cb);
 };

/* ---------------- GET PRE-ASSESSMENT QUESTIONS ---------------- */
router.get("/questions", (req, res) => {
  const userId = req.query.userId;
  
  if (!userId) {
    return res.status(400).json({ message: "User ID required" });
  }

  let done = false;
  const finish = () => {
    done = true;
  };
  res.once("finish", finish);
  res.once("close", finish);

  const safeJson = (status, payload) => {
    if (done || res.headersSent) return;
    res.status(status).json(payload);
  };

  const timeoutId = setTimeout(() => {
    safeJson(504, { message: "Request timed out", details: "pre-assessment questions" });
  }, 10000);

  const clearTimer = () => {
    clearTimeout(timeoutId);
  };
  res.once("finish", clearTimer);
  res.once("close", clearTimer);

  const checkCompletion = (query) =>
    queryWithTimeout(query, [userId], (err, userResults) => {
      if (err) {
        if (isMissingColumnError(err)) {
          return checkCompletion("SELECT pre_assessment_completed AS completed FROM users WHERE id = ?");
        }
        return safeJson(500, { message: "Database error", details: err.message });
      }
      
      if (userResults.length === 0) {
        return safeJson(404, { message: "User not found" });
      }
      
      const user = userResults[0];
      const completed =
        user.has_completed_pre_assessment ??
        user.pre_assessment_acknowledged ??
        user.completed ??
        user.pre_assessment_completed;
      if (completed) {
        return safeJson(403, { message: "Pre-assessment already completed" });
      }
      
      const checkAttempt = () =>
        queryWithTimeout(
          "SELECT * FROM pre_assessment_attempts WHERE user_id = ?",
          [userId],
          (err, attemptResults) => {
            if (err) {
              if (isMissingTableError(err)) {
                return queryWithTimeout(
                  "SELECT id FROM assessment_results WHERE user_id = ? AND is_pre_assessment = TRUE LIMIT 1",
                  [userId],
                  (err2, rows) => {
                    if (err2) {
                      return safeJson(500, { message: "Database error", details: err2.message });
                    }
                    if (rows.length > 0) {
                      return safeJson(403, { message: "Pre-assessment already attempted" });
                    }
                    return fetchQuestions();
                  }
                );
              }
              return safeJson(500, { message: "Database error", details: err.message });
            }

            if (attemptResults.length > 0) {
              return safeJson(403, { message: "Pre-assessment already attempted" });
            }
            return fetchQuestions();
          }
        );

      const fetchQuestions = () =>
        queryWithTimeout(
          "SELECT * FROM pre_assessment_questions WHERE is_active = TRUE ORDER BY RAND() LIMIT 10",
          [],
          (err, questions) => {
            if (err) {
              if (isMissingTableError(err)) {
                return queryWithTimeout(
                  "SELECT * FROM questions WHERE assessment_id = 1 ORDER BY RAND() LIMIT 10",
                  [],
                  (err2, questions2) => {
                    if (err2) {
                      return safeJson(500, { message: "Database error", details: err2.message });
                    }
                    if (!Array.isArray(questions2) || questions2.length === 0) {
                      return safeJson(404, { message: "No questions available" });
                    }
                    const questionsForUser = questions2.map((q) => ({
                      id: q.id,
                      question_text: q.question_text,
                      option_a: q.option_a,
                      option_b: q.option_b,
                      option_c: q.option_c,
                      option_d: q.option_d,
                      difficulty: q.difficulty,
                      category: q.category
                    }));
                    return safeJson(200, questionsForUser);
                  }
                );
              }
              return safeJson(500, { message: "Database error", details: err.message });
            }

            // If table exists but has no rows, fall back to legacy questions table
            if (!Array.isArray(questions) || questions.length === 0) {
              return queryWithTimeout(
                "SELECT * FROM questions WHERE assessment_id = 1 ORDER BY RAND() LIMIT 10",
                [],
                (err2, questions2) => {
                  if (err2) {
                    return safeJson(500, { message: "Database error", details: err2.message });
                  }
                  if (!Array.isArray(questions2) || questions2.length === 0) {
                    return safeJson(404, { message: "No questions available" });
                  }

                  const questionsForUser = questions2.map((q) => ({
                    id: q.id,
                    question_text: q.question_text,
                    option_a: q.option_a,
                    option_b: q.option_b,
                    option_c: q.option_c,
                    option_d: q.option_d,
                    difficulty: q.difficulty,
                    category: q.category
                  }));

                  return safeJson(200, questionsForUser);
                }
              );
            }

            const questionsForUser = questions.map((q) => ({
              id: q.id,
              question_text: q.question_text,
              option_a: q.option_a,
              option_b: q.option_b,
              option_c: q.option_c,
              option_d: q.option_d,
              difficulty: q.difficulty,
              category: q.category
            }));
            return safeJson(200, questionsForUser);
          }
        );

      return checkAttempt();
    });

  checkCompletion("SELECT has_completed_pre_assessment FROM users WHERE id = ?");
});

/* ---------------- SUBMIT PRE-ASSESSMENT ---------------- */
router.post("/submit", (req, res) => {
  const { userId, answers, timeTaken } = req.body;

  if (!userId || !answers) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const PRE_ASSESSMENT_QUESTIONS = [
    {
      id: 1,
      correct_answer: "B"
    },
    {
      id: 2,
      correct_answer: "C"
    },
    {
      id: 3,
      correct_answer: "A"
    },
    {
      id: 4,
      correct_answer: "B"
    },
    {
      id: 5,
      correct_answer: "C"
    },
    {
      id: 6,
      correct_answer: "B"
    },
    {
      id: 7,
      correct_answer: "B"
    },
    {
      id: 8,
      correct_answer: "A"
    },
    {
      id: 9,
      correct_answer: "B"
    },
    {
      id: 10,
      correct_answer: "B"
    }
  ];

  let correctCount = 0;
  const totalQuestions = PRE_ASSESSMENT_QUESTIONS.length;

  PRE_ASSESSMENT_QUESTIONS.forEach(question => {
    const userAnswer = answers[question.id];
    const isCorrect = userAnswer === question.correct_answer;
    
    if (isCorrect) correctCount++;
  });

  const score = ((correctCount / totalQuestions) * 100).toFixed(2);
      
  let skillLevel;
  if (score < 40) {
    skillLevel = 'Beginner';
  } else if (score <= 70) {
    skillLevel = 'Intermediate';
  } else {
    skillLevel = 'Advanced';
  }

  db.getConnection((connErr, conn) => {
    if (connErr || !conn) {
      return res.status(500).json({ message: "Database error", details: connErr?.message || "Failed to acquire connection" });
    }

    conn.beginTransaction((err) => {
      if (err) {
        conn.release();
        return res.status(500).json({ message: "Transaction error" });
      }

      const recordAttempt = (cb) =>
        conn.query(
        "INSERT INTO pre_assessment_attempts (user_id, attempt_count) VALUES (?, 1) ON DUPLICATE KEY UPDATE attempt_count = attempt_count + 1",
        [userId],
        (err) => {
          if (err) {
            if (isMissingTableError(err)) {
              return cb(null); // no attempts table; fallback on assessment_results
            }
            return cb(err);
          }
          return cb(null);
        }
      );

      const updateUser = (cb) => {
        // First, try to update only the pre_assessment_acknowledged column (which we know exists)
        conn.query(
          "UPDATE users SET pre_assessment_acknowledged = TRUE WHERE id = ?",
          [userId],
          (err) => {
            if (err) {
              console.error("Error updating pre_assessment_acknowledged:", err);
              return cb(err);
            }
            
            // Then try to update other columns if they exist (optional)
            conn.query(
              `UPDATE users SET 
               has_completed_pre_assessment = TRUE,
               pre_assessment_score = ?,
               pre_assessment_level = ?,
               pre_assessment_completed_at = NOW()
               WHERE id = ?`,
              [score, skillLevel, userId],
              (err2) => {
                // Ignore errors for optional columns
                if (err2 && !isMissingColumnError(err2)) {
                  console.error("Error updating optional pre-assessment columns:", err2);
                }
                return cb(null);
              }
            );
          }
        );
      };

      const insertResult = (cb) => {
        conn.query(
        `INSERT INTO assessment_results 
         (user_id, assessment_id, score, total_questions, correct_answers, time_taken_minutes, completed_at, is_pre_assessment, skill_level)
         VALUES (?, 1, ?, ?, ?, ?, NOW(), TRUE, ?)`,
        [userId, score, totalQuestions, correctCount, timeTaken, skillLevel],
        (err, result) => {
          if (!err) return cb(null, result);
          if (isMissingTableError(err)) {
            // assessment_results table not present; proceed without persisting result
            return cb(null, { insertId: null });
          }
          if (isMissingColumnError(err)) {
            return conn.query(
              `INSERT INTO assessment_results 
               (user_id, assessment_id, score, total_questions, correct_answers, time_taken_minutes, completed_at, is_pre_assessment)
               VALUES (?, 1, ?, ?, ?, ?, NOW(), TRUE)`,
              [userId, score, totalQuestions, correctCount, timeTaken],
              (err2, result2) => cb(err2 || null, result2)
            );
          }
          return cb(err);
        }
      );
      };

      const rollback = (status, payload) =>
        conn.rollback(() => {
          conn.release();
          return res.status(status).json(payload);
        });

      recordAttempt((attemptErr) => {
        if (attemptErr) {
          return rollback(500, { message: "Database error", details: attemptErr.message });
        }

        updateUser((userErr) => {
          if (userErr) {
            return rollback(500, { message: "Database error", details: userErr.message });
          }

          insertResult((resultErr, resultInsert) => {
            if (resultErr) {
              return rollback(500, { message: "Database error", details: resultErr.message });
            }

            conn.commit((commitErr) => {
              if (commitErr) {
                return rollback(500, { message: "Transaction commit failed", details: commitErr.message });
              }

              conn.release();
              return res.json({
                message: "Pre-assessment submitted successfully",
                result: {
                  id: resultInsert?.insertId ?? null,
                  score: parseFloat(score),
                  totalQuestions,
                  correctAnswers: correctCount,
                  skillLevel,
                  timeTaken
                }
              });
            });
          });
        });
      });
    });
  });
});

/* ---------------- GET PRE-ASSESSMENT STATUS ---------------- */
router.get("/status/:userId", (req, res) => {
  const userId = req.params.userId;
  
  const queryNew =
    "SELECT has_completed_pre_assessment, pre_assessment_acknowledged, pre_assessment_score, pre_assessment_level, pre_assessment_completed_at FROM users WHERE id = ?";
  const queryLegacy =
    "SELECT pre_assessment_completed AS has_completed_pre_assessment, NULL AS pre_assessment_score, NULL AS pre_assessment_level, NULL AS pre_assessment_completed_at FROM users WHERE id = ?";

  const run = (query) =>
    db.query(query, [userId], (err, results) => {
      if (err) {
        if (isMissingColumnError(err)) {
          return run(queryLegacy);
        }
        return res.status(500).json({ message: "Database error", details: err.message });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const user = results[0];
      const fromUserRow = !!(
        user.has_completed_pre_assessment ||
        user.pre_assessment_acknowledged ||
        user.pre_assessment_completed
      );

      const respond = (hasCompleted) =>
        res.json({
          hasCompleted: !!hasCompleted,
          score: user.pre_assessment_score,
          level: user.pre_assessment_level,
          completedAt: user.pre_assessment_completed_at
        });

      if (fromUserRow) {
        return respond(true);
      }

      // Fallback: if attempts table exists, any row means user already attempted
      db.query(
        "SELECT 1 FROM pre_assessment_attempts WHERE user_id = ? LIMIT 1",
        [userId],
        (attemptErr, attemptRows) => {
          if (attemptErr && !isMissingTableError(attemptErr)) {
            return res.status(500).json({ message: "Database error", details: attemptErr.message });
          }

          const fromAttempts = Array.isArray(attemptRows) && attemptRows.length > 0;
          if (fromAttempts) {
            return respond(true);
          }

          // Final fallback: assessment_results (if table exists)
          db.query(
            "SELECT 1 FROM assessment_results WHERE user_id = ? AND is_pre_assessment = TRUE LIMIT 1",
            [userId],
            (resErr, resRows) => {
              if (resErr) {
                if (isMissingTableError(resErr)) {
                  return respond(false);
                }
                return res.status(500).json({ message: "Database error", details: resErr.message });
              }
              const fromResults = Array.isArray(resRows) && resRows.length > 0;
              return respond(fromResults);
            }
          );
        }
      );
    });

  run(queryNew);
});

/* ---------------- ADMIN: RESET PRE-ASSESSMENT ---------------- */
router.post("/reset/:userId", (req, res) => {
  const userId = req.params.userId;
  
  db.beginTransaction((err) => {
    if (err) {
      return res.status(500).json({ message: "Transaction error" });
    }

    // Reset user pre-assessment status
    db.query(
      `UPDATE users SET 
       has_completed_pre_assessment = FALSE,
       pre_assessment_score = NULL,
       pre_assessment_level = NULL,
       pre_assessment_completed_at = NULL
       WHERE id = ?`,
      [userId],
      (err) => {
        if (err) {
          return db.rollback(() => {
            res.status(500).json({ message: "Failed to reset user" });
          });
        }

        // Delete attempt record
        db.query(
          "DELETE FROM pre_assessment_attempts WHERE user_id = ?",
          [userId],
          (err) => {
            if (err) {
              return db.rollback(() => {
                res.status(500).json({ message: "Failed to delete attempt record" });
              });
            }

            // Delete pre-assessment results
            db.query(
              "DELETE FROM assessment_results WHERE user_id = ? AND is_pre_assessment = TRUE",
              [userId],
              (err) => {
                if (err) {
                  return db.rollback(() => {
                    res.status(500).json({ message: "Failed to delete results" });
                  });
                }

                db.commit((err) => {
                  if (err) {
                    return db.rollback(() => {
                      res.status(500).json({ message: "Transaction commit failed" });
                    });
                  }

                  res.json({ message: "Pre-assessment reset successfully" });
                });
              }
            );
          }
        );
      }
    );
  });
});

module.exports = router;
