import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Layout, Card, Typography, Button, Space, Radio, message, Row, Col, Spin } from "antd";
import { FileTextOutlined, RightOutlined, LeftOutlined } from "@ant-design/icons";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const Assessment = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [startTime, setStartTime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAssessment();
    setStartTime(Date.now());
  }, [id]);

  const fetchAssessment = async () => {
    try {
      const assessmentRes = await fetch(`http://localhost:5000/api/assessments/${id}`);
      const assessmentData = await assessmentRes.json();

      if (!assessmentRes.ok) {
        message.error("Assessment not found");
        navigate("/dashboard");
        return;
      }

      const questionsRes = await fetch(
        `http://localhost:5000/api/assessments/${id}/questions`
      );
      const questionsData = await questionsRes.json();

      setAssessment(assessmentData);
      setQuestions(questionsData);
    } catch (error) {
      message.error("Failed to load assessment");
      navigate("/dashboard");
    } finally {
      setLoading(false);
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

  const handleSubmit = async () => {
    const unanswered = questions.filter(q => !answers[q.id]);
    if (unanswered.length > 0) {
      message.warning("Please answer all questions before submitting.");
      return;
    }

    setSubmitting(true);

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const timeTaken = Math.round((Date.now() - startTime) / 60000);

      const response = await fetch(
        `http://localhost:5000/api/assessments/${id}/submit`,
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

      const result = await response.json();

      if (!response.ok) {
        message.error(result.message || "Submission failed");
        return;
      }

      message.success("Assessment submitted successfully!");
      navigate(`/assessment/result/${result.result.id}`);
    } catch (error) {
      message.error("Server error. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: "100vh", background: "#f0f2f5" }}>
        <Content style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
          <Spin size="large" />
        </Content>
      </Layout>
    );
  }

  const currentQ = questions[currentQuestion];

  return (
    <Layout style={{ minHeight: "100vh", background: "#f0f2f5" }}>
      <Header style={{ background: "#fff", padding: "0 24px" }}>
        <Title level={4} style={{ margin: 0 }}>
          {assessment?.title}
        </Title>
        <Text type="secondary">{assessment?.description}</Text>
      </Header>

      <Content style={{ padding: "24px" }}>
        <Row justify="center">
          <Col xs={24} md={20} lg={16}>
            <Card>
              <Title level={5}>
                <FileTextOutlined style={{ marginRight: 8 }} />
                Question {currentQuestion + 1}
              </Title>

              <Title level={4} style={{ marginBottom: 24 }}>
                {currentQ?.question_text}
              </Title>

              <Radio.Group
                onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                value={answers[currentQ.id]}
                style={{ width: "100%" }}
              >
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Radio value="A" style={optionStyle}>
                    <Text strong>A.</Text> {currentQ?.option_a}
                  </Radio>
                  <Radio value="B" style={optionStyle}>
                    <Text strong>B.</Text> {currentQ?.option_b}
                  </Radio>
                  <Radio value="C" style={optionStyle}>
                    <Text strong>C.</Text> {currentQ?.option_c}
                  </Radio>
                  <Radio value="D" style={optionStyle}>
                    <Text strong>D.</Text> {currentQ?.option_d}
                  </Radio>
                </Space>
              </Radio.Group>

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
                <Button
                  icon={<LeftOutlined />}
                  onClick={handlePrevious}
                  disabled={currentQuestion === 0}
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
                  >
                    Submit
                  </Button>
                ) : (
                  <Button
                    type="primary"
                    icon={<RightOutlined />}
                    onClick={handleNext}
                    disabled={!answers[currentQ.id]}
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

const optionStyle = {
  padding: "12px",
  border: "1px solid #d9d9d9",
  borderRadius: "6px",
  width: "100%"
};

export default Assessment;
