// src/pages/TransactionsPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import {
  Table,
  DatePicker,
  Select,
  Button,
  Popconfirm,
  Space,
  Modal,
  Radio,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  EyeOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import axios from "../api/axiosInstance";
import { toast } from "react-toastify";
import { MdFilterAltOff } from "react-icons/md";

import TransactionModal from "../components/TransactionModal";
import TransactionViewPanel from "../components/TransactionViewPanel";

const { RangePicker } = DatePicker;
const { Option } = Select;

export default function TransactionsPage() {
  // table & meta
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // filters
  const [categoryFilter, setCategoryFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [dateRange, setDateRange] = useState(null);
  const [searchText, setSearchText] = useState("");

  const [sortBy, setSortBy] = useState("date");
  const [order, setOrder] = useState("desc");

  const [categories, setCategories] = useState([]);

  // views
  const [viewingTransaction, setViewingTransaction] = useState(null);
  const [showViewPanel, setShowViewPanel] = useState(false);

  // modal
  const [showModal, setShowModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  // export UI
  const [exportOpen, setExportOpen] = useState(false);
  const [exportMode, setExportMode] = useState("7d");
  const [exportRange, setExportRange] = useState([]);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportError, setExportError] = useState("");

  const openView = async (id) => {
    try {
      setLoading(true);
      const res = await axios.get(`/transactions/${id}`);
      if (res.data && res.data.success) {
        setViewingTransaction(res.data.transaction);
        setShowViewPanel(true);
      } else {
        toast.error("Failed to load transaction details");
      }
    } catch {
      toast.error("Failed to load transaction");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get("/categories");
      if (res.data?.categories) {
        setCategories(
          res.data.categories.map((c) => ({
            ...c,
            id: c.id || c._id || c._id?.toString(),
          }))
        );
      }
    } catch {
      toast.error("Failed to load categories");
    }
  }, []);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit,
        sortBy,
        order,
      };

      if (categoryFilter) params.categoryId = categoryFilter;
      if (typeFilter) params.categoryType = typeFilter;
      if (dateRange?.length === 2) {
        params.startDate = dateRange[0].startOf("day").toISOString();
        params.endDate = dateRange[1].endOf("day").toISOString();
      }
      if (searchText) params.search = searchText;

      const res = await axios.get("/transactions", { params });
      if (res.data?.success) {
        setTransactions(res.data.transactions);
        setTotalCount(res.data.totalCount);
        setPage(res.data.page);
        setLimit(res.data.limit);
      } else {
        toast.error("Failed to load transactions");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load transactions");
    } finally {
      setLoading(false);
    }
  }, [
    page,
    limit,
    categoryFilter,
    typeFilter,
    dateRange,
    sortBy,
    order,
    searchText,
  ]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const openAdd = () => {
    setEditingTransaction(null);
    setShowModal(true);
  };

  const openEdit = async (id) => {
    try {
      setLoading(true);
      const res = await axios.get(`/transactions/${id}`);
      if (res.data?.success) {
        setEditingTransaction(res.data.transaction);
        setShowModal(true);
      } else {
        toast.error("Failed to load transaction");
      }
    } catch {
      toast.error("Failed to load transaction");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/transactions/${id}`);
      toast.success("Transaction deleted");
      fetchTransactions();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  // ========= EXPORT LOGIC =========
  const downloadExport = async () => {
    setExportError("");

    if (exportMode === "custom" && exportRange.length !== 2) {
      setExportError("Please select a valid date range.");
      return;
    }

    let url = "/transactions/export";

    if (exportMode === "7d") {
      url += "?range=7d";
    } else if (exportMode === "30d") {
      url += "?range=30d";
    } else if (exportMode === "month") {
      url += "?range=current-month";
    } else if (exportMode === "custom") {
      const start = exportRange[0].format("YYYY-MM-DD");
      const end = exportRange[1].format("YYYY-MM-DD");
      url += `?start=${start}&end=${end}`;
    }

    try {
      setExportLoading(true);
      const res = await axios.get(url, { responseType: "blob" });

      // In case backend sends JSON error as blob (non-2xx normally goes to catch, but this is a safety check)
      if (res.data instanceof Blob && res.data.type === "application/json") {
        const text = await res.data.text();
        try {
          const json = JSON.parse(text);
          if (json?.message) {
            throw new Error(json.message);
          }
        } catch {
          // ignore JSON parse error, let it continue as CSV
        }
      }

      const blob = new Blob([res.data], { type: "text/csv" });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = `transactions_export_${Date.now()}.csv`;
      link.click();

      setExportOpen(false);
      toast.success("Transaction data exported");
    } catch (err) {
      console.error("export error", err);
      let msg =
        err.response?.data?.message ||
        err.message ||
        "Failed to export transactions";

      // If backend sent JSON error as blob (common when using responseType: 'blob')
      if (err.response && err.response.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const json = JSON.parse(text);
          if (json?.message) msg = json.message;
        } catch {
          // ignore if can't parse
        }
      }

      // Example: "No transactions found for export" will be shown here
      setExportError(msg);
      toast.error(msg);
    } finally {
      setExportLoading(false);
    }
  };

  const columns = [
    {
      title: "Date",
      dataIndex: "date",
      render: (d) => (d ? dayjs(d).format("DD MMM YYYY") : "-"),
    },
    {
      title: "Note",
      dataIndex: "description",
      ellipsis: true,
    },
    {
      title: "Category",
      dataIndex: "categoryId",
      render: (id) =>
        categories.find((c) => String(c.id) === String(id))?.name || "Unknown",
    },
    {
      title: "Type",
      dataIndex: "categoryType",
      render: (t) => (t === "income" ? "Income" : "Expense"),
    },
    {
      title: "Amount",
      dataIndex: "amount",

      sorter: true,

      sortOrder:
        sortBy === "amount" ? (order === "asc" ? "ascend" : "descend") : null,

      onHeaderCell: () => ({
        onClick: () => {
          // 3-STATE LOGIC
          if (sortBy !== "amount") {
            // Currently not sorting → go to asc
            setSortBy("amount");
            setOrder("asc");
          } else if (order === "asc") {
            // Currently asc → go to desc
            setOrder("desc");
          } else if (order === "desc") {
            // Currently desc → go to normal (reset)
            setSortBy("date"); // default sorting field
            setOrder("desc"); // default sorting order
          }

          setPage(1);
        },
      }),

      render: (amt, rec) =>
        `${rec.categoryType === "expense" ? "-" : "+"}${amt} ${
          rec.currency || ""
        }`,
      align: "right",
    },
    {
      title: "Recurring",
      dataIndex: "isRecurring",
      render: (r) => (r ? "Yes" : "No"),
    },
    {
      title: "Actions",
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => openView(record._id)}
          />
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEdit(record._id)}
          />
          <Popconfirm
            title="Delete this transaction?"
            onConfirm={() => handleDelete(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
      align: "center",
      width: 160,
    },
  ];

  return (
    <div className="p-4">
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <h3>Transactions</h3>

        <Space>
          <Button
            icon={<DownloadOutlined />}
            onClick={() => {
              setExportOpen(true);
              setExportError("");
            }}
          >
            Export
          </Button>

          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
            Add Transaction
          </Button>
        </Space>
      </div>

      {/* FILTERS */}
      <div
        style={{ marginBottom: 12, display: "flex", gap: 8, flexWrap: "wrap" }}
      >
        <Select
          placeholder="Type"
          style={{ width: 140 }}
          allowClear
          value={typeFilter || undefined}
          onChange={(v) => {
            setTypeFilter(v || "");
            setPage(1);
          }}
        >
          <Option value="expense">Expense</Option>
          <Option value="income">Income</Option>
        </Select>

        <Select
          placeholder="Category"
          style={{ width: 240 }}
          allowClear
          showSearch
          value={categoryFilter || undefined}
          onChange={(v) => {
            setCategoryFilter(v || "");
            setPage(1);
          }}
        >
          {categories.map((c) => (
            <Option key={c.id} value={c.id}>
              {c.name}
            </Option>
          ))}
        </Select>

        <RangePicker
          onChange={(vals) => {
            setDateRange(vals || null);
            setPage(1);
          }}
        />

        {/* <Button
          onClick={() => {
            setCategoryFilter("");
            setTypeFilter("");
            setDateRange(null);
            setSearchText("");
            setPage(1);
            setSortBy("date");
            setOrder("desc");
            fetchTransactions();
          }}
          icon={<MdFilterAltOff />}
        /> */}
      </div>

      <Table
        columns={columns}
        dataSource={transactions}
        rowKey="_id"
        loading={loading}
        pagination={{
          current: page,
          pageSize: limit,
          total: totalCount,
          showSizeChanger: true,
          onChange: (p, size) => {
            setPage(p);
            setLimit(size);
          },
        }}
        bordered
      />

      {/* EXPORT MODAL */}
      <Modal
        title="Export Transactions"
        open={exportOpen}
        onCancel={() => {
          setExportOpen(false);
          setExportError("");
        }}
        onOk={downloadExport}
        okText="Export"
        confirmLoading={exportLoading}
        okButtonProps={{
          disabled: exportMode === "custom" && exportRange.length !== 2,
        }}
      >
        <Radio.Group
          value={exportMode}
          onChange={(e) => {
            setExportMode(e.target.value);
            setExportError("");
          }}
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          <Radio value="7d">Last 7 days</Radio>
          <Radio value="30d">Last 30 days</Radio>
          <Radio value="month">Current month</Radio>
          <Radio value="custom">Custom date range</Radio>
        </Radio.Group>

        {exportMode === "custom" && (
          <div style={{ marginTop: 12 }}>
            <RangePicker
              value={exportRange}
              onChange={(v) => {
                setExportRange(v || []);
                setExportError("");
              }}
            />
          </div>
        )}

        {exportError && (
          <div
            style={{
              marginTop: 12,
              padding: 8,
              background: "#fff2f0",
              border: "1px solid #ffccc7",
              borderRadius: 4,
              color: "#cf1322",
              fontSize: 13,
            }}
          >
            {exportError}
          </div>
        )}
      </Modal>

      {showModal && (
        <TransactionModal
          open={showModal}
          onClose={() => {
            setShowModal(false);
            setEditingTransaction(null);
          }}
          categories={categories}
          initialData={editingTransaction}
          onSuccess={() => {
            setShowModal(false);
            setEditingTransaction(null);
            fetchTransactions();
          }}
        />
      )}

      {showViewPanel && (
        <TransactionViewPanel
          open={showViewPanel}
          onClose={() => setShowViewPanel(false)}
          data={viewingTransaction}
        />
      )}
    </div>
  );
}
