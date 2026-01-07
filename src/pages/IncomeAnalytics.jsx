// src/pages/IncomeAnalytics.jsx
import React, { useState, useEffect, useMemo } from "react";
import axios from "../api/axiosInstance";
import dayjs from "dayjs";

import { useSelector } from "react-redux";
import { currencies } from "../constants/currencies";

import { Container, Row, Col, Card as BCard, Table } from "react-bootstrap";
import { Card, Spin, Alert, DatePicker, Statistic, Select, Empty } from "antd";

import {
  LineChart,
  Line,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const CATEGORY_COLORS = [
  "#1677ff",
  "#52c41a",
  "#fa8c16",
  "#eb2f96",
  "#13c2c2",
  "#722ed1",
];

const getDateRange = (option) => {
  const today = dayjs();
  switch (option) {
    case "7d":
      return { start: today.subtract(7, "day"), end: today };
    case "30d":
      return { start: today.subtract(30, "day"), end: today };
    case "month":
      return { start: today.startOf("month"), end: today.endOf("month") };
    default:
      return null;
  }
};

export default function IncomeAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("month");
  const [range, setRange] = useState(null);
  const [err, setErr] = useState(null);

  const currency = "INR";

  const loadData = async () => {
    try {
      setLoading(true);
      setErr(null);

      let params = {};
      if (range) {
        params.startDate = range.start.format("YYYY-MM-DD");
        params.endDate = range.end.format("YYYY-MM-DD");
      } else {
        const preset = getDateRange(filter);
        if (preset) {
          params.startDate = preset.start.format("YYYY-MM-DD");
          params.endDate = preset.end.format("YYYY-MM-DD");
        }
      }

      const res = await axios.get("/transactions/analytics/income", { params });

      if (res.data.success) setAnalytics(res.data);
      else setErr("Failed to load");
    } catch (error) {
      setErr(error.message);
    } finally {
      setLoading(false);
    }
  };

  const { userData } = useSelector((state) => state.auth);
  const userCurrency = userData?.preferredCurrency || "INR";

  const currencySymbol =
    currencies.find((c) => c.code === userCurrency)?.symbol || "₹";

  useEffect(() => {
    loadData();
  }, [filter, range]);

  if (!analytics || loading)
    return (
      <div className="d-flex justify-content-center p-5">
        <Spin size="large" />
      </div>
    );

  const dailyTrend = analytics.daily?.map((d) => ({
    day: d._id.day.substring(5),
    Income: d.total,
  }));

  const topCategories = analytics.byCategory?.slice(0, 5);
  const totalIncome = dailyTrend?.reduce((s, x) => s + x.Income, 0) || 0;

  return (
    <Container fluid style={{ padding: "24px" }}>
      <h2 className="mb-2">Income Analytics</h2>
      <span className="text-muted">Review your income patterns</span>

      {/* Filter */}
      <Card className="mt-3 mb-4">
        <div className="d-flex align-items-center gap-3 flex-wrap">
          <Select
            value={filter}
            style={{ width: 220 }}
            onChange={(v) => {
              setFilter(v);
              setRange(null);
            }}
            options={[
              { label: "Current Month", value: "month" },
              { label: "Last 7 Days", value: "7d" },
              { label: "Last 30 Days", value: "30d" },
              { label: "Custom Range", value: "custom" },
            ]}
          />

          {filter === "custom" && (
            <DatePicker.RangePicker
              onChange={(v) => setRange(v ? { start: v[0], end: v[1] } : null)}
            />
          )}

          {loading && <Spin />}
        </div>
      </Card>

      {/* Summary cards */}
      <Row className="g-3 mb-4">
        <Col xs={12} md={4}>
          <Card>
            <span className="text-muted">Total Income</span>
            <Statistic prefix={currencySymbol} value={totalIncome} />
          </Card>
        </Col>

        <Col xs={12} md={4}>
          <Card>
            <span className="text-muted">Top Category</span>
            <Statistic value={topCategories?.[0]?._id || "N/A"} />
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
            {analytics.byCategory?.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={analytics.byCategory}
                    dataKey="total"
                    nameKey="_id"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {analytics.byCategory.map((_, i) => (
                      <Cell
                        key={i}
                        fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v, name) => [`${currencySymbol}${v}`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Empty description="No records" />
            )}
          </Card>
        </Col>

        <Col xs={12} lg={7}>
          <Card title="Daily Income Trend">
            {dailyTrend?.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={dailyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip
                    formatter={(v) => [`${currencySymbol}${v}`, "Income"]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="Income"
                    stroke="#52c41a"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <Empty description="No records" />
            )}
          </Card>
        </Col>
      </Row>

      {/* ORIGINAL TABLE (unchanged) */}
      <Row>
        <Col md={12}>
          <BCard className="shadow-sm rounded mt-3">
            <BCard.Header className="bg-success text-white">
              Top 5 Categories
            </BCard.Header>
            <BCard.Body>
              <Table striped hover>
                <tbody>
                  {topCategories?.length ? (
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
                          {((c.total / totalIncome) * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center text-muted py-3">
                        No records available
                      </td>
                    </tr>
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
