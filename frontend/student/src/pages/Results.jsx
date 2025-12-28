import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card, Typography, Button, Progress, Tag, Space, Divider } from "antd";
import { TrophyOutlined, CheckCircleOutlined, ArrowRightOutlined } from "@ant-design/icons";

const { Title, Paragraph, Text } = Typography;

const Results = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    // Get result data from location state or localStorage
    if (location.state?.result) {
      setResult(location.state.result);
      setLoading(false);
    } else {
      // Fallback: check if we have recent result in localStorage
      const recentResult = localStorage.getItem("recentAssessmentResult");
      if (recentResult) {
        setResult(JSON.parse(recentResult));
        localStorage.removeItem("recentAssessmentResult"); // Clean up
      }
      setLoading(false);
    }
  }, [location.state]);

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return "#52c41a"; // green
    if (percentage >= 60) return "#faad14"; // orange
    return "#f5222d"; // red
  };

  const getSkillLevelTag = (level) => {
    const colors = {
      Beginner: "blue",
      Intermediate: "orange", 
      Advanced: "purple"
    };
    return <Tag color={colors[level] || "default"}>{level}</Tag>;
  };

  const getPerformanceMessage = (percentage) => {
    if (percentage >= 90) return "Outstanding! You have excellent knowledge.";
    if (percentage >= 80) return "Great job! You have strong understanding.";
    if (percentage >= 70) return "Good work! You have solid knowledge.";
    if (percentage >= 60) return "Nice effort! Consider reviewing some topics.";
    return "Keep learning! Focus on the fundamentals.";
  };

  if (loading) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        height: "100vh",
        flexDirection: "column"
      }}>
        <div>Loading your results...</div>
      </div>
    );
  }

  if (!result) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        height: "100vh",
        flexDirection: "column"
      }}>
        <Title level={3}>No Results Found</Title>
        <Paragraph>
          We couldn't find your assessment results. Please complete the assessment first.
        </Paragraph>
        <Button type="primary" onClick={() => navigate("/dashboard")}>
          Go to Dashboard
        </Button>
      </div>
    );
  }

  const percentage = Math.round((result.correctAnswers / result.totalQuestions) * 100);

  return (
    <div style={{
      width: "100%",
      height: "100vh",
      padding: "24px",
      background: "#f0f2f5",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      overflow: "hidden"
    }}>
      <Card
        style={{
          width: "100%",
          maxWidth: "800px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
          borderRadius: "16px",
          border: "none",
          maxHeight: "calc(100vh - 48px)",
          overflow: "auto"
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <TrophyOutlined 
            style={{ 
              fontSize: "64px", 
              color: getScoreColor(percentage),
              marginBottom: "16px"
            }} 
          />
          <Title level={2} style={{ margin: 0, color: "#262626" }}>
            Assessment Results
          </Title>
          <Paragraph style={{ color: "#8c8c8c", marginTop: "8px" }}>
            Here's how you performed on the pre-assessment
          </Paragraph>
        </div>

        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ marginBottom: "16px" }}>
            <Title level={1} style={{ 
              margin: 0, 
              color: getScoreColor(percentage),
              fontSize: "48px"
            }}>
              {result.correctAnswers}/{result.totalQuestions}
            </Title>
            <Text style={{ fontSize: "18px", color: "#8c8c8c" }}>
              Questions Correct
            </Text>
          </div>

          <Progress
            type="circle"
            percent={percentage}
            strokeColor={getScoreColor(percentage)}
            size={120}
            format={(percent) => `${percent}%`}
            style={{ marginBottom: "16px" }}
          />

          <div style={{ marginBottom: "24px" }}>
            <Text style={{ fontSize: "16px", fontStyle: "italic" }}>
              {getPerformanceMessage(percentage)}
            </Text>
          </div>
        </div>

        <Divider />

        <div style={{ marginBottom: "32px" }}>
          <Space direction="vertical" size="middle" style={{ width: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Text strong>Score:</Text>
              <Text>{result.score} points</Text>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Text strong>Skill Level:</Text>
              {getSkillLevelTag(result.skillLevel)}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Text strong>Time Taken:</Text>
              <Text>{result.timeTaken} minutes</Text>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Text strong>Accuracy:</Text>
              <Text>{percentage}%</Text>
            </div>
          </Space>
        </div>

        <div style={{ textAlign: "center" }}>
          <Button 
            type="primary" 
            size="large"
            icon={<ArrowRightOutlined />}
            onClick={() => navigate("/dashboard")}
            style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              border: "none",
              borderRadius: "8px",
              height: "48px",
              paddingLeft: "24px",
              paddingRight: "24px"
            }}
          >
            Continue to Dashboard
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Results;
