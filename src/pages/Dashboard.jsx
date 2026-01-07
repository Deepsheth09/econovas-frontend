// src/pages/Dashboard.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { useSelector } from "react-redux";
import { currencies } from "../constants/currencies";

import {
  Card,
  Statistic,
  Typography,
  Skeleton,
  Empty,
  Tag,
  List,
  Progress,
  Alert,
} from "antd";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as ReTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import dayjs from "dayjs";
import axios from "../api/axiosInstance";

const { Title, Text } = Typography;

const COLORS = [
  "#1677ff",
  "#52c41a",
  "#fa8c16",
  "#eb2f96",
  "#13c2c2",
  "#722ed1",
];

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { userData } = useSelector((state) => state.auth);
  const userCurrency = userData?.preferredCurrency || "INR";

  const currencySymbol =
    currencies.find((c) => c.code === userCurrency)?.symbol || "₹";

  // const [insights, setInsights] = useState([]);

  // useEffect(() => {
  //   const loadInsights = async () => {
  //     try {
  //       const res = await axios.get("/insights");
  //       setInsights(res.data.insights);
  //     } catch (error) {
  //       console.log(error);
  //     }
  //   };

  //   loadInsights();
  // }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchOverview = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/transactions/overview"); // <— FIXED ROUTE
        if (isMounted) setOverview(res.data);
      } catch (err) {
        console.error(err);
        if (isMounted)
          setError(
            err.response?.data?.message || "Failed to load dashboard data"
          );
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchOverview();
    return () => {
      isMounted = false;
    };
  }, []);

  // ===== SAFELY ACCESS UPDATED RESPONSE STRUCTURE =====
  const {
    totals: {
      lifetimeIncome = 0,
      lifetimeExpenses = 0,
      lifetimeBalance = 0,
      monthIncome = 0,
      monthExpenses = 0,
      monthBalance = 0,
    } = {},
    monthlyTrend = [],
    categoryBreakdown = [],
    recentTransactions = [],
    budgets = [],
    insights = [],
  } = overview || {};

  const savingsRate = useMemo(() => {
    if (!monthIncome) return 0;
    return Math.round((monthBalance / monthIncome) * 100);
  }, [monthIncome, monthBalance]);

  return (
    <Container fluid style={{ padding: "24px" }}>
      <Row className="mb-3">
        <Col>
          <Title level={3} style={{ marginBottom: 0 }}>
            Dashboard
          </Title>
          <Text type="secondary">
            Overview of your finances, budgets & insights
          </Text>
        </Col>
      </Row>

      {error && (
        <Row className="mb-3">
          <Col>
            <Alert type="error" message={error} showIcon />
          </Col>
        </Row>
      )}

      {/* 🔹 Top Summary Cards */}
      <Row className="g-3 mb-3">
        <Col xs={12} md={6} lg={3}>
          <Card>
            {loading ? (
              <Skeleton active paragraph={false} />
            ) : (
              <>
                <Text type="secondary">Lifetime Balance</Text>
                <Statistic
                  value={lifetimeBalance}
                  precision={2}
                  prefix={currencySymbol}
                  valueStyle={{ fontSize: 22, fontWeight: 600 }}
                />
                <Tag
                  color={lifetimeBalance >= 0 ? "green" : "red"}
                  className="mt-2"
                >
                  {lifetimeBalance >= 0 ? "Healthy" : "Overdrawn"}
                </Tag>
              </>
            )}
          </Card>
        </Col>

        <Col xs={12} md={6} lg={3}>
          <Card>
            {loading ? (
              <Skeleton active paragraph={false} />
            ) : (
              <>
                <Text type="secondary">This Month Income</Text>
                <Statistic
                  value={monthIncome}
                  precision={2}
                  prefix={currencySymbol}
                  valueStyle={{ fontSize: 22, fontWeight: 600 }}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Lifetime: {currencySymbol}
                  {lifetimeIncome?.toLocaleString()}
                </Text>
              </>
            )}
          </Card>
        </Col>

        <Col xs={12} md={6} lg={3}>
          <Card>
            {loading ? (
              <Skeleton active paragraph={false} />
            ) : (
              <>
                <Text type="secondary">This Month Expenses</Text>
                <Statistic
                  value={monthExpenses}
                  precision={2}
                  prefix={currencySymbol}
                  valueStyle={{ fontSize: 22, fontWeight: 600 }}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Lifetime: {currencySymbol}
                  {lifetimeExpenses?.toLocaleString()}
                </Text>
              </>
            )}
          </Card>
        </Col>

        <Col xs={12} md={6} lg={3}>
          <Card>
            {loading ? (
              <Skeleton active paragraph={false} />
            ) : (
              <>
                <Text type="secondary">Savings Rate (This Month)</Text>
                <Statistic
                  value={savingsRate}
                  suffix="%"
                  valueStyle={{ fontSize: 22, fontWeight: 600 }}
                />
                <Progress
                  percent={savingsRate}
                  size="small"
                  showInfo={false}
                  style={{ marginTop: 8 }}
                />
              </>
            )}
          </Card>
        </Col>
      </Row>

      {/* 🔹 Charts Row */}
      <Row className="g-3 mb-3">
        {/* Bar Chart */}
        <Col xs={12} lg={8}>
          <Card
            title="Income vs Expenses (Last 6 Months)"
            extra={
              <Text type="secondary" style={{ fontSize: 12 }}>
                Trend overview
              </Text>
            }
          >
            {loading ? (
              <Skeleton active />
            ) : monthlyTrend?.length ? (
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <ReTooltip />
                    <Legend />
                    <Bar dataKey="income" name="Income" />
                    <Bar dataKey="expenses" name="Expenses" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <Empty description="Not enough data to show trend" />
            )}
          </Card>
        </Col>

        {/* Pie Chart */}
        <Col xs={12} lg={4}>
          <Card
            title="Spending by Category"
            extra={
              <Text type="secondary" style={{ fontSize: 12 }}>
                Current month
              </Text>
            }
          >
            {loading ? (
              <Skeleton active />
            ) : categoryBreakdown?.length ? (
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={50}
                      outerRadius={80}
                      label
                    >
                      {categoryBreakdown.map((entry, index) => (
                        <Cell
                          key={entry.category}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <ReTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <Empty description="No category data" />
            )}
          </Card>
        </Col>
      </Row>

      {/* 🔹 Bottom Row */}
      <Row className="g-3">
        {/* Recent Transactions */}
        <Col xs={12} lg={6}>
          <Card
            title="Recent Transactions"
            extra={
              <Text type="secondary" style={{ fontSize: 12 }}>
                Latest 5
              </Text>
            }
          >
            {loading ? (
              <Skeleton active />
            ) : recentTransactions?.length ? (
              <List
                dataSource={recentTransactions}
                renderItem={(tx) => (
                  <List.Item>
                    <List.Item.Meta
                      title={
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <span>{tx.description || "Transaction"}</span>
                          <Tag
                            color={
                              tx.categoryType === "income" ? "green" : "red"
                            }
                          >
                            {tx.categoryType === "income"
                              ? "Income"
                              : "Expense"}
                          </Tag>
                        </div>
                      }
                      description={
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 12,
                          }}
                        >
                          <span>{dayjs(tx.date).format("DD MMM YYYY")}</span>
                        </div>
                      }
                    />
                    <div
                      style={{
                        fontWeight: 600,
                        color:
                          tx.categoryType === "income" ? "#52c41a" : "#ff4d4f",
                      }}
                    >
                      {tx.categoryType === "income" ? "+ " : "- "}
                      {currencySymbol}
                      {tx.amount?.toLocaleString()}
                    </div>
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="No recent transactions" />
            )}
          </Card>
        </Col>

        {/* Budgets + Insights */}
        <Col xs={12} lg={6}>
          <Row className="g-3">
            {/* Budgets */}
            <Col xs={12}>
              <Card title="Budgets Overview">
                {loading ? (
                  <Skeleton active />
                ) : budgets?.length ? (
                  <List
                    dataSource={budgets}
                    renderItem={(b) => {
                      const percent = b.budget
                        ? Math.round((b.spent / b.budget) * 100)
                        : 0;
                      const overBudget = percent > 100;
                      return (
                        <List.Item>
                          <List.Item.Meta
                            title={
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                <span>{b.category}</span>
                                <Tag color={overBudget ? "red" : "blue"}>
                                  {overBudget
                                    ? "Over budget"
                                    : `${percent}% used`}
                                </Tag>
                              </div>
                            }
                            description={`Spent: ${currencySymbol}${b.spent} / ${currencySymbol}${b.budget}`}
                          />
                          <div style={{ flex: 1, marginLeft: 16 }}>
                            <Progress
                              percent={Math.min(percent, 100)}
                              size="small"
                              status={overBudget ? "exception" : "active"}
                            />
                          </div>
                        </List.Item>
                      );
                    }}
                  />
                ) : (
                  <Empty description="No budgets configured" />
                )}
              </Card>
            </Col>

            {/* Insights */}
            {/* <Col xs={12}>
              <Card title="Smart Insights">
                {loading ? (
                  <Skeleton active />
                ) : insights?.length ? (
                  <List
                    size="small"
                    dataSource={insights}
                    renderItem={(msg) => (
                      <List.Item>
                        <Text>• {msg}</Text>
                      </List.Item>
                    )}
                  />
                ) : (
                  <Empty description="No insights yet" />
                )}
              </Card>
            </Col> */}

            <Col xs={12}>
              <Card title="Smart Insights">
                {loading ? (
                  <Skeleton active />
                ) : (
                  insights?.map((ins, i) => (
                    <Alert
                      key={i}
                      message={ins.message}
                      type={ins.type} // success | warning | info | error
                      showIcon
                      style={{ marginBottom: "10px" }}
                    />
                  ))
                )}
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </Container>
  );
}
