import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCategories,
  hideSystemCategory,
  deleteUserCategory,
} from "../features/categorySlice";

import * as Icons from "lucide-react";
import AddCategoryModal from "../components/AddCategoryModal";
import { Popconfirm, Button } from "antd";

export default function CategoriesPage() {
  const dispatch = useDispatch();
  const { items } = useSelector((s) => s.categories);

  const [tab, setTab] = useState("expense");
  const [openAdd, setOpenAdd] = useState(false);

  useEffect(() => {
    dispatch(fetchCategories());
  }, []);

  const colors = [
    "#FFE7BA",
    "#FFD6E7",
    "#E0F7FA",
    "#E8EAF6",
    "#F3E5F5",
    "#FFF9C4",
    "#D1C4E9",
    "#C8E6C9",
    "#FFECB3",
    "#B3E5FC",
  ];

  const getRandomColor = () => {
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const toPascalCase = (iconName) =>
    iconName
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join("");

  const getIcon = (iconName) => {
    const pascalName = toPascalCase(iconName);

    const IconComp = Icons[pascalName];

    if (!IconComp) {
      console.warn("Icon missing:", iconName, "→", pascalName);
      return <Icons.Circle size={22} color="#555" />;
    }

    return <IconComp size={22} color="#555" />;
  };

  const filtered = items.filter((c) => c.type === tab);

  return (
    <div className="category-page">
      {/* Header */}
      <h2 className="title">Category Settings</h2>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={tab === "expense" ? "active" : ""}
          onClick={() => setTab("expense")}
        >
          Expense
        </button>

        <button
          className={tab === "income" ? "active" : ""}
          onClick={() => setTab("income")}
        >
          Income
        </button>
      </div>

      {/* Scrollable list */}
      <div className="category-scroll">
        {filtered.map((cat) => (
          <div className="cat-item" key={cat.id}>
            {/* LEFT AREA */}
            <div className="left">
              <div
                className="icon-circle"
                style={{ background: getRandomColor() }}
              >
                {getIcon(cat.icon)}
              </div>
              <span className="cat-name">{cat.name}</span>
            </div>

            {/* RIGHT DELETE BUTTON */}
            <Popconfirm
              title={cat.isSystem ? "Remove category?" : "Remove category?"}
              okText="Yes"
              cancelText="No"
              onConfirm={() =>
                cat.isSystem
                  ? dispatch(
                      hideSystemCategory({
                        systemCategoryId: cat.id,
                        hide: true,
                      })
                    )
                  : dispatch(deleteUserCategory(cat.id))
              }
            >
              <Button danger shape="circle" size="small">
                <Icons.Trash2 size={14} />
              </Button>
            </Popconfirm>
          </div>
        ))}
      </div>

      {/* FIXED ADD BUTTON */}
      <div className="add-wrapper">
        <button className="add-btn" onClick={() => setOpenAdd(true)}>
          + Add Category
        </button>
      </div>

      <AddCategoryModal open={openAdd} onClose={() => setOpenAdd(false)} />
    </div>
  );
}
