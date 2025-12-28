import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout, Card, Typography, Button, Space, Row, Col, Tag, Progress, List } from "antd";
import { 
  FileTextOutlined, 
  ClockCircleOutlined,
  RightOutlined,
  BookOutlined,
  TrophyOutlined
} from '@ant-design/icons';

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;

const AssessmentList = () => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [userResults, setUserResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssessments();
    fetchUserResults();
  }, []);

  const fetchAssessments = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/assessments");
      const data = await response.json();
      setAssessments(data);
    } catch (error) {
      console.error("Failed to fetch assessments:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserResults = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (user) {
        const response = await fetch(`http://localhost:5000/api/assessments/results/${user.id}`);
        const data = await response.json();
        setUserResults(data);
      }
    } catch (error) {
      console.error("Failed to fetch user results:", error);
    }
  };

  const getCategoryColor = (category) => {
    switch(category) {
      case 'SOC': return 'blue';
      case 'VAPT': return 'green';
      case 'Cybersecurity Basics': return 'orange';
      default: return 'default';
    }
  };

  const getResultForAssessment = (assessmentId) => {
    return userResults.find(result => result.assessment_id === assessmentId);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#52c41a';
    if (score >= 60) return '#faad14';
    return '#ff4d4f';
  };

  const handleStartAssessment = (assessmentId) => {
    navigate(`/assessment/${assessmentId}`);
  };

  const handleViewResults = (resultId) => {
    navigate(`/assessment/result/${resultId}`);
  };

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
        <Title level={4} style={{ margin: 0 }}>Skill-Gap Assessment</Title>
        <Button onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
      </Header>

      <Content style={{ padding: '24px' }}>
        {/* Introduction */}
        <Card style={{ marginBottom: '24px' }}>
          <Title level={3}>Evaluate Your Technical Competency</Title>
          <Paragraph>
            Take assessments to evaluate your baseline knowledge in key cybersecurity areas. 
            Based on your performance, you'll receive personalized course recommendations 
            to help you bridge skill gaps and advance your career.
          </Paragraph>
        </Card>

        {/* Recent Results */}
        {userResults.length > 0 && (
          <Card title="Recent Assessment Results" style={{ marginBottom: '24px' }}>
            <List
              dataSource={userResults.slice(0, 3)}
              renderItem={(result) => (
                <List.Item
                  actions={[
                    <Button 
                      type="link" 
                      onClick={() => handleViewResults(result.id)}
                    >
                      View Details
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={<TrophyOutlined style={{ fontSize: '24px', color: getScoreColor(result.score) }} />}
                    title={result.title}
                    description={
                      <div>
                        <Space>
                          <Tag color={getCategoryColor(result.category)}>{result.category}</Tag>
                          <Text strong style={{ color: getScoreColor(result.score) }}>
                            Score: {result.score}%
                          </Text>
                          <Text type="secondary">
                            {new Date(result.completed_at).toLocaleDateString()}
                          </Text>
                        </Space>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        )}

        {/* Available Assessments */}
        <Row gutter={[24, 24]}>
          {assessments.map((assessment) => {
            const result = getResultForAssessment(assessment.id);
            return (
              <Col xs={24} md={8} key={assessment.id}>
                <Card 
                  hoverable
                  style={{ height: '100%' }}
                  actions={[
                    result ? (
                      <Button 
                        type="primary" 
                        icon={<TrophyOutlined />}
                        onClick={() => handleViewResults(result.id)}
                      >
                        View Results
                      </Button>
                    ) : (
                      <Button 
                        type="primary" 
                        icon={<RightOutlined />}
                        onClick={() => handleStartAssessment(assessment.id)}
                      >
                        Start Assessment
                      </Button>
                    )
                  ]}
                >
                  <div style={{ marginBottom: '16px' }}>
                    <Title level={5} style={{ margin: '8px 0' }}>
                      <FileTextOutlined style={{ marginRight: '8px' }} />
                      {assessment.title}
                    </Title>
                    <Tag color={getCategoryColor(assessment.category)}>
                      {assessment.category}
                    </Tag>
                  </div>

                  <Paragraph type="secondary" style={{ marginBottom: '16px' }}>
                    {assessment.description}
                  </Paragraph>

                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Space>
                        <ClockCircleOutlined />
                        <Text type="secondary">{assessment.duration_minutes} min</Text>
                      </Space>
                      {result && (
                        <Text strong style={{ color: getScoreColor(result.score) }}>
                          {result.score}%
                        </Text>
                      )}
                    </div>
                    
                    {result && (
                      <div>
                        <Text type="secondary">
                          Completed: {new Date(result.completed_at).toLocaleDateString()}
                        </Text>
                      </div>
                    )}
                  </Space>
                </Card>
              </Col>
            );
          })}
        </Row>

        {assessments.length === 0 && !loading && (
          <Card>
            <div style={{ textAlign: 'center', padding: '48px' }}>
              <FileTextOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
              <Title level={4} type="secondary">No Assessments Available</Title>
              <Text type="secondary">Check back later for new assessments.</Text>
            </div>
          </Card>
        )}

        {/* Tips Section */}
        <Card title="Assessment Tips" style={{ marginTop: '24px' }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center' }}>
                <ClockCircleOutlined style={{ fontSize: '32px', color: '#1890ff', marginBottom: '8px' }} />
                <Title level={5}>Manage Your Time</Title>
                <Text type="secondary">
                  Each assessment has a recommended duration. Pace yourself to complete all questions.
                </Text>
              </div>
            </Col>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center' }}>
                <BookOutlined style={{ fontSize: '32px', color: '#52c41a', marginBottom: '8px' }} />
                <Title level={5}>Read Carefully</Title>
                <Text type="secondary">
                  Take time to understand each question before selecting your answer.
                </Text>
              </div>
            </Col>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center' }}>
                <TrophyOutlined style={{ fontSize: '32px', color: '#faad14', marginBottom: '8px' }} />
                <Title level={5}>Get Recommendations</Title>
                <Text type="secondary">
                  Your performance will generate personalized course suggestions.
                </Text>
              </div>
            </Col>
          </Row>
        </Card>
      </Content>
    </Layout>
  );
};

export default AssessmentList;
