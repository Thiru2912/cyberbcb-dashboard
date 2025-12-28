import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Layout, Card, Typography, Button, Space, Row, Col, Progress, Statistic, List, Tag, Divider } from "antd";
import { 
  TrophyOutlined, 
  BookOutlined, 
  RightOutlined, 
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  StarOutlined
} from '@ant-design/icons';

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;

const AssessmentResult = () => {
  const navigate = useNavigate();
  const { resultId } = useParams();
  const [result, setResult] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      
      // Fetch user results to find the specific result
      const resultsRes = await fetch(`http://localhost:5000/api/assessments/results/${user.id}`);
      const resultsData = await resultsRes.json();
      
      const currentResult = resultsData.find(r => r.id == resultId);
      
      if (!currentResult) {
        navigate("/dashboard");
        return;
      }

      setResult(currentResult);

      // Fetch recommendations
      const recRes = await fetch(`http://localhost:5000/api/assessments/recommendations/${user.id}`);
      const recData = await recRes.json();
      setRecommendations(recData);

    } catch (error) {
      console.error("Failed to fetch result:", error);
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#52c41a';
    if (score >= 60) return '#faad14';
    return '#ff4d4f';
  };

  const getScoreMessage = (score) => {
    if (score >= 80) return 'Excellent! You have mastered this topic.';
    if (score >= 60) return 'Good job! You have a solid understanding.';
    return 'Keep learning! Focus on the fundamentals.';
  };

  const getPerformanceLevel = (score) => {
    if (score >= 80) return 'Advanced';
    if (score >= 60) return 'Intermediate';
    return 'Beginner';
  };

  const getDifficultyColor = (level) => {
    switch(level) {
      case 'Beginner': return 'green';
      case 'Intermediate': return 'orange';
      case 'Advanced': return 'red';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
        <Content style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div>Loading results...</div>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ 
        background: '#fff', 
        padding: '0 24px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        boxShadow: '0 1px 4px rgba(0,21,41,.08)'
      }}>
        <Title level={4} style={{ margin: 0 }}>Assessment Results</Title>
        <Button onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
      </Header>

      <Content style={{ padding: '24px' }}>
        <Row gutter={[24, 24]}>
          {/* Score Overview */}
          <Col xs={24} md={12}>
            <Card>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <TrophyOutlined style={{ fontSize: '48px', color: getScoreColor(result.score), marginBottom: '16px' }} />
                <Title level={2} style={{ color: getScoreColor(result.score), margin: '16px 0 8px' }}>
                  {result.score}%
                </Title>
                <Text type="secondary" style={{ fontSize: '16px' }}>
                  {getScoreMessage(result.score)}
                </Text>
              </div>

              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Statistic
                    title="Correct Answers"
                    value={result.correct_answers}
                    suffix={`/ ${result.total_questions}`}
                    prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                  />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="Time Taken"
                    value={result.time_taken_minutes || 0}
                    suffix=" min"
                    prefix={<ClockCircleOutlined />}
                  />
                </Col>
              </Row>

              <Divider />

              <div>
                <Text strong>Performance Level: </Text>
                <Tag color={getDifficultyColor(getPerformanceLevel(result.score))}>
                  {getPerformanceLevel(result.score)}
                </Tag>
              </div>
            </Card>
          </Col>

          {/* Assessment Details */}
          <Col xs={24} md={12}>
            <Card title="Assessment Details">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <Text strong>Assessment:</Text> <Text>{result.title}</Text>
                </div>
                <div>
                  <Text strong>Category:</Text> <Tag>{result.category}</Tag>
                </div>
                <div>
                  <Text strong>Completed:</Text> {new Date(result.completed_at).toLocaleString()}
                </div>
                
                <div style={{ marginTop: '16px' }}>
                  <Text strong>Score Breakdown:</Text>
                  <Progress 
                    percent={result.score} 
                    strokeColor={getScoreColor(result.score)}
                    showInfo={false}
                    style={{ marginTop: '8px' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                    <Text type="secondary">0%</Text>
                    <Text type="secondary">100%</Text>
                  </div>
                </div>
              </Space>
            </Card>
          </Col>

          {/* Course Recommendations */}
          <Col xs={24}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <BookOutlined style={{ marginRight: '8px' }} />
                  Recommended Courses
                </div>
              }
            >
              {recommendations.length > 0 ? (
                <List
                  dataSource={recommendations}
                  renderItem={(item, index) => (
                    <List.Item
                      actions={[
                        <Button 
                          type="primary" 
                          icon={<RightOutlined />}
                          onClick={() => navigate("/courses")}
                        >
                          View Course
                        </Button>
                      ]}
                    >
                      <List.Item.Meta
                        avatar={<StarOutlined style={{ fontSize: '24px', color: '#faad14' }} />}
                        title={
                          <div>
                            {item.course_name}
                            <Tag color={getDifficultyColor(item.difficulty_level)} style={{ marginLeft: '8px' }}>
                              {item.difficulty_level}
                            </Tag>
                          </div>
                        }
                        description={
                          <div>
                            <Text type="secondary">{item.reason}</Text>
                            <div style={{ marginTop: '4px' }}>
                              <Text strong>Match Score: </Text>
                              <Text style={{ color: '#1890ff' }}>{item.recommendation_score}%</Text>
                            </div>
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              ) : (
                <div style={{ textAlign: 'center', padding: '32px' }}>
                  <BookOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                  <Title level={4} type="secondary">No recommendations available</Title>
                  <Text type="secondary">Complete more assessments to get personalized course recommendations.</Text>
                </div>
              )}
            </Card>
          </Col>

          {/* Next Steps */}
          <Col xs={24}>
            <Card title="Next Steps">
              <Row gutter={[16, 16]}>
                <Col xs={24} md={8}>
                  <Button 
                    type="primary" 
                    size="large" 
                    block 
                    icon={<BookOutlined />}
                    onClick={() => navigate("/courses")}
                  >
                    Browse Courses
                  </Button>
                </Col>
                <Col xs={24} md={8}>
                  <Button 
                    size="large" 
                    block 
                    icon={<FileTextOutlined />}
                    onClick={() => navigate("/assessment")}
                  >
                    Take Another Assessment
                  </Button>
                </Col>
                <Col xs={24} md={8}>
                  <Button 
                    size="large" 
                    block 
                    onClick={() => navigate("/dashboard")}
                  >
                    Back to Dashboard
                  </Button>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

export default AssessmentResult;
