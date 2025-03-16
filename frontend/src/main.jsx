import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)


import React from "react";
import ReactDOM from "react-dom/client";
import { FontSizeProvider } from "./context/FontSizeContext.jsx";  // ✅ Make sure this import is correct

ReactDOM.createRoot(document.getElementById("root")).render(
  <FontSizeProvider>  {/* ✅ Wrap the whole app */}
    <App />
  </FontSizeProvider>
);
