const express = require("express");
const router = express.Router();
const db = require("../db");

/* ---------------- GET ASSESSMENTS ---------------- */
router.get("/", (req, res) => {
  db.query(
    "SELECT * FROM assessments ORDER BY created_at DESC",
    (err, results) => {
      if (err) {
        return res.status(500).json({ message: "Failed to fetch assessments" });
      }
      res.json(results);
    }
  );
});

/* ---------------- GET ASSESSMENT QUESTIONS ---------------- */
router.get("/:id/questions", (req, res) => {
  const assessmentId = req.params.id;
  
  db.query(
    "SELECT * FROM questions WHERE assessment_id = ? ORDER BY RAND() LIMIT 10",
    [assessmentId],
    (err, results) => {
      if (err) {
        return res.status(500).json({ message: "Failed to fetch questions" });
      }
      
      // Transform questions for frontend (remove correct answers)
      const questionsForUser = results.map(q => ({
        id: q.id,
        question_text: q.question_text,
        option_a: q.option_a,
        option_b: q.option_b,
        option_c: q.option_c,
        option_d: q.option_d,
        difficulty: q.difficulty
      }));
      
      res.json(questionsForUser);
    }
  );
});

/* ---------------- GET QUESTIONS WITHOUT REPETITION ---------------- */
router.get("/:id/questions/new", (req, res) => {
  const assessmentId = req.params.id;
  const userId = req.query.userId;
  
  if (!userId) {
    return res.status(400).json({ message: "User ID required" });
  }
  
  // Get questions that user hasn't answered yet, with better randomization
  db.query(
    `SELECT q.* FROM questions q 
     LEFT JOIN user_answers ua ON q.id = ua.question_id AND ua.user_id = ?
     WHERE q.assessment_id = ? AND ua.question_id IS NULL
     ORDER BY RAND() LIMIT 10`,
    [userId, assessmentId],
    (err, results) => {
      if (err) {
        return res.status(500).json({ message: "Failed to fetch questions" });
      }
      
      // If user has answered all questions, get random ones with different difficulty mix
      if (results.length === 0) {
        db.query(
          `SELECT * FROM questions 
           WHERE assessment_id = ? 
           ORDER BY 
             CASE difficulty 
               WHEN 'Easy' THEN 1
               WHEN 'Medium' THEN 2
               WHEN 'Hard' THEN 3
               ELSE 4
             END,
             RAND() 
           LIMIT 10`,
          [assessmentId],
          (err, randomResults) => {
            if (err) {
              return res.status(500).json({ message: "Failed to fetch questions" });
            }
            
            const questionsForUser = randomResults.map(q => ({
              id: q.id,
              question_text: q.question_text,
              option_a: q.option_a,
              option_b: q.option_b,
              option_c: q.option_c,
              option_d: q.option_d,
              difficulty: q.difficulty
            }));
            
            res.json(questionsForUser);
          }
        );
        return;
      }
      
      // Transform questions for frontend (remove correct answers)
      const questionsForUser = results.map(q => ({
        id: q.id,
        question_text: q.question_text,
        option_a: q.option_a,
        option_b: q.option_b,
        option_c: q.option_c,
        option_d: q.option_d,
        difficulty: q.difficulty
      }));
      
      res.json(questionsForUser);
    }
  );
});

/* ---------------- SUBMIT ASSESSMENT ---------------- */
router.post("/:id/submit", (req, res) => {
  const assessmentId = req.params.id;
  const { userId, answers, timeTaken, isPreAssessment } = req.body; // answers: {questionId: selectedAnswer}
  
  if (!userId || !answers) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    // Get correct answers for all questions in this assessment
    db.query(
      "SELECT * FROM questions WHERE assessment_id = ?",
      [assessmentId],
      (err, questions) => {
        if (err) {
          return res.status(500).json({ message: "Failed to get questions" });
        }

        let correctCount = 0;
        const totalQuestions = questions.length;
        const userAnswerData = [];

        // Calculate score and track user answers
        questions.forEach(question => {
          const userAnswer = answers[question.id];
          const isCorrect = userAnswer === question.correct_answer;
          
          if (isCorrect) correctCount++;
          
          userAnswerData.push([
            null, // result_id (will be set after creating result)
            question.id,
            userAnswer,
            isCorrect
          ]);
        });

        const score = ((correctCount / totalQuestions) * 100).toFixed(2);

        // Store assessment result
        db.query(
          `INSERT INTO assessment_results 
           (user_id, assessment_id, score, total_questions, correct_answers, time_taken_minutes, completed_at, is_pre_assessment)
           VALUES (?, ?, ?, ?, ?, ?, NOW(), ?)`,
          [userId, assessmentId, score, totalQuestions, correctCount, timeTaken, isPreAssessment || false],
          (err, result) => {
            if (err) {
              console.error("Error storing result:", err);
              return res.status(500).json({ message: "Failed to store result" });
            }

            const resultId = result.insertId;

            // If this is a pre-assessment, mark user as having completed it
            if (isPreAssessment) {
              db.query(
                "UPDATE users SET pre_assessment_completed = TRUE WHERE id = ?",
                [userId],
                (err) => {
                  if (err) {
                    // If column doesn't exist, log but don't fail the submission
                    console.error("Failed to update user pre-assessment status (column may not exist):", err);
                  }
                }
              );
            }

            // Save user answers with the result ID
            userAnswerData.forEach(answerData => {
              answerData[0] = resultId; // Set the result_id
            });

            // Batch insert user answers
            const answerQuery = "INSERT INTO user_answers (result_id, question_id, selected_answer, is_correct) VALUES ?";
            db.query(answerQuery, [userAnswerData], (err) => {
              if (err) {
                console.error("Failed to save user answers:", err);
              }
            });

            // Generate course recommendations based on score
            generateRecommendations(userId, resultId, score, assessmentId);

            res.json({
              message: "Assessment submitted successfully",
              result: {
                id: resultId,
                score: parseFloat(score),
                totalQuestions,
                correctAnswers: correctCount,
                timeTaken
              }
            });
          }
        );
      }
    );
  } catch (error) {
    console.error("Assessment submission error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

/* ---------------- GET USER RESULTS ---------------- */
router.get("/results/:userId", (req, res) => {
  const userId = req.params.userId;
  
  db.query(
    `SELECT ar.*, a.title, a.category, a.description 
     FROM assessment_results ar 
     JOIN assessments a ON ar.assessment_id = a.id 
     WHERE ar.user_id = ? 
     ORDER BY ar.completed_at DESC`,
    [userId],
    (err, results) => {
      if (err) {
        return res.status(500).json({ message: "Failed to fetch results" });
      }
      res.json(results);
    }
  );
});

/* ---------------- GET RECOMMENDATIONS ---------------- */
router.get("/recommendations/:userId", (req, res) => {
  const userId = req.params.userId;
  
  db.query(
    `SELECT cr.* FROM course_recommendations cr 
     WHERE cr.user_id = ? 
     ORDER BY cr.recommendation_score DESC 
     LIMIT 10`,
    [userId],
    (err, results) => {
      if (err) {
        return res.status(500).json({ message: "Failed to fetch recommendations" });
      }
      res.json(results);
    }
  );
});

/* ---------------- GENERATE RECOMMENDATIONS ---------------- */
function generateRecommendations(userId, resultId, score, assessmentId) {
  const recommendations = [];
  
  // Basic recommendation logic based on score ranges
  if (score >= 80) {
    recommendations.push(
      ['Advanced Network Security', 'Network Security', 'Advanced', 95, 'Excellent performance! Ready for advanced topics.'],
      ['Penetration Testing Advanced', 'VAPT', 'Advanced', 90, 'Strong foundation in security concepts.'],
      ['Security Operations Center Management', 'SOC', 'Advanced', 88, 'Ready for leadership roles in SOC.']
    );
  } else if (score >= 60) {
    recommendations.push(
      ['Network Security Fundamentals', 'Network Security', 'Intermediate', 85, 'Good foundation, strengthen core concepts.'],
      ['VAPT Basics', 'VAPT', 'Intermediate', 80, 'Ready for intermediate vulnerability assessment.'],
      ['SOC Analyst Training', 'SOC', 'Intermediate', 78, 'Build on your security operations knowledge.']
    );
  } else {
    recommendations.push(
      ['Cybersecurity Fundamentals', 'Cybersecurity Basics', 'Beginner', 90, 'Start with the basics to build strong foundation.'],
      ['Introduction to Network Security', 'Network Security', 'Beginner', 85, 'Essential networking concepts for security.'],
      ['Basic Security Concepts', 'Cybersecurity Basics', 'Beginner', 88, 'Core security principles and practices.']
    );
  }

  // Insert recommendations into database
  const recommendationData = recommendations.map(rec => [
    userId, resultId, rec[0], rec[1], rec[2], rec[3], rec[4]
  ]);

  const query = "INSERT INTO course_recommendations (user_id, assessment_result_id, course_name, course_category, difficulty_level, recommendation_score, reason) VALUES ?";
  db.query(query, [recommendationData], (err) => {
    if (err) {
      console.error("Failed to save recommendations:", err);
    }
  });
}

module.exports = router;
