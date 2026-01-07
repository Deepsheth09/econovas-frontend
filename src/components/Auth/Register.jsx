import React, { useState } from "react";
import { Container, Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { Form, Input, Button, Typography } from "antd";
import axios from "../../api/axiosInstance";
import { useDispatch } from "react-redux";
import { setLocation } from "../../features/locationSlice";
import { toast } from "react-toastify";
import { getUserLocation } from "../../utils/getUserLocation";

const { Title, Text } = Typography;

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState({
    message: "",
    color: "",
  });

  const [form] = Form.useForm();

  // 🔐 Function to evaluate password strength
  const evaluatePassword = (value) => {
    if (!value) return setPasswordStatus({ message: "", color: "" });

    const hasUpper = /[A-Z]/.test(value);
    const hasLower = /[a-z]/.test(value);
    const hasNumber = /\d/.test(value);
    const hasLength = value.length >= 8;

    if (hasUpper && hasLower && hasNumber && hasLength) {
      setPasswordStatus({ message: "✅ Strong password", color: "green" });
    } else {
      setPasswordStatus({ message: "Password not strong yet", color: "red" });
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const coords = await getUserLocation();
      const location = { coordinates: coords };

      const res = await axios.post("/auth/register", { ...values, location });

      toast.success("Registration successful! Please verify your email.");

      dispatch(
        setLocation({
          lat: coords.lat,
          lng: coords.lon,
          address: "Detected automatically",
        })
      );

      // CLEAR FORM + CLEAR PASSWORD STATUS
      form.resetFields();
      setPasswordStatus({ message: "", color: "" });
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container
      className="d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh" }}
    >
      <Card
        className="p-4 shadow-sm border-0"
        style={{ maxWidth: 420, width: "100%", borderRadius: 12 }}
      >
        <Title level={3} style={{ textAlign: "center", marginBottom: 10 }}>
          Create Your Account
        </Title>
        <Text
          type="secondary"
          style={{ display: "block", textAlign: "center", marginBottom: 20 }}
        >
          Join Econova and start managing your budgets
        </Text>

        <Form layout="vertical" onFinish={onFinish} form={form}>
          <Form.Item
            label="Full Name"
            name="name"
            rules={[
              { required: true, message: "Please enter your full name" },
              {
                pattern: /^[A-Za-z ]{2,50}$/,
                message: "Enter a valid name (only letters allowed)",
              },
            ]}
          >
            <Input placeholder="Enter your full name" size="middle" />
          </Form.Item>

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
              { required: true, message: "Please enter a password" },
              {
                pattern: /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/,
                message:
                  "Password must have upper, lower, number (min 8 chars)",
              },
            ]}
          >
            <Input.Password
              placeholder="Create a strong password"
              size="middle"
              onChange={(e) => evaluatePassword(e.target.value)}
            />
          </Form.Item>

          {/* ✅ Password strength indicator */}
          {passwordStatus.message && (
            <Text
              style={{
                color: passwordStatus.color,
                display: "block",
                marginBottom: 16,
              }}
            >
              {passwordStatus.message}
            </Text>
          )}

          <Button
            type="primary"
            htmlType="submit"
            size="middle"
            block
            loading={loading}
            style={{ borderRadius: 8 }}
          >
            Register
          </Button>
        </Form>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <Text type="secondary">
            Already have an account?{" "}
            <a
              style={{ color: "#1677ff", fontWeight: 500 }}
              onClick={() => navigate("/login")}
            >
              Login here
            </a>
          </Text>
        </div>
      </Card>
    </Container>
  );
};

export default Register;
