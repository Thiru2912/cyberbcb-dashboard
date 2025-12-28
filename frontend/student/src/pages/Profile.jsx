import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Form,
    Input,
    Button,
    Card,
    Avatar,
    Row,
    Col,
    Space,
    Typography,
    message,
    InputNumber,
    Select,
    Divider,
    Tag
} from "antd";
import {
    UserOutlined,
    MailOutlined,
    PhoneOutlined,
    BookOutlined,
    BankOutlined,
    CalendarOutlined,
    GlobalOutlined,
    LinkedinOutlined,
    GithubOutlined,
    CameraOutlined,
    SaveOutlined,
    ArrowRightOutlined
} from "@ant-design/icons";
import "./Profile.css";

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const Profile = () => {
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isNewUser, setIsNewUser] = useState(false);

    useEffect(() => {
        const userData = localStorage.getItem("user");
        if (userData) {
            const parsedUser = JSON.parse(userData);
            // Set user state immediately from localStorage
            setUser(parsedUser);
            // Check if this is a new user (profile not completed)
            setIsNewUser(!parsedUser.profileCompleted);
            // Set initial form values from localStorage
            form.setFieldsValue({
                name: parsedUser.name,
                email: parsedUser.email
            });

            if (parsedUser.id) {
                fetchProfile(parsedUser.id);
            } else {
                console.error("User ID missing in localStorage");
                message.error("Session invalid. Please login again.");
                localStorage.removeItem("user");
                navigate("/login");
            }
        }
    }, []);

    const fetchProfile = async (userId) => {
        try {
            const response = await fetch(`http://localhost:5000/api/auth/profile/${userId}`);
            if (response.ok) {
                const data = await response.json();
                // Update user state with database data
                setUser(prevUser => ({ ...prevUser, ...data }));
                // Merge with existing form values to preserve name and email
                form.setFieldsValue({
                    ...form.getFieldsValue(),
                    ...data
                });
            } else {
                if (response.status === 404) {
                    console.error("User not found in database");
                    message.error("Session invalid. Please login again.");
                    localStorage.removeItem("user");
                    localStorage.removeItem("token");
                    navigate("/login");
                } else {
                    message.error("Failed to fetch profile data");
                }
            }
        } catch (error) {
            console.error("Fetch profile error:", error);
            message.error("Server error while fetching profile");
        } finally {
            setLoading(false);
        }
    };

    const onFinish = async (values) => {
        setIsSaving(true);
        try {
            console.log("Saving profile for user:", user?.id);
            console.log("Profile values:", values);

            if (!user || !user.id) {
                message.error("User ID not found. Please try logging in again.");
                setIsSaving(false);
                return;
            }

            const response = await fetch(`http://localhost:5000/api/auth/profile/${user.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(values),
            });

            const data = await response.json();

            if (response.ok) {
                message.success("Profile updated successfully!");
                // Update user state
                const updatedUser = { ...user, ...values, profileCompleted: true };
                setUser(updatedUser);
                // Update localStorage with complete profile data
                localStorage.setItem("user", JSON.stringify(updatedUser));
                // Navigate based on whether this is a new user or existing user
                setTimeout(() => {
                    if (isNewUser) {
                        navigate("/"); // New user goes to login
                    } else {
                        message.success("Profile updated!");
                        // Existing user stays on profile or goes back to dashboard
                        // Optionally: navigate("/dashboard");
                    }
                }, 1000);
            } else {
                console.error("Profile update failed:", data);
                message.error(data.message || data.error || "Failed to update profile");
            }
        } catch (error) {
            console.error("Profile update error:", error);
            message.error("Server error while updating profile");
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return <div style={{ padding: "50px", textAlign: "center" }}><Title level={4}>Loading Profile...</Title></div>;

    return (
        <div className="profile-container">
            {/* Header Section */}
            <div className="profile-header-card">
                <div className="profile-avatar-wrapper">
                    <Avatar
                        size={120}
                        icon={<UserOutlined />}
                        src={user?.profile_image}
                        className="profile-avatar"
                        style={{ backgroundColor: '#4f46e5' }}
                    />
                    <Button
                        shape="circle"
                        icon={<CameraOutlined />}
                        style={{ position: 'absolute', bottom: 5, right: 5 }}
                        size="small"
                    />
                </div>
                <div className="profile-info-main">
                    <h1>{user?.name || "Student Name"}</h1>
                    <p>{user?.role || "Cybersecurity Enthusiast"}</p>
                    <div className="profile-stats">
                        <div className="stat-item">
                            <span className="stat-value">{user?.stats?.completion || "0%"}</span>
                            <span className="stat-label">Completion</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-value">{user?.stats?.badges || "0"}</span>
                            <span className="stat-label">Badges</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-value">{user?.stats?.level || "Beginner"}</span>
                            <span className="stat-label">Level</span>
                        </div>
                    </div>
                </div>
                <div className="profile-header-actions">
                </div>
            </div>

            <Form
                key={user?.id} // Force re-render when user ID is available
                form={form}
                layout="vertical"
                initialValues={user} // Set initial values from user state (which includes DB data)
                onFinish={onFinish}
                className="profile-form"
            >
                <Row gutter={24}>
                    <Col xs={24} lg={16}>
                        {/* Personal Information */}
                        <div className="profile-section-card">
                            <div className="section-title">
                                <UserOutlined />
                                <h3>Personal Information</h3>
                            </div>
                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
                                        <Input prefix={<UserOutlined />} disabled />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item name="email" label="Email Address">
                                        <Input prefix={<MailOutlined />} disabled />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item name="college_email" label="Student College Email ID" rules={[{ type: 'email' }]}>
                                        <Input prefix={<MailOutlined />} placeholder="college@example.edu" />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item name="phone" label="Phone Number">
                                        <Input prefix={<PhoneOutlined />} placeholder="+1 234 567 890" />
                                    </Form.Item>
                                </Col>
                                <Col span={24}>
                                    <Form.Item name="bio" label="About Me">
                                        <TextArea rows={4} placeholder="Tell us about yourself..." />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </div>

                        {/* Academic Information */}
                        <div className="profile-section-card">
                            <div className="section-title">
                                <BookOutlined />
                                <h3>Academic Background</h3>
                            </div>
                            <Row gutter={16}>
                                <Col span={24}>
                                    <Form.Item name="college" label="Institution / University">
                                        <Input prefix={<BankOutlined />} placeholder="e.g. Stanford University" />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item name="qualification" label="Degree / Course">
                                        <Input prefix={<BookOutlined />} placeholder="e.g. B.Tech in CSE" />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item name="graduation_year" label="Graduation Year">
                                        <InputNumber style={{ width: '100%' }} placeholder="2024" prefix={<CalendarOutlined />} />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </div>
                    </Col>

                    <Col xs={24} lg={8}>
                        {/* Professional Details */}
                        <div className="profile-section-card">
                            <div className="section-title">
                                <GlobalOutlined />
                                <h3>Professional</h3>
                            </div>
                            <Form.Item name="role" label="Current Role">
                                <Select placeholder="Select your current status">
                                    <Option value="Student">Student</Option>
                                    <Option value="Beginner">Beginner Learner</Option>
                                    <Option value="Professional">Professional</Option>
                                    <Option value="Job Seeker">Job Seeker</Option>
                                </Select>
                            </Form.Item>
                            <Form.Item name="skills" label="Key Skills">
                                <TextArea placeholder="e.g. Python, Network Security, Ethical Hacking" rows={3} />
                                <Text type="secondary" style={{ fontSize: '12px' }}>Comma separated</Text>
                            </Form.Item>
                        </div>

                        {/* Social Links */}
                        <div className="profile-section-card">
                            <div className="section-title">
                                <GlobalOutlined />
                                <h3>Social Profiles</h3>
                            </div>
                            <Form.Item name="linkedin_url" label="LinkedIn">
                                <Input prefix={<LinkedinOutlined />} placeholder="linkedin.com/in/username" />
                            </Form.Item>
                            <Form.Item name="github_url" label="GitHub">
                                <Input prefix={<GithubOutlined />} placeholder="github.com/username" />
                            </Form.Item>
                        </div>

                        {/* Action Card */}
                        <div className="profile-section-card" style={{ textAlign: 'center' }}>
                            <Paragraph>
                                Keep your profile updated to get better career recommendations.
                            </Paragraph>
                            <Button
                                type="primary"
                                htmlType="submit"
                                icon={<SaveOutlined />}
                                loading={isSaving}
                                className="save-profile-btn"
                                block
                            >
                                {isNewUser ? "Save & Continue to Sign In" : "Update Profile"}
                            </Button>
                        </div>
                    </Col>
                </Row>
            </Form>
        </div>
    );
};

export default Profile;
