import React from "react";
import * as Icons from "lucide-react";

const iconList = [
  "Utensils",
  "ShoppingBag",
  "Car",
  "Wallet",
  "Plane",
  "Gift",
  "Home",
  "Coffee",
  "HeartPulse",
  "Briefcase",
  "Gamepad2",
  "Dumbbell",
  "BookOpen",
  "Music",
  "Baby",
  "Bone",
  "Bed",
  "Factory",
  "Laptop",
  "Circle",
];

export default function IconPicker({ value, onSelect }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(50px, 1fr))",
        gap: "10px",
        marginTop: "10px",
      }}
    >
      {iconList.map((icon) => {
        const IconComp = Icons[icon];
        const selected = value === icon;

        return (
          <div
            key={icon}
            onClick={() => onSelect(icon)}
            style={{
              padding: 10,
              border: selected ? "2px solid blue" : "1px solid #ccc",
              borderRadius: 8,
              cursor: "pointer",
              textAlign: "center",
            }}
          >
            <IconComp size={22} />
          </div>
        );
      })}
    </div>
  );
}
