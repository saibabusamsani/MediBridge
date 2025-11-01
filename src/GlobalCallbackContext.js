// GlobalCallbackContext.js
import React, { createContext, useContext, useState } from 'react';

const GlobalCallbackContext = createContext();

export const GlobalCallbackProvider = ({ children }) => {
  const [callbacks, setCallbacks] = useState({});

  const registerCallback = (key, callback) => {
    setCallbacks((prev) => ({ ...prev, [key]: callback }));
  };

  const getCallback = (key) => {
    return callbacks[key] || null;
  };

  return (
    <GlobalCallbackContext.Provider value={{ registerCallback, getCallback }}>
      {children}
    </GlobalCallbackContext.Provider>
  );
};

export const useGlobalCallback = () => useContext(GlobalCallbackContext);
