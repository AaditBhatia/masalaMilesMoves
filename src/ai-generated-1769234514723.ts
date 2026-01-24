// src/components/MyComponent.tsx

import React, { useState, useEffect } from 'react';

interface MyComponentProps {
  initialValue: number;
}

const MyComponent: React.FC<MyComponentProps> = ({ initialValue }) => {
  const [count, setCount] = useState(initialValue);

  useEffect(() => {
    // Update the document title using the browser API
    document.title = `You clicked ${count} times`;
  }, [count]);

  const handleIncrement = () => {
    setCount(count + 1);
  };

  const handleDecrement = () => {
    setCount(count - 1);
  };

  return (
    <div>
      <p>You clicked {count} times</p>
      <button onClick={handleIncrement}>+</button>
      <button onClick={handleDecrement}>-</button>
    </div>
  );
};

export default MyComponent;