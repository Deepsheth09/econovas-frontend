// src/components/Auth/VerifyEmail.js

import React, { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { Container, Card, Spinner, Button } from "react-bootstrap";
import { Typography } from "antd";
import axios from "../../api/axiosInstance";
import { toast } from "react-toastify";

const VerifyEmail = () => {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email");
  const navigate = useNavigate();

  const [status, setStatus] = useState("verifying"); // verifying | success | failed
  const [loading, setLoading] = useState(true);

  // 🔐 Prevent double execution under React Strict Mode
  const effectRan = useRef(false);

  useEffect(() => {
    if (effectRan.current) return; // 👈 stops duplicate toasts
    effectRan.current = true;

    const verifyEmailRequest = async () => {
      try {
        const response = await axios.get(
          `/auth/verify-email?token=${token}&email=${email}`
        );

        if (response.data.success) {
          setTimeout(() => {
            toast.success(response.data.message);
            setStatus("success");
            setLoading(false);
          }, 800);
        }
      } catch (error) {
        setTimeout(() => {
          toast.error(
            error.response?.data?.message || "Email verification failed"
          );
          setStatus("failed");
          setLoading(false);
        }, 800);
      }
    };

    verifyEmailRequest();
  }, [token, email]);

  return (
    <Container
      className="d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh" }}
    >
      <Card
        className="p-4 shadow-lg text-center rounded-4"
        style={{ maxWidth: "450px", width: "100%" }}
      >
        {/* ⏳ LOADING UI */}
        {loading && (
          <>
            <Spinner animation="border" variant="primary" />
            <Typography.Title level={5} style={{ marginTop: 12 }}>
              Verifying your account...
            </Typography.Title>
            <Typography.Text type="secondary">
              Please wait while we confirm your email.
            </Typography.Text>
          </>
        )}

        {/* ✅ SUCCESS UI */}
        {!loading && status === "success" && (
          <>
            <Typography.Title
              level={4}
              style={{ color: "#28a745", fontWeight: 600 }}
            >
              🎉 Email Verified Successfully!
            </Typography.Title>
            <Typography.Paragraph style={{ color: "#555" }}>
              Welcome to <b>Econova</b>.<br />
              You can now log in to your account.
            </Typography.Paragraph>

            <Button
              variant="success"
              className="w-100"
              onClick={() => navigate("/login")}
            >
              Go to Login
            </Button>
          </>
        )}

        {/* ❌ FAILED UI */}
        {!loading && status === "failed" && (
          <>
            <Typography.Title
              level={4}
              style={{ color: "#d9534f", fontWeight: 600 }}
            >
              ❌ Verification Failed
            </Typography.Title>
            <Typography.Paragraph style={{ color: "#555" }}>
              The verification link may have expired or been used already.
            </Typography.Paragraph>

            <Button
              variant="primary"
              className="w-100"
              onClick={() => navigate("/register")}
            >
              Try Again
            </Button>
          </>
        )}
      </Card>
    </Container>
  );
};

export default VerifyEmail;
