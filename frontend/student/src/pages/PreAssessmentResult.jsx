import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Layout, Card, Typography, Button, Row, Col, Statistic, Progress, Tag, message, Spin } from "antd";
import { TrophyOutlined, CheckCircleOutlined, CloseCircleOutlined, DashboardOutlined, ClockCircleOutlined } from "@ant-design/icons";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const PreAssessmentResult = () => {
  const navigate = useNavigate();
  const { resultId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (resultId === "latest") {
      // Handle the "latest" case - get result from localStorage
      const recentResult = localStorage.getItem("recentAssessmentResult");
      if (recentResult) {
        const resultData = JSON.parse(recentResult);
        // Transform the data to match expected format
        const transformedResult = {
          id: "latest",
          score: resultData.score || 0,
          correct_answers: resultData.correctAnswers || 0,
          total_questions: resultData.totalQuestions || 0,
          time_taken_minutes: resultData.timeTaken || 0,
          skill_level: resultData.skillLevel || "Beginner"
        };
        setResult(transformedResult);
        localStorage.removeItem("recentAssessmentResult"); // Clean up
      } else {
        message.error("No recent result found");
        navigate("/dashboard");
      }
      setLoading(false);
    } else {
      fetchResult();
    }
  }, [resultId]);

  const fetchResult = async () => {
    try {
      const userRaw = localStorage.getItem("user");
      if (!userRaw) {
        navigate("/login");
        return;
      }

      const user = JSON.parse(userRaw);
      if (!user?.id) {
        navigate("/login");
        return;
      }

      const response = await fetch(`http://localhost:5000/api/assessments/results/${user.id}`);
      if (!response.ok) {
        message.error("Failed to load results");
        navigate("/dashboard");
        return;
      }

      const results = await response.json();
      const found = Array.isArray(results) ? results.find(r => String(r.id) === String(resultId)) : null;

      if (!found) {
        message.error("Result not found");
        navigate("/dashboard");
        return;
      }

      setResult(found);
    } catch (error) {
      console.error("Failed to fetch result:", error);
      message.error("Error loading results");
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const getSkillLevelColor = (level) => {
    switch (level) {
      case "Beginner":
        return "#ff4d4f";
      case "Intermediate":
        return "#faad14";
      case "Advanced":
        return "#52c41a";
      default:
        return "#666";
    }
  };

  const getSkillLevelIcon = (level) => {
    switch (level) {
      case "Beginner":
        return <CloseCircleOutlined style={{ color: "#ff4d4f" }} />;
      case "Intermediate":
        return <CheckCircleOutlined style={{ color: "#faad14" }} />;
      case "Advanced":
        return <TrophyOutlined style={{ color: "#52c41a" }} />;
      default:
        return <CheckCircleOutlined />;
    }
  };

  const getScoreColor = (score) => {
    if (score < 40) return "#ff4d4f";
    if (score <= 70) return "#faad14";
    return "#52c41a";
  };

  const getProgressColor = (score) => {
    if (score < 40) return "#ff4d4f";
    if (score <= 70) return "#faad14";
    return "#52c41a";
  };

  const getRecommendations = (level) => {
    switch (level) {
      case "Beginner":
        return [
          "Start with fundamental cybersecurity concepts",
          "Focus on basic network security principles",
          "Learn about common malware types and prevention",
          "Practice identifying phishing attempts"
        ];
      case "Intermediate":
        return [
          "Deepen your knowledge of cryptography",
          "Study advanced network security protocols",
          "Learn about security frameworks and compliance",
          "Practice security assessment methodologies"
        ];
      case "Advanced":
        return [
          "Explore advanced threat hunting techniques",
          "Study penetration testing methodologies",
          "Learn about security architecture design",
          "Focus on emerging cybersecurity technologies"
        ];
      default:
        return [];
    }
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: "100vh", background: "#f0f2f5" }}>
        <Content style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
          <Card style={{ textAlign: "center", padding: "40px" }}>
            <Spin size="large" />
            <Title level={4} style={{ marginTop: "16px", marginBottom: 0 }}>
              Loading Results...
            </Title>
          </Card>
        </Content>
      </Layout>
    );
  }

  if (!result) {
    return (
      <Layout style={{ minHeight: "100vh", background: "#f0f2f5" }}>
        <Content style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
          <Card style={{ textAlign: "center", padding: "40px" }}>
            <Title level={4}>Results Not Found</Title>
            <Button type="primary" onClick={() => navigate("/dashboard")}>
              Go to Dashboard
            </Button>
          </Card>
        </Content>
      </Layout>
    );
  }

  const score = result.score || 0;
  const skillLevel = result.skill_level || "Beginner";
  const recommendations = getRecommendations(skillLevel);

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      <Header style={{ 
        background: "#fff", 
        padding: "0 24px", 
        borderBottom: "1px solid #e8e8e8",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <Title level={4} style={{ margin: 0, color: "#1890ff" }}>
              <TrophyOutlined style={{ marginRight: 8 }} />
              Pre-Assessment Results
            </Title>
            <Text type="secondary" style={{ fontSize: "14px" }}>
              Your cybersecurity knowledge evaluation
            </Text>
          </div>
        </div>
      </Header>

      <Content style={{ padding: "24px" }}>
        <Row justify="center">
          <Col xs={24} lg={20} xl={18}>
            {/* Main Result Card */}
            <Card style={{ marginBottom: "24px", borderRadius: "8px", textAlign: "center", padding: "40px" }}>
              <div style={{ marginBottom: "32px" }}>
                {getSkillLevelIcon(skillLevel)}
                <Title level={3} style={{ margin: "16px 0 8px", color: getSkillLevelColor(skillLevel) }}>
                  {skillLevel} Level
                </Title>
                <Text type="secondary" style={{ fontSize: "16px" }}>
                  Cybersecurity Knowledge Assessment
                </Text>
              </div>

              <Row gutter={[32, 32]} justify="center">
                <Col xs={24} sm={12} md={8}>
                  <Statistic
                    title="Your Score"
                    value={score}
                    suffix="%"
                    valueStyle={{ color: getScoreColor(score), fontSize: "48px", fontWeight: "bold" }}
                  />
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Statistic
                    title="Correct Answers"
                    value={result.correct_answers || 0}
                    suffix={`/ ${result.total_questions || 0}`}
                    valueStyle={{ color: "#1890ff", fontSize: "48px", fontWeight: "bold" }}
                  />
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Statistic
                    title="Time Taken"
                    value={result.time_taken_minutes || 0}
                    suffix="min"
                    prefix={<ClockCircleOutlined />}
                    valueStyle={{ color: "#666", fontSize: "48px", fontWeight: "bold" }}
                  />
                </Col>
              </Row>

              <div style={{ marginTop: "32px" }}>
                <Progress
                  type="circle"
                  percent={score}
                  strokeColor={getProgressColor(score)}
                  width={120}
                  format={(percent) => `${percent}%`}
                />
              </div>
            </Card>

            {/* Skill Level Details */}
            <Row gutter={[24, 24]}>
              <Col xs={24} md={12}>
                <Card title="Skill Level Analysis" style={{ borderRadius: "8px" }}>
                  <div style={{ textAlign: "center", marginBottom: "24px" }}>
                    <Tag 
                      color={getSkillLevelColor(skillLevel)}
                      style={{ fontSize: "16px", padding: "8px 16px" }}
                    >
                      {skillLevel}
                    </Tag>
                  </div>
                  
                  <div style={{ marginBottom: "16px" }}>
                    <Text strong>Performance Range:</Text>
                    <div style={{ marginTop: "8px" }}>
                      <Progress 
                        percent={score} 
                        strokeColor={getProgressColor(score)}
                        showInfo={false}
                      />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "4px" }}>
                      <Text type="secondary" style={{ fontSize: "12px" }}>0%</Text>
                      <Text type="secondary" style={{ fontSize: "12px" }}>100%</Text>
                    </div>
                  </div>

                  <div>
                    <Text strong>Score Ranges:</Text>
                    <ul style={{ marginTop: "8px", paddingLeft: "20px" }}>
                      <li><Text type="danger">Beginner: Below 40%</Text></li>
                      <li><Text type="warning">Intermediate: 40% - 70%</Text></li>
                      <li><Text type="success">Advanced: Above 70%</Text></li>
                    </ul>
                  </div>
                </Card>
              </Col>

              <Col xs={24} md={12}>
                <Card title="Recommended Learning Path" style={{ borderRadius: "8px" }}>
                  <ul style={{ paddingLeft: "20px" }}>
                    {recommendations.map((rec, index) => (
                      <li key={index} style={{ marginBottom: "8px" }}>
                        <Text>{rec}</Text>
                      </li>
                    ))}
                  </ul>
                </Card>
              </Col>
            </Row>

            {/* Action Button */}
            <Card style={{ marginTop: "24px", borderRadius: "8px", textAlign: "center", padding: "32px" }}>
              <Title level={4} style={{ marginBottom: "16px" }}>
                Congratulations on Completing the Pre-Assessment!
              </Title>
              <Text type="secondary" style={{ display: "block", marginBottom: "24px" }}>
                Your results have been saved and will help us personalize your learning experience.
              </Text>
              <Button
                type="primary"
                size="large"
                icon={<DashboardOutlined />}
                onClick={() => navigate("/dashboard")}
                style={{
                  background: "#1890ff",
                  borderColor: "#1890ff",
                  minWidth: "200px",
                  height: "48px",
                  fontSize: "16px"
                }}
              >
                Continue to Dashboard
              </Button>
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

export default PreAssessmentResult;
