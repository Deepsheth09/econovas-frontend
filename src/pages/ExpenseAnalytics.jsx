// src/pages/ExpenseAnalytics.jsx
import React, { useState, useEffect, useMemo } from "react";
import axios from "../api/axiosInstance";
import dayjs from "dayjs";

import { Container, Row, Col, Card as BCard, Table } from "react-bootstrap";
import { Card, Spin, Alert, DatePicker, Statistic, Select, Empty } from "antd";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend,
} from "recharts";

const { RangePicker } = DatePicker;

const FILTERS = {
  CURRENT_MONTH: "current_month",
  LAST_7_DAYS: "last_7_days",
  LAST_30_DAYS: "last_30_days",
  CUSTOM_RANGE: "custom_range",
};

const CATEGORY_COLORS = [
  "#1677ff",
  "#52c41a",
  "#fa8c16",
  "#eb2f96",
  "#13c2c2",
  "#722ed1",
];

const getExpenseAnalytics = async (startDate, endDate) => {
  const params = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  return axios
    .get("/transactions/analytics/expense", { params })
    .then((res) => res.data);
};

export default function ExpenseAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const [filterType, setFilterType] = useState(FILTERS.CURRENT_MONTH);
  const [range, setRange] = useState(null);

  const currency = analytics?.currency || "INR";
  const totalExpense =
    analytics?.monthly?.reduce((s, x) => s + x.total, 0) || 0;

  const dailyTrend = useMemo(() => {
    if (!analytics?.daily) return [];
    return analytics.daily.map((d) => ({
      day: d._id.day.substring(5),
      Expense: d.total,
    }));
  }, [analytics]);

  const computeRange = () => {
    const today = dayjs();

    switch (filterType) {
      case FILTERS.LAST_7_DAYS:
        return {
          start: today.subtract(7, "day").format("YYYY-MM-DD"),
          end: today.format("YYYY-MM-DD"),
        };
      case FILTERS.LAST_30_DAYS:
        return {
          start: today.subtract(30, "day").format("YYYY-MM-DD"),
          end: today.format("YYYY-MM-DD"),
        };
      case FILTERS.CUSTOM_RANGE:
        if (!range) return null;
        return {
          start: range[0].format("YYYY-MM-DD"),
          end: range[1].format("YYYY-MM-DD"),
        };
      default:
      case FILTERS.CURRENT_MONTH:
        return {
          start: today.startOf("month").format("YYYY-MM-DD"),
          end: today.format("YYYY-MM-DD"),
        };
    }
  };

  const loadData = async () => {
    const period = computeRange();
    if (!period) return;

    setLoading(true);
    setErr(null);

    try {
      const data = await getExpenseAnalytics(period.start, period.end);
      setAnalytics(data);
    } catch (error) {
      setErr(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadData();
  }, [filterType, range]);

  const topCategories = useMemo(
    () => (analytics?.byCategory || []).slice(0, 5),
    [analytics]
  );

  if (err) return <Alert type="error" message="Error" description={err} />;

  if (!analytics || loading)
    return (
      <div className="d-flex justify-content-center p-5">
        <Spin size="large" />
      </div>
    );

  return (
    <Container fluid style={{ padding: "24px" }}>
      <h2 className="mb-2">Expense Analytics</h2>
      <span className="text-muted">Track & analyze your spending</span>

      {/* Filter */}
      <Card className="mt-3 mb-4">
        <div className="d-flex align-items-center gap-3 flex-wrap">
          <Select
            style={{ width: 220 }}
            value={filterType}
            onChange={setFilterType}
            options={[
              { label: "Current Month", value: FILTERS.CURRENT_MONTH },
              { label: "Last 7 Days", value: FILTERS.LAST_7_DAYS },
              { label: "Last 30 Days", value: FILTERS.LAST_30_DAYS },
              { label: "Custom Range", value: FILTERS.CUSTOM_RANGE },
            ]}
          />

          {filterType === FILTERS.CUSTOM_RANGE && (
            <RangePicker
              format="DD-MM-YYYY"
              allowClear={false}
              onChange={setRange}
            />
          )}

          {loading && <Spin />}
        </div>
      </Card>

      {/* Summary cards */}
      <Row className="g-3 mb-4">
        <Col xs={12} md={4}>
          <Card>
            <span className="text-muted">Total Expense</span>
            <Statistic prefix="₹" value={totalExpense} />
          </Card>
        </Col>

        <Col xs={12} md={4}>
          <Card>
            <span className="text-muted">Top Category</span>
            <Statistic value={topCategories[0]?._id || "N/A"} />
          </Card>
        </Col>

        <Col xs={12} md={4}>
          <Card>
            <span className="text-muted">Categories Used</span>
            <Statistic value={analytics.byCategory?.length || 0} />
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row className="g-3 mb-4">
        <Col xs={12} lg={5}>
          <Card title="Category Breakdown">
            <CategoryPieChart data={analytics.byCategory} currency={currency} />
          </Card>
        </Col>

        <Col xs={12} lg={7}>
          <Card title="Daily Expense Trend">
            <DailyLineChart data={dailyTrend} currency={currency} />
          </Card>
        </Col>
      </Row>

      {/* ORIGINAL TABLE (kept exactly as before) */}
      <Row>
        <Col lg={12}>
          <BCard className="shadow-sm rounded mt-3">
            <BCard.Header className="bg-primary text-white">
              Top 5 Categories
            </BCard.Header>
            <BCard.Body>
              <Table striped hover>
                <tbody>
                  {topCategories.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-3">
                        No records available
                      </td>
                    </tr>
                  ) : (
                    topCategories.map((c, i) => (
                      <tr key={c._id}>
                        <td>{i + 1}</td>
                        <td>{c._id}</td>
                        <td className="text-right">
                          {c.total.toLocaleString("en-IN", {
                            style: "currency",
                            currency,
                          })}
                        </td>
                        <td className="text-right">
                          {((c.total / totalExpense) * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </BCard.Body>
          </BCard>
        </Col>
      </Row>
    </Container>
  );
}

/* ======================= Chart Components ======================= */
const CategoryPieChart = ({ data }) => {
  if (!data?.length) return <Empty description="No records" />;

  const formatted = data.map((d) => ({ name: d._id, value: d.total }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={formatted}
          dataKey="value"
          cx="50%"
          cy="50%"
          outerRadius={90}
          label
        >
          {formatted.map((_, i) => (
            <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
};

const DailyLineChart = ({ data, currency }) => {
  if (!data?.length) return <Empty description="No records" />;

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="day" />
        <YAxis />
        <Tooltip formatter={(v) => [`₹${v}`, "Expense"]} />
        <Legend />
        <Line
          type="monotone"
          dataKey="Expense"
          stroke="#1677ff"
          strokeWidth={3}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
