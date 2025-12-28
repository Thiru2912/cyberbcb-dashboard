import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Layout, Card, Typography, Button, Space, Radio, message, Row, Col, Spin, Progress, Alert } from "antd";
import { FileTextOutlined, RightOutlined, LeftOutlined, TrophyOutlined, ClockCircleOutlined } from "@ant-design/icons";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

// Hardcoded pre-assessment questions (moved from backend)
const PRE_ASSESSMENT_QUESTIONS = [
  {
    id: 1,
    question_text: "What is the primary purpose of cybersecurity?",
    option_a: "To prevent all cyber attacks",
    option_b: "To protect digital assets and ensure data confidentiality, integrity, and availability",
    option_c: "To hack into systems",
    option_d: "To install antivirus software",
    correct_answer: "B"
  },
  {
    id: 2,
    question_text: "Which of the following is a common type of malware?",
    option_a: "Firewall",
    option_b: "Antivirus",
    option_c: "Ransomware",
    option_d: "Encryption",
    correct_answer: "C"
  },
  {
    id: 3,
    question_text: "What does HTTPS stand for?",
    option_a: "HyperText Transfer Protocol Secure",
    option_b: "High Tech Transfer Protocol Secure",
    option_c: "Home Page Transfer Protocol Secure",
    option_d: "HyperText Transfer Protocol System",
    correct_answer: "A"
  },
  {
    id: 4,
    question_text: "What is phishing?",
    option_a: "A type of computer virus",
    option_b: "A fraudulent attempt to obtain sensitive information by disguising as a trustworthy entity",
    option_c: "A network security protocol",
    option_d: "A type of firewall",
    correct_answer: "B"
  },
  {
    id: 5,
    question_text: "Which encryption algorithm is commonly used for secure communications?",
    option_a: "DES",
    option_b: "MD5",
    option_c: "AES",
    option_d: "SHA-1",
    correct_answer: "C"
  },
  {
    id: 6,
    question_text: "What is a firewall?",
    option_a: "A type of malware",
    option_b: "A network security system that monitors and controls incoming/outgoing traffic",
    option_c: "A password manager",
    option_d: "A web browser",
    correct_answer: "B"
  },
  {
    id: 7,
    question_text: "What is two-factor authentication (2FA)?",
    option_a: "Using two passwords",
    option_b: "A security process requiring two different types of identification",
    option_c: "Encrypting data twice",
    option_d: "Having two antivirus programs",
    correct_answer: "B"
  },
  {
    id: 8,
    question_text: "What is a DDoS attack?",
    option_a: "Distributed Denial of Service attack",
    option_b: "Direct Data Overload attack",
    option_c: "Dynamic Database Operating System attack",
    option_d: "Digital Data Storage attack",
    correct_answer: "A"
  },
  {
    id: 9,
    question_text: "What is the purpose of a VPN?",
    option_a: "To speed up internet connection",
    option_b: "To create a secure, encrypted connection over a public network",
    option_c: "To download files faster",
    option_d: "To block advertisements",
    correct_answer: "B"
  },
  {
    id: 10,
    question_text: "What is social engineering in cybersecurity?",
    option_a: "Writing secure code",
    option_b: "Psychological manipulation to trick people into revealing confidential information",
    option_c: "Building security systems",
    option_d: "Network configuration",
    correct_answer: "B"
  }
];

const PreAssessment = () => {
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTime] = useState(Date.now());
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if user already completed pre-assessment
    const userData = JSON.parse(localStorage.getItem("user"));
    if (!userData || !userData.id) {
      navigate("/");
      return;
    }

    if (userData.hasCompletedPreAssessment) {
      navigate("/dashboard");
      return;
    }

    // Set questions from frontend data
    setQuestions(PRE_ASSESSMENT_QUESTIONS);
    setAssessment({
      title: "Cybersecurity Fundamentals Pre-Assessment",
      description: "This assessment helps us understand your current cybersecurity knowledge level"
    });
    setLoading(false);
  }, []);

  const handleReturnToLogin = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleRetry = () => {
    setError(null);
    setCurrentQuestion(0);
    setAnswers({});
    setLoading(false);
    setQuestions(PRE_ASSESSMENT_QUESTIONS);
  };

  const handleSubmit = async () => {
    if (!questions || questions.length === 0) {
      message.error("No questions available");
      return;
    }

    const unanswered = questions.filter(q => !answers[q.id]);
    if (unanswered.length > 0) {
      message.warning("Please answer all questions before submitting.");
      return;
    }

    setSubmitting(true);

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user || !user.id) {
        message.error("User not found");
        navigate("/");
        return;
      }

      const timeTaken = Math.round((Date.now() - startTime) / 60000);

      // Send answers to backend for verification and scoring
      const response = await fetch(
        `http://localhost:5000/api/pre-assessment/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            answers,
            timeTaken
          })
        }
      );

      if (!response.ok) {
        let result = null;
        try {
          result = await response.json();
        } catch {
          result = null;
        }

        const msg =
          (result && (result.details ? `${result.message} (${result.details})` : result.message)) ||
          `Submission failed (HTTP ${response.status})`;
        message.error(msg);
        return;
      }

      const result = await response.json();
      
      // Update user data in localStorage
      const updatedUser = {
        ...user,
        hasCompletedPreAssessment: true,
        preAssessmentScore: result.result.score,
        preAssessmentLevel: result.result.skillLevel
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      
      // Store result data for the Results page
      localStorage.setItem("recentAssessmentResult", JSON.stringify(result.result));
      
      // Navigate to frontend results page
      navigate("/results", { state: { result: result.result } });
    } catch (error) {
      console.error("Submission error:", error);
      message.error("Server error. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnswerChange = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const getProgressPercentage = () => {
    if (!questions || questions.length === 0) return 0;
    return Math.round((Object.keys(answers).length / questions.length) * 100);
  };

  const getElapsedTime = () => {
    return Math.round((Date.now() - startTime) / 60000);
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: "100vh", background: "#f0f2f5" }}>
        <Content style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
          <Card style={{ textAlign: "center", padding: "40px" }}>
            <Spin size="large" />
            <Title level={4} style={{ marginTop: "16px", marginBottom: 0 }}>
              Loading Pre-Assessment...
            </Title>
          </Card>
        </Content>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout style={{ minHeight: "100vh", background: "#f0f2f5" }}>
        <Content style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
          <Card style={{ textAlign: "center", padding: "40px", maxWidth: "500px" }}>
            <Alert
              message="Error"
              description={error}
              type="error"
              showIcon
              style={{ marginBottom: "24px" }}
            />
            <Space>
              <Button type="primary" onClick={handleRetry}>
                Retry
              </Button>
              <Button onClick={handleReturnToLogin}>Return to Login</Button>
            </Space>
          </Card>
        </Content>
      </Layout>
    );
  }

  const currentQ = questions[currentQuestion];

  if (!currentQ) {
    return (
      <Layout style={{ minHeight: "100vh", background: "#f0f2f5" }}>
        <Content style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
          <Card style={{ textAlign: "center", padding: "40px" }}>
            <Spin size="large" />
            <Title level={4} style={{ marginTop: "16px", marginBottom: 0 }}>
              Loading Question...
            </Title>
          </Card>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      <Header style={{ 
        background: "#fff", 
        height: "auto",
        lineHeight: "normal",
        padding: "12px 24px",
        borderBottom: "1px solid #e8e8e8",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
            <TrophyOutlined style={{ color: "#1890ff", marginTop: "4px" }} />
            <div>
              <Title level={4} style={{ margin: 0, color: "#1890ff" }}>
                Pre-Assessment Test
              </Title>
              <Text type="secondary" style={{ fontSize: "14px" }}>
                Cybersecurity Fundamentals Evaluation
              </Text>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <ClockCircleOutlined style={{ marginRight: 6, color: "#666" }} />
              <Text>{getElapsedTime()} min</Text>
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <Text strong>{currentQuestion + 1} / {questions.length}</Text>
            </div>
          </div>
        </div>
      </Header>

      <Content style={{ padding: "24px" }}>
        <Row justify="center">
          <Col xs={24} lg={18} xl={16}>
            {/* Progress Card */}
            <Card style={{ marginBottom: "24px", borderRadius: "8px" }}>
              <div style={{ marginBottom: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <Text strong>Overall Progress</Text>
                  <Text strong>{getProgressPercentage()}%</Text>
                </div>
                <Progress 
                  percent={getProgressPercentage()} 
                  strokeColor={{
                    "0%": "#108ee9",
                    "100%": "#87d068",
                  }}
                  size="small"
                />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Text type="secondary">Answered: {Object.keys(answers).length} of {questions.length} questions</Text>
                <Text type="secondary">Time Elapsed: {getElapsedTime()} minutes</Text>
              </div>
            </Card>

            {/* Question Card */}
            <Card style={{ borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
              <div style={{ marginBottom: "32px" }}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: "16px" }}>
                  <div style={{
                    background: "#1890ff",
                    color: "white",
                    borderRadius: "50%",
                    width: "32px",
                    height: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: "12px",
                    fontSize: "14px",
                    fontWeight: "bold"
                  }}>
                    {currentQuestion + 1}
                  </div>
                  <Title level={5} style={{ margin: 0, color: "#666" }}>
                    Question {currentQuestion + 1} of {questions.length}
                  </Title>
                </div>

                <Title level={4} style={{ marginBottom: 24, lineHeight: 1.4 }}>
                  {currentQ?.question_text}
                </Title>

                <Radio.Group
                  onChange={(e) => handleAnswerChange(currentQ?.id, e.target.value)}
                  value={answers[currentQ?.id]}
                  style={{ width: "100%" }}
                >
                  <Space direction="vertical" style={{ width: "100%" }} size="middle">
                    <Radio value="A" style={{
                      padding: "16px",
                      border: answers[currentQ?.id] === "A" ? "2px solid #1890ff" : "1px solid #d9d9d9",
                      borderRadius: "8px",
                      width: "100%",
                      backgroundColor: answers[currentQ?.id] === "A" ? "#f6ffed" : "fff",
                      display: "block"
                    }}>
                      <Text strong style={{ color: answers[currentQ?.id] === "A" ? "#1890ff" : "#666" }}>A.</Text> {currentQ?.option_a}
                    </Radio>
                    <Radio value="B" style={{
                      padding: "16px",
                      border: answers[currentQ?.id] === "B" ? "2px solid #1890ff" : "1px solid #d9d9d9",
                      borderRadius: "8px",
                      width: "100%",
                      backgroundColor: answers[currentQ?.id] === "B" ? "#f6ffed" : "#fff",
                      display: "block"
                    }}>
                      <Text strong style={{ color: answers[currentQ?.id] === "B" ? "#1890ff" : "#666" }}>B.</Text> {currentQ?.option_b}
                    </Radio>
                    <Radio value="C" style={{
                      padding: "16px",
                      border: answers[currentQ?.id] === "C" ? "2px solid #1890ff" : "1px solid #d9d9d9",
                      borderRadius: "8px",
                      width: "100%",
                      backgroundColor: answers[currentQ?.id] === "C" ? "#f6ffed" : "#fff",
                      display: "block"
                    }}>
                      <Text strong style={{ color: answers[currentQ?.id] === "C" ? "#1890ff" : "#666" }}>C.</Text> {currentQ?.option_c}
                    </Radio>
                    <Radio value="D" style={{
                      padding: "16px",
                      border: answers[currentQ?.id] === "D" ? "2px solid #1890ff" : "1px solid #d9d9d9",
                      borderRadius: "8px",
                      width: "100%",
                      backgroundColor: answers[currentQ?.id] === "D" ? "#f6ffed" : "#fff",
                      display: "block"
                    }}>
                      <Text strong style={{ color: answers[currentQ?.id] === "D" ? "#1890ff" : "#666" }}>D.</Text> {currentQ?.option_d}
                    </Radio>
                  </Space>
                </Radio.Group>
              </div>

              {/* Navigation Buttons */}
              <div style={{ 
                display: "flex", 
                justifyContent: "space-between", 
                alignItems: "center",
                paddingTop: "24px",
                borderTop: "1px solid #f0f0f0"
              }}>
                <Button
                  icon={<LeftOutlined />}
                  onClick={handlePrevious}
                  disabled={currentQuestion === 0}
                  size="large"
                >
                  Previous
                </Button>

                {currentQuestion === questions.length - 1 ? (
                  <Button
                    type="primary"
                    size="large"
                    onClick={handleSubmit}
                    loading={submitting}
                    disabled={!answers[currentQ.id]}
                    style={{ 
                      background: "#52c41a", 
                      borderColor: "#52c41a",
                      minWidth: "120px"
                    }}
                  >
                    {submitting ? "Submitting..." : "Submit Assessment"}
                  </Button>
                ) : (
                  <Button
                    type="primary"
                    icon={<RightOutlined />}
                    onClick={handleNext}
                    disabled={!answers[currentQ.id]}
                    size="large"
                  >
                    Next
                  </Button>
                )}
              </div>
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

export default PreAssessment;
