// src/pages/AnalyticsPage.jsx
import React, { useEffect, useState } from "react";
import {
  Card,
  Row,
  Col,
  DatePicker,
  Spin,
  Typography,
  Skeleton,
  Empty,
} from "antd";
import axios from "../api/axiosInstance";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { currencies } from "../constants/currencies";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
} from "recharts";

const { Title, Text } = Typography;

export default function AnalyticsPage() {
  const [month, setMonth] = useState(dayjs());
  const [loading, setLoading] = useState(true);

  const [summary, setSummary] = useState(null);
  const [categoryPie, setCategoryPie] = useState([]);
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [dailyTrend, setDailyTrend] = useState([]); // <--- NEW

  const { userData } = useSelector((state) => state.auth);
  const userCurrency = userData?.preferredCurrency || "INR";

  const currencySymbol =
    currencies.find((c) => c.code === userCurrency)?.symbol || "₹";

  const fetchData = async () => {
    if (!month) {
      setSummary(null);
      setCategoryPie([]);
      setMonthlyTrend([]);
      setDailyTrend([]);
      return;
    }

    setLoading(true);

    const monthStr = `${month.year()}-${String(month.month() + 1).padStart(
      2,
      "0"
    )}`;

    try {
      const monthly = await axios.get(`/analytics/monthly?month=${monthStr}`);
      const pie = await axios.get(
        `/analytics/category-distribution?month=${monthStr}`
      );
      const trend = await axios.get(`/analytics/trends`);

      // NEW → daily trend API
      const daily = await axios.get(`/analytics/daily?month=${monthStr}`);

      setSummary(monthly.data.success ? monthly.data : null);
      setCategoryPie(pie.data.success ? pie.data.data : []);
      setMonthlyTrend(trend.data.success ? trend.data.data : []);
      setDailyTrend(daily.data.success ? daily.data.data : []); // <--- NEW
    } catch (err) {
      console.error("Analytics fetch error", err);
      setSummary(null);
      setCategoryPie([]);
      setMonthlyTrend([]);
      setDailyTrend([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center p-5">
        <Spin size="large" />
      </div>
    );
  }

  const COLORS = [
    "#1677ff",
    "#52c41a",
    "#fa8c16",
    "#eb2f96",
    "#13c2c2",
    "#722ed1",
  ];

  const noMonthMsg = (
    <div className="text-center text-muted py-5">
      Please select a month to see records
    </div>
  );

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <Row className="mb-3">
        <Col>
          <Title level={3} style={{ marginBottom: 4 }}>
            Analytics
          </Title>
          <Text type="secondary">Monthly income, expenses & trends</Text>
        </Col>
      </Row>

      {/* Month Picker */}
      <Row className="mb-4">
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card bodyStyle={{ padding: 12 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Select Month
            </Text>
            <DatePicker
              picker="month"
              value={month}
              onChange={(v) => setMonth(v)}
              style={{ width: "100%", marginTop: 4 }}
              allowClear
            />
          </Card>
        </Col>
      </Row>

      {/* Summary Cards */}
      <Row gutter={[16, 16]} className="mb-4">
        <Col xs={24} md={8}>
          <Card>
            {month ? (
              <>
                <Text type="secondary">Total Income</Text>
                <div style={{ marginTop: 8 }}>
                  <Text style={{ fontSize: 24, fontWeight: 600 }}>
                    {currencySymbol}
                    {summary?.income?.toLocaleString() ?? "0"}
                  </Text>
                </div>
              </>
            ) : (
              <Skeleton active paragraph={false} />
            )}
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card>
            {month ? (
              <>
                <Text type="secondary">Total Expenses</Text>
                <div style={{ marginTop: 8 }}>
                  <Text
                    style={{
                      fontSize: 24,
                      fontWeight: 600,
                      color: "#ff4d4f",
                    }}
                  >
                    {currencySymbol}
                    {summary?.expense?.toLocaleString() ?? "0"}
                  </Text>
                </div>
              </>
            ) : (
              <Skeleton active paragraph={false} />
            )}
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card>
            {month ? (
              <>
                <Text type="secondary">Balance</Text>
                <div style={{ marginTop: 8 }}>
                  <Text
                    style={{
                      fontSize: 24,
                      fontWeight: 600,
                      color:
                        summary?.balance < 0
                          ? "#ff4d4f"
                          : summary?.balance > 0
                          ? "#52c41a"
                          : "#555",
                    }}
                  >
                    {currencySymbol}
                    {summary?.balance?.toLocaleString() ?? "0"}
                  </Text>
                </div>
              </>
            ) : (
              <Skeleton active paragraph={false} />
            )}
          </Card>
        </Col>
      </Row>

      {/* PIE CHART + CATEGORIES */}
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card
            title="Spending Distribution"
            extra={
              <Text type="secondary" style={{ fontSize: 12 }}>
                {month ? month.format("MMMM YYYY") : ""}
              </Text>
            }
          >
            {!month ? (
              noMonthMsg
            ) : categoryPie.length === 0 ? (
              <Empty description="No records available for this month" />
            ) : (
              <div
                style={{
                  display: "flex",
                  gap: 24,
                  alignItems: "center",
                  width: "100%",
                  flexWrap: "wrap",
                }}
              >
                {/* PIE */}
                <div style={{ flex: 1, minWidth: 260 }}>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        dataKey="value"
                        data={categoryPie}
                        cx="50%"
                        cy="50%"
                        outerRadius={110}
                        label
                      >
                        {categoryPie.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* CATEGORY LIST */}
                <div
                  style={{
                    minWidth: 220,
                    paddingLeft: 16,
                    borderLeft: "1px solid #f0f0f0",
                  }}
                >
                  <Text strong style={{ display: "block", marginBottom: 12 }}>
                    Categories
                  </Text>

                  {categoryPie.map((cat, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: 8,
                      }}
                    >
                      <div
                        style={{
                          width: 14,
                          height: 14,
                          backgroundColor: COLORS[i % COLORS.length],
                          borderRadius: 4,
                          marginRight: 8,
                        }}
                      />
                      <span style={{ fontSize: 14 }}>
                        {cat.name ?? cat._id}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* DAILY TREND LINE CHART */}
      <Row gutter={[16, 16]} className="mt-4">
        <Col span={24}>
          <Card
            title="Daily Expense Trend"
            extra={
              <Text type="secondary" style={{ fontSize: 12 }}>
                {month ? month.format("MMMM YYYY") : ""}
              </Text>
            }
          >
            {!month ? (
              noMonthMsg
            ) : dailyTrend.length === 0 ? (
              <Empty description="No daily records for this month" />
            ) : (
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={dailyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="day"
                    tickFormatter={(d) => dayjs(d).format("DD")}
                  />
                  <YAxis />
                  <Tooltip labelFormatter={(d) => dayjs(d).format("DD MMM")} />
                  <Legend />
                  {/* EXPENSE ONLY */}
                  <Line
                    type="monotone"
                    dataKey="expense"
                    stroke="#fa8c16"
                    strokeWidth={3}
                    name="Expense"
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Col>
      </Row>

      {/* MONTHLY BAR + LINE CHARTS */}
      <Row gutter={[16, 16]} className="mt-4">
        <Col xs={24} lg={12}>
          <Card title="Expense vs Income (Last 6 Months)">
            {!month ? (
              noMonthMsg
            ) : monthlyTrend.length === 0 ? (
              <Empty description="No records available" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="income" fill="#52c41a" name="Income" />
                  <Bar dataKey="expense" fill="#fa8c16" name="Expense" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="Expense vs Income Trend (Last 6 Months)">
            {!month ? (
              noMonthMsg
            ) : monthlyTrend.length === 0 ? (
              <Empty description="No records available" />
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="expense"
                    stroke="#fa8c16"
                    strokeWidth={3}
                    name="Expense"
                  />
                  <Line
                    type="monotone"
                    dataKey="income"
                    stroke="#52c41a"
                    strokeWidth={3}
                    name="Income"
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
