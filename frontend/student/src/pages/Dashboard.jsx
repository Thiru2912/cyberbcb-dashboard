import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout, Menu, Card, Avatar, Typography, Button, Space, Row, Col, Statistic, Tag, message } from "antd";
import {
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
  BookOutlined,
  BankOutlined,
  FileTextOutlined,
  FileSearchOutlined,
  PartitionOutlined,
  TrophyOutlined,
  BarChartOutlined,
  BellOutlined,
  RightOutlined
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const Dashboard = () => {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState(null);
  const [latestScore, setLatestScore] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");

    if (!userData) {
      navigate('/');
    } else {
      const user = JSON.parse(userData);
      setUser(user);
      // Always re-check pre-assessment status from backend to avoid stale localStorage
      fetchPreAssessmentStatus(user.id);
    }
  }, [navigate]);

  const fetchPreAssessmentStatus = async (userId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/pre-assessment/status/${userId}`);
      if (!response.ok) {
        // If status fails, fall back to whatever we already have
        if (user?.hasCompletedPreAssessment) {
          fetchLatestScore(userId);
        } else {
          setLatestScore(null);
        }
        return;
      }

      const status = await response.json();
      const hasCompleted = !!status.hasCompleted;

      setUser((prev) => {
        const next = {
          ...(prev || {}),
          hasCompletedPreAssessment: hasCompleted,
          preAssessmentScore: status.score ?? prev?.preAssessmentScore ?? null,
          preAssessmentLevel: status.level ?? prev?.preAssessmentLevel ?? null
        };
        localStorage.setItem("user", JSON.stringify(next));
        return next;
      });

      if (hasCompleted) {
        fetchLatestScore(userId);
      } else {
        setLatestScore(null);
      }
    } catch (error) {
      console.error("Failed to fetch pre-assessment status:", error);
      // fall back to local state
      setLatestScore(null);
    }
  };

  const fetchLatestScore = async (userId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/assessments/results/${userId}`);
      const results = await response.json();
      if (results.length > 0) {
        setLatestScore(results[0]); // Get the most recent result
      }
    } catch (error) {
      console.error("Failed to fetch latest score:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  if (!user) return null;

  if (!user.hasCompletedPreAssessment) {
    const handleGatedNav = () => {
      message.info("Complete the pre-assessment to unlock the rest of the dashboard features.");
    };

    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={(value) => setCollapsed(value)}
          theme="light"
        >
          <div style={{
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#001529',
            color: 'white'
          }}>
            <h2>{collapsed ? 'CB' : 'CyberBCB'}</h2>
          </div>
          <Menu theme="light" defaultSelectedKeys={['1']} mode="inline">
            <Menu.Item key="1" icon={<DashboardOutlined />} onClick={() => navigate("/dashboard")}>
              Dashboard
            </Menu.Item>
            <Menu.Item key="7" icon={<UserOutlined />} onClick={() => navigate("/profile")}>
              Profile
            </Menu.Item>
            <Menu.Item key="2" icon={<BookOutlined />} disabled onClick={handleGatedNav}>
              Courses
            </Menu.Item>
            <Menu.Item key="3" icon={<BankOutlined />} disabled onClick={handleGatedNav}>
              Jobs
            </Menu.Item>
            <Menu.Item key="4" icon={<FileSearchOutlined />} disabled onClick={handleGatedNav}>
              Assessment
            </Menu.Item>
            <Menu.Item key="5" icon={<FileTextOutlined />} disabled onClick={handleGatedNav}>
              Resume
            </Menu.Item>
            <Menu.Item key="6" icon={<PartitionOutlined />} disabled onClick={handleGatedNav}>
              Pipeline
            </Menu.Item>
          </Menu>
        </Sider>

        <Layout className="site-layout">
          <Header style={{
            padding: 0,
            background: '#fff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingRight: '24px',
            boxShadow: '0 1px 4px rgba(0,21,41,.08)'
          }}>
            <div style={{ paddingLeft: '24px' }}>
              <Title level={4} style={{ margin: 0, color: '#001529' }}>Student Dashboard</Title>
            </div>
            <Space size="middle">
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Avatar
                  icon={<UserOutlined />}
                  style={{ backgroundColor: '#1890ff', marginRight: '8px' }}
                />
                <Text strong>{user?.name}</Text>
              </div>
              <Button
                type="text"
                icon={<LogoutOutlined />}
                onClick={handleLogout}
              >
                {!collapsed && 'Logout'}
              </Button>
            </Space>
          </Header>

          <Content style={{ margin: '24px 16px 0', overflow: 'initial' }}>
            <div style={{ padding: 24, minHeight: 360, background: '#fff', borderRadius: '8px' }}>
              <Row justify="center">
                <Col xs={24} md={16} lg={12}>
                  <Card style={{ borderRadius: '8px', textAlign: 'center' }}>
                    <Title level={3} style={{ marginBottom: 8 }}>Pre-Assessment Required</Title>
                    <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                      To access your dashboard, you must complete the cybersecurity pre-assessment (single attempt).
                    </Text>
                    <div style={{ marginBottom: 16 }}>
                      <Tag color="blue">New User</Tag>
                    </div>
                    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                      <Button type="primary" size="large" onClick={() => navigate('/pre-assessment')}>
                        Start Pre-Assessment
                      </Button>
                      <Button onClick={handleLogout}>Return to Sign In</Button>
                    </Space>
                  </Card>
                </Col>
              </Row>
            </div>
          </Content>
        </Layout>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
        theme="light"
      >
        <div style={{
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#001529',
          color: 'white'
        }}>
          <h2>{collapsed ? 'CB' : 'CyberBCB'}</h2>
        </div>
        <Menu theme="light" defaultSelectedKeys={['1']} mode="inline">
          <Menu.Item key="1" icon={<DashboardOutlined />} onClick={() => navigate("/dashboard")}>
            Dashboard
          </Menu.Item>
          <Menu.Item key="7" icon={<UserOutlined />} onClick={() => navigate("/profile")}>
            Profile
          </Menu.Item>
          <Menu.Item key="2" icon={<BookOutlined />} onClick={() => navigate("/courses")}>
            Courses
          </Menu.Item>
          <Menu.Item key="3" icon={<BankOutlined />} onClick={() => navigate("/jobs")}>
            Jobs
          </Menu.Item>
          <Menu.Item key="4" icon={<FileSearchOutlined />} onClick={() => navigate("/assessment")}>
            Assessment
          </Menu.Item>
          <Menu.Item key="5" icon={<FileTextOutlined />} onClick={() => navigate("/resume")}>
            Resume
          </Menu.Item>
          <Menu.Item key="6" icon={<PartitionOutlined />} onClick={() => navigate("/pipeline")}>
            Pipeline
          </Menu.Item>
        </Menu>
      </Sider>
      <Layout className="site-layout">
        <Header style={{
          padding: 0,
          background: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingRight: '24px',
          boxShadow: '0 1px 4px rgba(0,21,41,.08)'
        }}>
          <div style={{ paddingLeft: '24px' }}>
            <Title level={4} style={{ margin: 0, color: '#001529' }}>Student Dashboard</Title>
          </div>
          <Space size="middle">
            <Button type="text" icon={<BellOutlined style={{ fontSize: '18px' }} />} />
            <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => navigate("/profile")}>
              <Avatar
                icon={<UserOutlined />}
                style={{ backgroundColor: '#1890ff', marginRight: '8px' }}
              />
              <Text strong>{user?.name}</Text>
            </div>
            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={handleLogout}
            >
              {!collapsed && 'Logout'}
            </Button>
          </Space>
        </Header>
        <Content style={{ margin: '24px 16px 0', overflow: 'initial' }}>
          <div style={{ padding: 24, minHeight: 360, background: '#fff', borderRadius: '8px' }}>
            <div style={{ marginBottom: '24px' }}>
              <Title level={3}>Welcome back, {user?.name || 'Student'}!</Title>
              <Text type="secondary">Track your learning progress and career development journey.</Text>
            </div>

            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Latest Assessment Score"
                    value={latestScore ? latestScore.score : 0}
                    suffix="%"
                    prefix={<TrophyOutlined />}
                    valueStyle={{ color: latestScore ? (latestScore.score >= 80 ? '#52c41a' : latestScore.score >= 60 ? '#faad14' : '#ff4d4f') : '#d9d9d9' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Courses Completed"
                    value={12}
                    prefix={<BookOutlined />}
                    suffix="/ 20"
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Assessments Passed"
                    value={latestScore ? (latestScore.score >= 60 ? 1 : 0) : 0}
                    prefix={<TrophyOutlined />}
                    suffix="/ 1"
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Profile Completion"
                    value={85}
                    suffix="%"
                    valueStyle={{ color: '#13c2c2' }}
                  />
                </Card>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} md={24}>
                {latestScore && (
                  <Card title="Latest Assessment Results" style={{ marginBottom: '16px' }}>
                    <Row gutter={[16, 16]}>
                      <Col span={12}>
                        <div>
                          <Text strong>Assessment:</Text> {latestScore.title}
                        </div>
                        <div style={{ marginTop: '8px' }}>
                          <Text strong>Score:</Text> <Text style={{
                            color: latestScore.score >= 80 ? '#52c41a' :
                              latestScore.score >= 60 ? '#faad14' : '#ff4d4f',
                            fontWeight: 'bold'
                          }}>{latestScore.score}%</Text>
                        </div>
                        <div style={{ marginTop: '8px' }}>
                          <Text strong>Category:</Text> <Tag>{latestScore.category}</Tag>
                        </div>
                      </Col>
                      <Col span={12}>
                        <div>
                          <Text strong>Correct Answers:</Text> {latestScore.correct_answers}/{latestScore.total_questions}
                        </div>
                        <div style={{ marginTop: '8px' }}>
                          <Text strong>Completed:</Text> {new Date(latestScore.completed_at).toLocaleDateString()}
                        </div>
                        <div style={{ marginTop: '8px' }}>
                          <Text strong>Performance:</Text>
                          <Tag color={latestScore.score >= 80 ? 'green' : latestScore.score >= 60 ? 'orange' : 'red'}>
                            {latestScore.score >= 80 ? 'Excellent' : latestScore.score >= 60 ? 'Good' : 'Needs Improvement'}
                          </Tag>
                        </div>
                      </Col>
                    </Row>
                    <div style={{ marginTop: '16px' }}>
                      <Button type="primary" onClick={() => navigate('/assessment/result/' + latestScore.id)}>
                        View Detailed Results
                      </Button>
                    </div>
                  </Card>
                )}
                <Card title="Progress Overview" style={{ marginBottom: '16px' }}>
                  <div style={{ marginBottom: '16px' }}>
                    <Title level={5}>Learning Progress</Title>
                    <div style={{ background: '#f0f0f0', borderRadius: '4px', height: '8px', marginBottom: '8px' }}>
                      <div style={{ background: '#1890ff', width: '60%', height: '100%', borderRadius: '4px' }}></div>
                    </div>
                    <Text type="secondary">60% Complete - 12 of 20 courses finished</Text>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <Title level={5}>Skill Development</Title>
                    <div style={{ background: '#f0f0f0', borderRadius: '4px', height: '8px', marginBottom: '8px' }}>
                      <div style={{ background: '#52c41a', width: '80%', height: '100%', borderRadius: '4px' }}></div>
                    </div>
                    <Text type="secondary">80% Complete - 8 of 10 assessments passed</Text>
                  </div>
                  <div>
                    <Title level={5}>Career Readiness</Title>
                    <div style={{ background: '#f0f0f0', borderRadius: '4px', height: '8px', marginBottom: '8px' }}>
                      <div style={{ background: '#722ed1', width: '85%', height: '100%', borderRadius: '4px' }}></div>
                    </div>
                    <Text type="secondary">85% Complete - Profile nearly complete</Text>
                  </div>
                </Card>
                <Card title="Recommended Career Track">
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                    <TrophyOutlined style={{ fontSize: '24px', color: '#1890ff', marginRight: '12px' }} />
                    <div>
                      <Title level={5} style={{ margin: 0 }}>Cybersecurity Analyst</Title>
                      <Text type="secondary">Based on your skills and interests</Text>
                    </div>
                  </div>
                  <p>Recommended next steps:</p>
                  <ul>
                    <li>Complete Advanced Network Security course</li>
                    <li>Pass Security+ certification assessment</li>
                    <li>Update resume with latest skills</li>
                    <li>Apply for entry-level positions</li>
                  </ul>
                  <Button type="primary" icon={<RightOutlined />}>View Career Path</Button>
                </Card>
              </Col>
            </Row>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default Dashboard;
