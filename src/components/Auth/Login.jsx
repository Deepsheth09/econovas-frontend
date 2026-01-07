import React, { useState } from "react";
import { Container, Card } from "react-bootstrap";
import { Form, Input, Button, Typography, Modal } from "antd"; // ⬅️ Modal added
import { useDispatch } from "react-redux";
import { login } from "../../features/authSlice";
import axios from "../../api/axiosInstance";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const { Title, Text } = Typography;

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // 🔹 Forgot Password modal states
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotEmail] = Form.useForm();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await axios.post("/auth/login", values);

      dispatch(
        login({
          userData: res.data.user,
          accessToken: res.data.accessToken,
        })
      );

      toast.success("Login successful!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Forgot password submit
  const handleForgotSubmit = async () => {
    try {
      const { email } = await forgotEmail.validateFields();
      setForgotLoading(true);

      await axios.post("/auth/forgot-password", { email });

      toast.success("Reset link has been sent");
      setForgotOpen(false);
      forgotEmail.resetFields();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <Container
      className="d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh" }}
    >
      <Card
        className="p-4 shadow-sm border-0"
        style={{ maxWidth: 400, width: "100%", borderRadius: 12 }}
      >
        <Title level={3} style={{ textAlign: "center", marginBottom: 10 }}>
          Welcome Back
        </Title>
        <Text
          type="secondary"
          style={{ display: "block", textAlign: "center", marginBottom: 20 }}
        >
          Login to your Econova account
        </Text>

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Please enter your email" },
              { type: "email", message: "Enter a valid email" },
            ]}
          >
            <Input placeholder="Enter your email" size="middle" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[
              { required: true, message: "Please enter your password" },
              { min: 8, message: "Password must be at least 8 characters" },
            ]}
          >
            <Input.Password placeholder="Enter your password" size="middle" />
          </Form.Item>

          {/* 🔹 Forgot Password Link */}
          <div style={{ textAlign: "right", marginBottom: 10 }}>
            <a
              style={{ fontSize: 14, color: "#1677ff", cursor: "pointer" }}
              onClick={() => setForgotOpen(true)}
            >
              Forgot Password?
            </a>
          </div>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={loading}
            block
            style={{ borderRadius: 8 }}
          >
            Login
          </Button>
        </Form>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <Text type="secondary">
            Don’t have an account?{" "}
            <a
              style={{ color: "#1677ff", fontWeight: 500 }}
              onClick={() => navigate("/register")}
            >
              Register here
            </a>
          </Text>
        </div>
      </Card>

      {/* 🔥 Forgot Password Modal */}
      <Modal
        title="Reset Password"
        centered
        open={forgotOpen}
        onCancel={() => {
          setForgotOpen(false);
          forgotEmail.resetFields();
        }}
        okText="Send Reset Link"
        confirmLoading={forgotLoading}
        onOk={handleForgotSubmit}
      >
        <Form form={forgotEmail} layout="vertical">
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Please enter your email" },
              { type: "email", message: "Enter a valid email" },
            ]}
          >
            <Input placeholder="Enter your email" />
          </Form.Item>
        </Form>
      </Modal>
    </Container>
  );
};

export default Login;
