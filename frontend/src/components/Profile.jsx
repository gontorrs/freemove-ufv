import React from "react";
import { useFontSize } from "./FontSizeContext.jsx";

const Profile = () => {
  const { fontSize, increaseFontSize, decreaseFontSize } = useFontSize();

  return (
    <div style={{ fontSize: `${fontSize}px`, padding: "20px" }}>
      <h1>👤 Profile Page</h1>
      <p>This is your profile settings.</p>
      <div style={{ marginTop: "20px" }}>
        <button onClick={increaseFontSize}>Increase Font Size</button>
        <button onClick={decreaseFontSize}>Decrease Font Size</button>
      </div>
    </div>
  );
};

export default Profile;
