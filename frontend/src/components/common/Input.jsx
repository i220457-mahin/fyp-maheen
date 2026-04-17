import React from 'react';
import styles from './Input.module.css';

const Input = ({ type = 'text', placeholder, ...props }) => {
  return (
    <input
      type={type}
      placeholder={placeholder}
      className={styles.input}
      {...props}
    />
  );
};

export default Input;